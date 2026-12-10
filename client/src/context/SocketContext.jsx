import { createContext, useContext, useEffect, useState } from 'react';
import { io } from 'socket.io-client';
import { useAuth } from './AuthContext';
import api from '../api/client';

const SocketContext = createContext(null);

export function SocketProvider({ children }) {
  const { token, user } = useAuth();
  const [socket, setSocket] = useState(null);
  const [onlineUserIds, setOnlineUserIds] = useState([]);
  const [unreadNotifications, setUnreadNotifications] = useState(0);

  useEffect(() => {
    if (!token || !user) {
      setSocket((prev) => {
        prev?.disconnect();
        return null;
      });
      setOnlineUserIds([]);
      setUnreadNotifications(0);
      return;
    }

    const s = io(import.meta.env.VITE_SOCKET_URL || '/', {
      auth: { token },
      transports: ['websocket', 'polling'],
    });

    s.on('presence:update', ({ onlineUserIds: ids }) => {
      setOnlineUserIds(ids || []);
    });

    s.on('notification:new', () => {
      setUnreadNotifications((c) => c + 1);
    });

    setSocket(s);

    api
      .get('/notifications')
      .then(({ data }) => setUnreadNotifications(data.unreadCount || 0))
      .catch(() => {});

    return () => {
      s.disconnect();
    };
  }, [token, user?._id]);

  return (
    <SocketContext.Provider
      value={{
        socket,
        onlineUserIds,
        unreadNotifications,
        setUnreadNotifications,
      }}
    >
      {children}
    </SocketContext.Provider>
  );
}

export function useSocket() {
  return useContext(SocketContext);
}
