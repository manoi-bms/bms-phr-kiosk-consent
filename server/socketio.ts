import { Server as HttpServer } from 'http';
import { Server as SocketIOServer } from 'socket.io';
import { initDemoMode } from './smartcard-demo';

let io: SocketIOServer | null = null;
let smc: any = null;
const USE_DEMO_MODE = process.env.SMARTCARD_DEMO_MODE === 'true' || process.env.NODE_ENV === 'development';

export async function initSocketIO(server: HttpServer): Promise<SocketIOServer> {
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
      if (smc) smc.setQuery(query);
    });

    socket.on('set-all-query', () => {
      console.log(`[Socket.IO] set-all-query`);
      if (smc) smc.setAllQuery();
    });

    socket.on('disconnect', () => {
      console.log(`[Socket.IO] Client ${socket.id} disconnected`);
    });
  });

  // Initialize smartcard reader or demo mode
  setTimeout(async () => {
    if (USE_DEMO_MODE) {
      console.log('[Socket.IO] Demo mode enabled, skipping physical card reader');
      initDemoMode(io);
      return;
    }

    // Check if smart card reader is available before loading the library
    try {
      console.log('[Socket.IO] Checking for smart card reader...');
      // @ts-ignore - CommonJS module
      const { checkSmartCardReader } = await import('./check-reader.cjs');
      const hasReader = await checkSmartCardReader();

      if (!hasReader) {
        console.warn('[Socket.IO] No smart card reader detected');
        console.warn('[Socket.IO] Falling back to demo mode');
        initDemoMode(io);
        return;
      }

      console.log('[Socket.IO] Smart card reader detected, initializing...');
      // Dynamic import for CommonJS module
      // @ts-ignore - CommonJS module without types
      smc = await import('./smartcard/index.cjs');
      smc.init(io);
      console.log('[Socket.IO] Smartcard reader initialized successfully');
    } catch (error) {
      console.warn('[Socket.IO] Error checking smartcard reader:', error instanceof Error ? error.message : 'Unknown error');
      console.warn('[Socket.IO] Falling back to demo mode');
      initDemoMode(io);
    }
  }, 1500);

  return io;
}

export function getIO(): SocketIOServer | null {
  return io;
}
