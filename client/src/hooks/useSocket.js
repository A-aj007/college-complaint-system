import { useEffect, useRef } from 'react';
import { io } from 'socket.io-client';
import { useAuthStore } from '../store/authStore';
import { useNotificationStore } from '../store/notificationStore';

const SOCKET_URL = import.meta.env.VITE_SOCKET_URL || 'http://localhost:5001';

export const useSocket = () => {
  const { user, isAuthenticated } = useAuthStore();
  const { fetchNotifications } = useNotificationStore();
  const socketRef = useRef(null);

  useEffect(() => {
    if (!isAuthenticated || !user) {
      if (socketRef.current) {
        socketRef.current.disconnect();
        socketRef.current = null;
      }
      return;
    }

    const socket = io(SOCKET_URL, {
      transports: ['websocket', 'polling'],
      withCredentials: true,
    });

    socketRef.current = socket;

    socket.on('connect', () => {
      // Join personal and role-based channels
      socket.emit('join_user', user._id);
      socket.emit('join_role', user.role);
    });

    socket.on('notification', () => {
      fetchNotifications();
    });

    socket.on('new_complaint', () => {
      fetchNotifications();
    });

    return () => {
      socket.disconnect();
      socketRef.current = null;
    };
  }, [isAuthenticated, user?._id, user?.role]);

  const joinComplaintRoom = (complaintId) => {
    if (socketRef.current && complaintId) {
      socketRef.current.emit('join_complaint', complaintId);
    }
  };

  const leaveComplaintRoom = (complaintId) => {
    if (socketRef.current && complaintId) {
      socketRef.current.emit('leave_complaint', complaintId);
    }
  };

  const onComplaintUpdate = (callback) => {
    if (socketRef.current) {
      socketRef.current.on('complaint_updated', callback);
      socketRef.current.on('new_comment', callback);
    }
  };

  const offComplaintUpdate = () => {
    if (socketRef.current) {
      socketRef.current.off('complaint_updated');
      socketRef.current.off('new_comment');
    }
  };

  return {
    socket: socketRef.current,
    joinComplaintRoom,
    leaveComplaintRoom,
    onComplaintUpdate,
    offComplaintUpdate,
  };
};
