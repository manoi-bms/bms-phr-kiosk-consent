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

    // Demo mode event handlers (always available)
    socket.on('demo-insert-card', () => {
      console.log('[Demo Mode] Manual card insertion triggered');
      io?.emit('smc-inserted', {
        status: 202,
        description: 'Card Inserted (Demo)',
        data: {
          message: 'Demo card inserted',
        },
      });

      setTimeout(() => {
        const demoCardData = {
          cid: '1234567890123',
          name: 'นาย ทดสอบ ระบบ',
          nameEn: 'Mr. Thadsob Rabob',
          dob: '1 ม.ค. 2533',
          gender: 'ชาย',
          issuer: 'สำนักงานเขตบางรัก',
          issueDate: '1 ม.ค. 2563',
          expireDate: '31 ธ.ค. 2573',
          address: '123 ถนนสุขุมวิท แขวงคลองเตย เขตคลองเตย กรุงเทพมหานคร 10110',
          photo: 'data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR42mNk+M9QDwADhgGAWjR9awAAAABJRU5ErkJggg==',
        };
        io?.emit('smc-data', {
          status: 200,
          description: 'Success (Demo)',
          data: demoCardData,
        });
      }, 2000);
    });

    socket.on('demo-remove-card', () => {
      console.log('[Demo Mode] Manual card removal triggered');
      io?.emit('smc-removed', {
        status: 205,
        description: 'Card Removed (Demo)',
        data: {
          message: 'Demo card removed',
        },
      });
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
