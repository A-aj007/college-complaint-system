import { Server } from 'socket.io';

let io = null;

export const initSocket = (httpServer) => {
  const clientUrls = (process.env.CLIENT_URL || '')
    .split(',')
    .map((u) => u.trim())
    .filter(Boolean);

  const allowedOrigins = [
    ...clientUrls,
    'http://localhost:5173',
    'http://localhost:5174',
    'http://localhost:3000',
    'http://127.0.0.1:5173',
  ];

  io = new Server(httpServer, {
    cors: {
      origin: (origin, callback) => {
        if (!origin) return callback(null, true);
        if (
          allowedOrigins.includes(origin) ||
          origin.endsWith('.vercel.app') ||
          origin.includes('localhost') ||
          process.env.NODE_ENV === 'development'
        ) {
          callback(null, true);
        } else {
          callback(new Error('Not allowed by CORS'));
        }
      },
      methods: ['GET', 'POST', 'PUT', 'DELETE'],
      credentials: true,
    },
  });

  io.on('connection', (socket) => {
    console.log(`[Socket.IO] Client connected: ${socket.id}`);

    // Join specific user notification room
    socket.on('join_user', (userId) => {
      if (userId) {
        socket.join(`user_${userId}`);
        console.log(`[Socket.IO] Socket ${socket.id} joined room user_${userId}`);
      }
    });

    // Join role-specific broadcast room
    socket.on('join_role', (role) => {
      if (role) {
        socket.join(`role_${role}`);
        console.log(`[Socket.IO] Socket ${socket.id} joined room role_${role}`);
      }
    });

    // Join specific complaint room for live comments/status updates
    socket.on('join_complaint', (complaintId) => {
      if (complaintId) {
        socket.join(`complaint_${complaintId}`);
        console.log(`[Socket.IO] Socket ${socket.id} joined room complaint_${complaintId}`);
      }
    });

    socket.on('leave_complaint', (complaintId) => {
      if (complaintId) {
        socket.leave(`complaint_${complaintId}`);
      }
    });

    socket.on('disconnect', () => {
      console.log(`[Socket.IO] Client disconnected: ${socket.id}`);
    });
  });

  return io;
};

export const getIO = () => {
  return io;
};

export const emitToUser = (userId, event, data) => {
  if (io) {
    io.to(`user_${userId}`).emit(event, data);
  }
};

export const emitToRole = (role, event, data) => {
  if (io) {
    io.to(`role_${role}`).emit(event, data);
  }
};

export const emitToComplaint = (complaintId, event, data) => {
  if (io) {
    io.to(`complaint_${complaintId}`).emit(event, data);
  }
};

export const emitGlobal = (event, data) => {
  if (io) {
    io.emit(event, data);
  }
};
