import { useEffect, useRef, useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import { Send, Check, CheckCheck, MessageSquarePlus } from 'lucide-react';
import AppShell from '../components/AppShell';
import Avatar from '../components/Avatar';
import api from '../api/client';
import { useAuth } from '../context/AuthContext';
import { useSocket } from '../context/SocketContext';

export default function MessagesPage() {
  const { user } = useAuth();
  const { socket, onlineUserIds } = useSocket();
  const [searchParams] = useSearchParams();
  const initialUserId = searchParams.get('user');

  const [conversations, setConversations] = useState([]);
  const [developers, setDevelopers] = useState([]);
  const [activeConv, setActiveConv] = useState(null);
  const [messages, setMessages] = useState([]);
  const [text, setText] = useState('');
  const [typingMap, setTypingMap] = useState({});
  const typingTimerRef = useRef(null);
  const bottomRef = useRef(null);

  const loadConversations = async () => {
    const { data } = await api.get('/messages/conversations');
    setConversations(data.conversations || []);
    return data.conversations || [];
  };

  useEffect(() => {
    (async () => {
      const convs = await loadConversations();
      const devsRes = await api.get('/users');
      setDevelopers((devsRes.data.developers || []).filter((d) => String(d._id) !== String(user?._id)));

      if (initialUserId) {
        const { data } = await api.post(`/messages/conversations/with/${initialUserId}`);
        setActiveConv(data.conversation);
        loadConversations();
      } else if (convs.length > 0) {
        setActiveConv(convs[0]);
      }
    })();
  }, [initialUserId]);

  useEffect(() => {
    if (!activeConv) return;
    api.get(`/messages/${activeConv._id}`).then(({ data }) => {
      setMessages(data.messages || []);
      const peer = activeConv.participants?.find((p) => String(p._id) !== String(user?._id));
      socket?.emit('message:read', {
        conversationId: activeConv._id,
        senderId: peer?._id,
      });
    });
  }, [activeConv?._id]);

  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages]);

  useEffect(() => {
    if (!socket) return;

    const onNewMessage = ({ conversationId, message }) => {
      if (activeConv && String(activeConv._id) === String(conversationId)) {
        setMessages((prev) => {
          if (prev.some((m) => m._id === message._id)) return prev;
          return [...prev, message];
        });
        const peer = activeConv.participants?.find((p) => String(p._id) !== String(user?._id));
        if (String(message.sender?._id || message.sender) !== String(user?._id)) {
          socket.emit('message:read', { conversationId, senderId: peer?._id });
        }
      }
      loadConversations();
    };

    const onTyping = ({ conversationId, userId, isTyping }) => {
      setTypingMap((prev) => ({
        ...prev,
        [`${conversationId}:${userId}`]: isTyping,
      }));
    };

    const onReadReceipt = ({ conversationId, readerId, readAt }) => {
      if (activeConv && String(activeConv._id) === String(conversationId)) {
        setMessages((prev) =>
          prev.map((m) => ({
            ...m,
            readBy: Array.from(new Set([...(m.readBy || []), readerId])),
            readAt: m.readAt || readAt,
          }))
        );
      }
    };

    socket.on('message:new', onNewMessage);
    socket.on('typing:update', onTyping);
    socket.on('message:read_receipt', onReadReceipt);

    return () => {
      socket.off('message:new', onNewMessage);
      socket.off('typing:update', onTyping);
      socket.off('message:read_receipt', onReadReceipt);
    };
  }, [socket, activeConv?._id, user?._id]);

  const activePeer = activeConv?.participants?.find((p) => String(p._id) !== String(user?._id));
  const peerOnline = activePeer && onlineUserIds.includes(String(activePeer._id));
  const peerTyping = activeConv && activePeer && typingMap[`${activeConv._id}:${activePeer._id}`];

  const handleTyping = (val) => {
    setText(val);
    if (!socket || !activePeer || !activeConv) return;
    socket.emit('typing:start', { recipientId: activePeer._id, conversationId: activeConv._id });
    if (typingTimerRef.current) clearTimeout(typingTimerRef.current);
    typingTimerRef.current = setTimeout(() => {
      socket.emit('typing:stop', { recipientId: activePeer._id, conversationId: activeConv._id });
    }, 1200);
  };

  const handleSend = (e) => {
    e.preventDefault();
    if (!text.trim() || !activePeer || !socket) return;
    socket.emit('typing:stop', { recipientId: activePeer._id, conversationId: activeConv._id });
    socket.emit(
      'message:send',
      { recipientId: activePeer._id, text: text.trim() },
      () => {}
    );
    setText('');
  };

  const startChatWith = async (targetUserId) => {
    const { data } = await api.post(`/messages/conversations/with/${targetUserId}`);
    setActiveConv(data.conversation);
    loadConversations();
  };

  return (
    <AppShell kicker="SOCKET.IO // REAL-TIME MESSAGING" title="Messages">
      <div className="editorial-card overflow-hidden grid grid-cols-1 md:grid-cols-12 min-h-[620px]">
        {/* Left Conversations List */}
        <div className="md:col-span-4 border-b md:border-b-0 md:border-r border-[var(--border-color)] flex flex-col">
          <div className="p-4 border-b border-[var(--border-color)] flex items-center justify-between">
            <span className="kicker">THREADS ({conversations.length})</span>
            <select
              onChange={(e) => {
                if (e.target.value) startChatWith(e.target.value);
                e.target.value = '';
              }}
              className="text-xs font-mono px-2.5 py-1 rounded-lg bg-[var(--bg-subtle)] border border-[var(--border-color)]"
              defaultValue=""
            >
              <option value="" disabled>
                + New Chat
              </option>
              {developers.map((d) => (
                <option key={d._id} value={d._id}>
                  {d.name} (@{d.username})
                </option>
              ))}
            </select>
          </div>

          <div className="divide-y divide-[var(--border-color)] overflow-y-auto flex-1">
            {conversations.length === 0 ? (
              <div className="p-6 text-center text-xs text-[var(--text-secondary)]">
                <MessageSquarePlus className="w-6 h-6 mx-auto mb-2 opacity-60" />
                Select a developer above to start a real-time conversation.
              </div>
            ) : (
              conversations.map((conv) => {
                const peer = conv.participants?.find((p) => String(p._id) !== String(user?._id)) || {};
                const isOnline = onlineUserIds.includes(String(peer._id));
                const isActive = activeConv && String(activeConv._id) === String(conv._id);
                return (
                  <button
                    key={conv._id}
                    type="button"
                    onClick={() => setActiveConv(conv)}
                    className={`w-full text-left p-4 flex items-center gap-3 transition-colors ${
                      isActive ? 'bg-[var(--bg-subtle)]' : 'hover:bg-[var(--bg-subtle)]/50'
                    }`}
                  >
                    <Avatar src={peer.avatar} name={peer.name} size="md" online={isOnline} />
                    <div className="min-w-0 flex-1">
                      <div className="flex items-center justify-between gap-2">
                        <span className="font-display font-semibold text-sm truncate">{peer.name}</span>
                        {conv.unreadCount > 0 && (
                          <span className="px-1.5 py-0.5 rounded-full text-[10px] font-mono font-bold bg-[var(--accent)] text-[var(--accent-ink)]">
                            {conv.unreadCount}
                          </span>
                        )}
                      </div>
                      <div className="text-xs text-[var(--text-secondary)] truncate mt-0.5">
                        {conv.lastMessage?.text || 'Start chatting...'}
                      </div>
                    </div>
                  </button>
                );
              })
            )}
          </div>
        </div>

        {/* Active Conversation */}
        <div className="md:col-span-8 flex flex-col h-[620px]">
          {activePeer ? (
            <>
              <div className="p-4 border-b border-[var(--border-color)] flex items-center justify-between">
                <div className="flex items-center gap-3">
                  <Avatar src={activePeer.avatar} name={activePeer.name} size="sm" online={peerOnline} />
                  <div>
                    <div className="font-display font-bold text-sm">{activePeer.name}</div>
                    <div className="text-[11px] font-mono text-[var(--text-secondary)]">
                      {peerTyping ? (
                        <span className="text-[var(--accent-text)] font-semibold">typing...</span>
                      ) : peerOnline ? (
                        'Online now'
                      ) : (
                        'Offline'
                      )}
                    </div>
                  </div>
                </div>
                <span className="kicker">E2E SOCKET CHANNEL</span>
              </div>

              <div className="flex-1 overflow-y-auto p-5 space-y-3 bg-[var(--bg-primary)]/40">
                {messages.map((m) => {
                  const isMine = String(m.sender?._id || m.sender) === String(user?._id);
                  const isRead = m.readBy?.some((id) => String(id) === String(activePeer._id));
                  return (
                    <div key={m._id} className={`flex ${isMine ? 'justify-end' : 'justify-start'}`}>
                      <div
                        className={`max-w-[78%] px-4 py-2.5 rounded-2xl text-sm ${
                          isMine
                            ? 'bg-[var(--accent)] text-[var(--accent-ink)] rounded-br-sm'
                            : 'bg-[var(--bg-card)] border border-[var(--border-color)] rounded-bl-sm'
                        }`}
                      >
                        <p className="whitespace-pre-wrap leading-relaxed">{m.text}</p>
                        <div className="mt-1 flex items-center justify-end gap-1 text-[10px] font-mono opacity-75">
                          <span>
                            {new Date(m.createdAt).toLocaleTimeString([], {
                              hour: '2-digit',
                              minute: '2-digit',
                            })}
                          </span>
                          {isMine &&
                            (isRead ? (
                              <CheckCheck className="w-3.5 h-3.5" title="Read" />
                            ) : (
                              <Check className="w-3.5 h-3.5" title="Sent" />
                            ))}
                        </div>
                      </div>
                    </div>
                  );
                })}
                <div ref={bottomRef} />
              </div>

              <form onSubmit={handleSend} className="p-4 border-t border-[var(--border-color)] flex items-center gap-2.5 bg-[var(--bg-card)]">
                <input
                  value={text}
                  onChange={(e) => handleTyping(e.target.value)}
                  placeholder={`Message ${activePeer.name}...`}
                  className="flex-1 px-4 py-2.5 rounded-xl bg-[var(--bg-primary)] border border-[var(--border-color)] text-sm focus:outline-none focus:border-[var(--text-primary)]"
                />
                <button type="submit" className="btn-lime px-4 py-2.5 rounded-xl text-xs inline-flex items-center gap-1.5">
                  <Send className="w-4 h-4" />
                  Send
                </button>
              </form>
            </>
          ) : (
            <div className="flex-1 flex items-center justify-center text-sm font-mono text-[var(--text-secondary)]">
              Choose a conversation or start a new chat.
            </div>
          )}
        </div>
      </div>
    </AppShell>
  );
}
