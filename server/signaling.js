const { WebSocketServer } = require('ws');

const wss = new WebSocketServer({ port: process.env.PORT || 8080 });
const rooms = new Map(); // roomId -> {sender, receiver, expiresAt}

function send(ws, msg) { 
  try { 
    ws.send(JSON.stringify(msg)); 
  } catch (err) {
    console.error('Failed to send message:', err);
  }
}

function now() { 
  return Date.now(); 
}

function ttl(ms = 10 * 60 * 1000) { 
  return now() + ms; 
}

function generateRoomId() {
  return Math.floor(100000 + Math.random() * 900000).toString();
}

// Clean up expired rooms
setInterval(() => {
  const now = Date.now();
  for (const [roomId, room] of rooms.entries()) {
    if (room.expiresAt < now) {
      console.log(`Room ${roomId} expired, cleaning up`);
      rooms.delete(roomId);
    }
  }
}, 60000); // Check every minute

wss.on('connection', (ws) => {
  console.log('New WebSocket connection');
  
  ws.on('message', (raw) => {
    let msg; 
    try { 
      msg = JSON.parse(raw); 
    } catch (err) { 
      console.error('Invalid JSON message:', err);
      return; 
    }
    
    const { type, roomId, payload, role } = msg;
    console.log(`Received message: ${type} for room ${roomId}`);

    switch (type) {
      case 'create':
        const id = generateRoomId();
        rooms.set(id, { 
          sender: ws, 
          receiver: null, 
          expiresAt: ttl(),
          createdAt: now()
        });
        ws.roomId = id; 
        ws.role = 'sender';
        console.log(`Created room ${id}`);
        send(ws, { type: 'created', roomId: id });
        break;

      case 'join':
        if (!rooms.has(roomId)) {
          send(ws, { type: 'error', message: 'Room not found' });
          return;
        }
        
        const room = rooms.get(roomId);
        if (room.receiver) {
          send(ws, { type: 'error', message: 'Room is full' });
          return;
        }
        
        room.receiver = ws; 
        ws.roomId = roomId; 
        ws.role = 'receiver';
        room.expiresAt = ttl(); // Extend room lifetime
        
        console.log(`User joined room ${roomId}`);
        send(ws, { type: 'joined', roomId });
        
        if (room.sender && room.sender.readyState === WebSocket.OPEN) {
          send(room.sender, { type: 'peer-joined', roomId });
        }
        break;

      case 'offer':
      case 'answer':
      case 'ice':
        if (!roomId || !rooms.has(roomId)) {
          send(ws, { type: 'error', message: 'Invalid room' });
          return;
        }
        
        const targetRoom = rooms.get(roomId);
        const target = (ws.role === 'sender') ? targetRoom.receiver : targetRoom.sender;
        
        if (target && target.readyState === WebSocket.OPEN) {
          send(target, { type, roomId, payload });
        } else {
          send(ws, { type: 'error', message: 'Peer not available' });
        }
        break;

      default:
        console.log(`Unknown message type: ${type}`);
        send(ws, { type: 'error', message: 'Unknown message type' });
    }
  });

  ws.on('close', () => {
    const { roomId, role } = ws;
    if (!roomId) return;
    
    console.log(`Connection closed for room ${roomId}, role: ${role}`);
    
    const room = rooms.get(roomId);
    if (!room) return;
    
    const other = (role === 'sender') ? room.receiver : room.sender;
    
    if (other && other.readyState === WebSocket.OPEN) {
      send(other, { type: 'peer-left', roomId });
    }
    
    rooms.delete(roomId);
    console.log(`Room ${roomId} cleaned up`);
  });

  ws.on('error', (error) => {
    console.error('WebSocket error:', error);
  });
});

console.log(`Signaling server running on port ${process.env.PORT || 8080}`);
console.log('Available commands:');
console.log('  - create: Create a new sharing room');
console.log('  - join: Join an existing room');
console.log('  - offer/answer: WebRTC SDP exchange');
console.log('  - ice: ICE candidate exchange');
