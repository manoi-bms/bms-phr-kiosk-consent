import { Server as SocketIOServer } from 'socket.io';

// Demo data สำหรับทดสอบ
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

export function initDemoMode(io: SocketIOServer) {
  console.log('[Demo Mode] Smart card reader demo mode activated');
  console.log('[Demo Mode] Simulating card insertion in 5 seconds...');

  // Simulate card insertion after 5 seconds
  setTimeout(() => {
    console.log('[Demo Mode] Simulating card inserted event');
    io.emit('smc-inserted', {
      status: 202,
      description: 'Card Inserted (Demo)',
      data: {
        message: 'Demo card inserted',
      },
    });

    // Simulate reading data after 2 seconds
    setTimeout(() => {
      console.log('[Demo Mode] Sending demo card data');
      io.emit('smc-data', {
        status: 200,
        description: 'Success (Demo)',
        data: demoCardData,
      });
    }, 2000);
  }, 5000);

  // Add socket event listeners for demo mode
  io.on('connection', (socket) => {
    socket.on('demo-insert-card', () => {
      console.log('[Demo Mode] Manual card insertion triggered');
      io.emit('smc-inserted', {
        status: 202,
        description: 'Card Inserted (Demo)',
        data: {
          message: 'Demo card inserted',
        },
      });

      setTimeout(() => {
        io.emit('smc-data', {
          status: 200,
          description: 'Success (Demo)',
          data: demoCardData,
        });
      }, 2000);
    });

    socket.on('demo-remove-card', () => {
      console.log('[Demo Mode] Manual card removal triggered');
      io.emit('smc-removed', {
        status: 205,
        description: 'Card Removed (Demo)',
        data: {
          message: 'Demo card removed',
        },
      });
    });
  });
}
