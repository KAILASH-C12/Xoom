import { Server } from 'socket.io';

const ioHandler = (req, res) => {
  if (!res.socket.server.io) {
    const io = new Server(res.socket.server, { path: '/api/socket_io' });
    res.socket.server.io = io;

    const rooms = new Map(); // roomId -> Set(socketId)

    io.on('connection', (socket) => {
      socket.on('join-room', ({ roomId, name }) => {
        socket.data.name = name || 'Guest';
        socket.join(roomId);
        if (!rooms.has(roomId)) rooms.set(roomId, new Set());
        rooms.get(roomId).add(socket.id);
        const others = Array.from(rooms.get(roomId)).filter(id => id !== socket.id);
        io.to(socket.id).emit('room-users', others);
        socket.to(roomId).emit('user-joined', socket.id, socket.data.name);
      });

      socket.on('signal', ({ to, data }) => {
        io.to(to).emit('signal', { from: socket.id, data });
      });

      socket.on('chat', ({ roomId, message }) => {
        io.to(roomId).emit('chat', { from: socket.id, name: socket.data.name, message, ts: Date.now() });
      });

      socket.on('raise-hand', ({ roomId }) => {
        io.to(roomId).emit('raise-hand', { userId: socket.id, name: socket.data.name });
      });

      socket.on('disconnecting', () => {
        for (const roomId of socket.rooms) {
          if (rooms.has(roomId)) {
            rooms.get(roomId).delete(socket.id);
            socket.to(roomId).emit('user-left', socket.id);
          }
        }
      });
    });
  }
  res.end();
};

export default ioHandler;
