const express = require('express');
const http = require('http');
const path = require('path');
const { WebSocketServer } = require('ws');

const app = express();
const server = http.createServer(app);
const wss = new WebSocketServer({ server });
const rooms = new Map();
app.use(express.static(path.join(__dirname, 'public')));
app.get('/health', (_req, res) => res.json({ ok: true, game: 'Rocket موج' }));

function roomFor(id) {
  if (!rooms.has(id)) rooms.set(id, new Map());
  return rooms.get(id);
}
function broadcast(room, message, except) {
  const data = JSON.stringify(message);
  for (const [client] of room) if (client !== except && client.readyState === 1) client.send(data);
}

wss.on('connection', (socket) => {
  let roomId = 'main';
  let playerId = Math.random().toString(36).slice(2, 9);
  let room = roomFor(roomId);
  room.set(socket, { id: playerId, x: 0, z: 0, rot: 0, score: 0 });
  socket.send(JSON.stringify({ type: 'welcome', id: playerId }));
  broadcast(room, { type: 'player_joined', player: room.get(socket) }, socket);
  socket.on('message', raw => {
    try {
      const msg = JSON.parse(raw.toString());
      if (msg.type === 'join') {
        room.delete(socket); roomId = String(msg.room || 'main').slice(0, 32);
        room = roomFor(roomId); room.set(socket, { id: playerId, x: 0, z: 0, rot: 0, score: 0 });
        socket.send(JSON.stringify({ type: 'snapshot', players: [...room.values()] }));
      }
      if (msg.type === 'state') {
        const p = room.get(socket); if (!p) return;
        p.x = Number(msg.x) || 0; p.z = Number(msg.z) || 0; p.rot = Number(msg.rot) || 0; p.score = Number(msg.score) || 0;
        broadcast(room, { type: 'state', player: p }, socket);
      }
      if (msg.type === 'goal') broadcast(room, { type: 'goal', by: playerId });
    } catch (_) {}
  });
  socket.on('close', () => { room.delete(socket); broadcast(room, { type: 'player_left', id: playerId }); });
});

const port = process.env.PORT || 10000;
server.listen(port, () => console.log(`Rocket موج server listening on ${port}`));
