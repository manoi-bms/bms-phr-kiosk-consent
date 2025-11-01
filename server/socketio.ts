import { Server as HttpServer } from 'http';
import { Server as SocketIOServer } from 'socket.io';

let io: SocketIOServer | null = null;
let smc: any = null;

export async function initSocketIO(server: HttpServer): Promise<SocketIOServer> {
  // Dynamic import for CommonJS module
  // @ts-ignore - CommonJS module without types
  smc = await import('./smartcard/index.cjs');

  io = new SocketIOServer(server, {
    cors: {
      origin: '*',
      methods: ['GET', 'POST'],
    },
  });

  io.on('connection', (socket) => {
    console.log(`[Socket.IO] New connection from ${socket.id}`);

    socket.on('set-query', (data: { query?: string[] } = {}) => {
      const { query = undefined } = data;
      console.log(`[Socket.IO] set-query:`, query);
      smc.setQuery(query);
    });

    socket.on('set-all-query', () => {
      console.log(`[Socket.IO] set-all-query`);
      smc.setAllQuery();
    });

    socket.on('disconnect', () => {
      console.log(`[Socket.IO] Client ${socket.id} disconnected`);
    });
  });

  // Initialize smartcard reader after socket.io is ready
  setTimeout(() => {
    console.log('[Socket.IO] Initializing smartcard reader...');
    smc.init(io);
  }, 1500);

  return io;
}

export function getIO(): SocketIOServer | null {
  return io;
}
