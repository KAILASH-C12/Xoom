const express = require('express');
const next = require('next');
const { createServer } = require('http');
const { Server } = require('socket.io');

const dev = process.env.NODE_ENV !== 'production';
const app = next({ dev });
const handle = app.getRequestHandler();

async function main(){
  await app.prepare();
  const expressApp = express();
  const server = createServer(expressApp);
  const io = new Server(server, { path: '/socket_io' });

  const rooms = new Map();

  io.on('connection', (socket)=>{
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

    socket.on('disconnecting', () => {
      for (const roomId of socket.rooms) {
        if (rooms.has(roomId)) {
          rooms.get(roomId).delete(socket.id);
          socket.to(roomId).emit('user-left', socket.id);
        }
      }
    });
  });

  // Serve Next.js
  expressApp.all('*', (req, res) => handle(req, res));

  const port = process.env.PORT || 3000;
  server.listen(port, () => {
    console.log('> Ready on http://localhost:' + port);
  });
}

main();
