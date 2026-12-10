import { useState } from 'react';
import { Link } from 'react-router-dom';
import { motion } from 'framer-motion';
import { Heart, MessageCircle, Share2, Bookmark, Send, Trash2, UserPlus, UserCheck } from 'lucide-react';
import Avatar from './Avatar';
import CodeBlock from './CodeBlock';
import api from '../api/client';
import { useAuth } from '../context/AuthContext';
import { useSocket } from '../context/SocketContext';

export default function PostCard({ post, onUpdated, onDeleted }) {
  const { user, updateUserState } = useAuth();
  const { onlineUserIds } = useSocket();
  const [showComments, setShowComments] = useState(false);
  const [commentText, setCommentText] = useState('');
  const [submittingComment, setSubmittingComment] = useState(false);
  const [shareToast, setShareToast] = useState(false);

  const author = post.author || {};
  const isOwner = user && String(author._id) === String(user._id);
  const isLiked = user && post.likes?.some((id) => String(id) === String(user._id));
  const isBookmarked = user && user.bookmarks?.some((id) => String(id) === String(post._id));
  const isFollowing = user && user.following?.some((f) => String(f._id || f) === String(author._id));
  const isOnline = onlineUserIds.includes(String(author._id));

  const handleLike = async () => {
    const { data } = await api.post(`/posts/${post._id}/like`);
    onUpdated?.({ ...post, likes: data.likes });
  };

  const handleBookmark = async () => {
    const { data } = await api.post(`/posts/${post._id}/bookmark`);
    if (user) {
      updateUserState({ ...user, bookmarks: data.bookmarks });
    }
  };

  const handleShare = async () => {
    const { data } = await api.post(`/posts/${post._id}/share`);
    onUpdated?.({ ...post, shares: data.shares });
    navigator.clipboard?.writeText(`${window.location.origin}/feed`).catch(() => {});
    setShareToast(true);
    setTimeout(() => setShareToast(false), 1800);
  };

  const handleFollow = async () => {
    const { data } = await api.post(`/users/${author._id}/follow`);
    if (user) {
      updateUserState({ ...user, following: data.followingIds });
    }
  };

  const handleComment = async (e) => {
    e.preventDefault();
    if (!commentText.trim()) return;
    setSubmittingComment(true);
    try {
      const { data } = await api.post(`/posts/${post._id}/comment`, { text: commentText });
      onUpdated?.({ ...post, comments: data.comments });
      setCommentText('');
      setShowComments(true);
    } finally {
      setSubmittingComment(false);
    }
  };

  const handleDelete = async () => {
    await api.delete(`/posts/${post._id}`);
    onDeleted?.(post._id);
  };

  return (
    <motion.article
      initial={{ opacity: 0, y: 10 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.25 }}
      className="editorial-card p-5 sm:p-6"
    >
      <div className="flex items-start justify-between gap-3">
        <div className="flex items-center gap-3 min-w-0">
          <Link to={`/profile/${author.username}`}>
            <Avatar src={author.avatar} name={author.name} size="md" online={isOnline} />
          </Link>
          <div className="min-w-0">
            <div className="flex items-center gap-2 flex-wrap">
              <Link
                to={`/profile/${author.username}`}
                className="font-display font-semibold hover:underline truncate"
              >
                {author.name}
              </Link>
              <span className="text-xs font-mono text-[var(--text-secondary)]">@{author.username}</span>
              {post.community?.name && (
                <span className="px-2 py-0.5 rounded-full text-[11px] font-mono bg-[var(--bg-subtle)] border border-[var(--border-color)]">
                  /{post.community.slug}
                </span>
              )}
            </div>
            <p className="text-xs text-[var(--text-secondary)] truncate">{author.headline}</p>
          </div>
        </div>

        <div className="flex items-center gap-2 shrink-0">
          {!isOwner && user && (
            <button
              type="button"
              onClick={handleFollow}
              className={`inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-xs font-medium border transition-colors ${
                isFollowing
                  ? 'border-[var(--border-color)] bg-[var(--bg-subtle)] text-[var(--text-primary)]'
                  : 'border-transparent bg-[var(--accent)] text-[var(--accent-ink)]'
              }`}
            >
              {isFollowing ? <UserCheck className="w-3.5 h-3.5" /> : <UserPlus className="w-3.5 h-3.5" />}
              {isFollowing ? 'Following' : 'Follow'}
            </button>
          )}
          {isOwner && (
            <button
              type="button"
              onClick={handleDelete}
              title="Delete post"
              className="p-1.5 rounded-lg text-[var(--text-secondary)] hover:text-red-500 transition-colors"
            >
              <Trash2 className="w-4 h-4" />
            </button>
          )}
        </div>
      </div>

      <div className="mt-4 whitespace-pre-line text-[15px] leading-relaxed text-[var(--text-primary)]">
        {post.content}
      </div>

      {post.codeSnippet?.code && (
        <CodeBlock
          code={post.codeSnippet.code}
          language={post.codeSnippet.language}
          filename={post.codeSnippet.filename}
        />
      )}

      {post.image && (
        <div className="mt-3 rounded-xl overflow-hidden border border-[var(--border-color)]">
          <img src={post.image} alt="Post attachment" className="w-full max-h-[380px] object-cover" />
        </div>
      )}

      {post.tags?.length > 0 && (
        <div className="mt-3.5 flex flex-wrap gap-1.5">
          {post.tags.map((tag) => (
            <span
              key={tag}
              className="px-2.5 py-0.5 rounded-full text-[11px] font-mono bg-[var(--bg-subtle)] text-[var(--text-secondary)] border border-[var(--border-color)]"
            >
              #{tag}
            </span>
          ))}
        </div>
      )}

      <div className="mt-4 pt-3.5 border-t border-[var(--border-color)] flex items-center justify-between text-xs">
        <div className="flex items-center gap-1 sm:gap-3">
          <button
            type="button"
            onClick={handleLike}
            className={`inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg transition-colors ${
              isLiked
                ? 'bg-[var(--accent)] text-[var(--accent-ink)] font-semibold'
                : 'text-[var(--text-secondary)] hover:bg-[var(--bg-subtle)]'
            }`}
          >
            <Heart className={`w-4 h-4 ${isLiked ? 'fill-current' : ''}`} />
            <span>{post.likes?.length || 0}</span>
          </button>

          <button
            type="button"
            onClick={() => setShowComments((v) => !v)}
            className="inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg text-[var(--text-secondary)] hover:bg-[var(--bg-subtle)] transition-colors"
          >
            <MessageCircle className="w-4 h-4" />
            <span>{post.comments?.length || 0}</span>
          </button>

          <button
            type="button"
            onClick={handleShare}
            className="inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg text-[var(--text-secondary)] hover:bg-[var(--bg-subtle)] transition-colors"
          >
            <Share2 className="w-4 h-4" />
            <span>{shareToast ? 'Copied!' : post.shares || 0}</span>
          </button>
        </div>

        <button
          type="button"
          onClick={handleBookmark}
          className={`inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg transition-colors ${
            isBookmarked
              ? 'text-[var(--accent-text)] font-semibold bg-[var(--bg-subtle)]'
              : 'text-[var(--text-secondary)] hover:bg-[var(--bg-subtle)]'
          }`}
        >
          <Bookmark className={`w-4 h-4 ${isBookmarked ? 'fill-current' : ''}`} />
          <span>{isBookmarked ? 'Saved' : 'Save'}</span>
        </button>
      </div>

      {showComments && (
        <div className="mt-4 pt-4 border-t border-[var(--border-color)] space-y-3">
          {post.comments?.map((c, idx) => (
            <div key={c._id || idx} className="flex items-start gap-2.5">
              <Avatar src={c.author?.avatar} name={c.author?.name || 'Dev'} size="xs" />
              <div className="flex-1 rounded-xl px-3 py-2 bg-[var(--bg-subtle)] text-xs">
                <div className="flex items-center gap-2 mb-0.5">
                  <span className="font-semibold">{c.author?.name || 'Developer'}</span>
                  <span className="font-mono text-[var(--text-secondary)]">@{c.author?.username}</span>
                </div>
                <p className="text-[var(--text-primary)] leading-relaxed">{c.text}</p>
              </div>
            </div>
          ))}

          {user && (
            <form onSubmit={handleComment} className="flex items-center gap-2 pt-1">
              <input
                value={commentText}
                onChange={(e) => setCommentText(e.target.value)}
                placeholder="Add a constructive engineering note..."
                className="flex-1 px-3 py-2 rounded-xl text-xs bg-[var(--bg-primary)] border border-[var(--border-color)] focus:outline-none focus:border-[var(--text-primary)]"
              />
              <button
                type="submit"
                disabled={submittingComment}
                className="btn-lime px-3 py-2 rounded-xl text-xs inline-flex items-center gap-1"
              >
                <Send className="w-3.5 h-3.5" />
                Reply
              </button>
            </form>
          )}
        </div>
      )}
    </motion.article>
  );
}
