# Thai Smartcard Reader Web Application

เว็บแอปพลิเคชันสำหรับอ่านข้อมูลบัตรประชาชนไทยผ่านเครื่องอ่านบัตรอัจฉริยะ (Smart Card Reader) แบบเรียลไทม์ พร้อมระบบแสดงข้อมูลและขอความยินยอมจากผู้ใช้

## คุณสมบัติหลัก

- **การอ่านบัตรแบบเรียลไทม์** - ตรวจจับการใส่และถอดบัตรอัตโนมัติผ่าน Socket.IO
- **แสดงข้อมูลครบถ้วน** - อ่านข้อมูลทุกฟิลด์จากบัตรประชาชน รวมถึงรูปถ่าย
- **ระบบ Consent** - ให้ผู้ใช้ยืนยันหรือปฏิเสธการใช้ข้อมูล
- **Auto Reset** - รีเซ็ตหน้าจอโดยอัตโนมัติเมื่อถอดบัตรออก
- **UI ที่ทันสมัย** - ออกแบบด้วย Tailwind CSS และ shadcn/ui

## เทคโนโลยีที่ใช้

### Frontend
- React 19 + TypeScript
- Tailwind CSS 4
- shadcn/ui components
- Socket.IO Client

### Backend
- Express 4
- Socket.IO Server
- PC/SC Smart Card Library
- Node.js 22

### Smart Card Integration
- `smartcard` - PC/SC wrapper for Node.js
- `legacy-encoding` - Thai character encoding
- `hex2imagebase64` - Image conversion

## การติดตั้งและใช้งาน

### ข้อกำหนดเบื้องต้น

1. **เครื่องอ่านบัตรอัจฉริยะ** - รองรับมาตรฐาน PC/SC
2. **ไดรเวอร์** - ติดตั้ง PC/SC daemon
   - **Ubuntu/Linux**: `sudo apt-get install libpcsclite1 libpcsclite-dev pcscd`
   - **macOS**: มีติดตั้งมาพร้อมระบบ
   - **Windows**: ติดตั้งไดรเวอร์จากผู้ผลิตเครื่องอ่านบัตร
3. **Build Tools** (สำหรับ Linux/macOS)
   - `sudo apt-get install build-essential` (Ubuntu)
   - Xcode Command Line Tools (macOS)

### การติดตั้ง

```bash
# Clone repository
git clone <repository-url>
cd thai-smartcard-webapp

# ติดตั้ง dependencies
pnpm install

# Approve และ build native module
pnpm approve-builds @pokusew/pcsclite
pnpm rebuild @pokusew/pcsclite

# Push database schema
pnpm db:push

# รันในโหมด development
pnpm dev
```

### การใช้งาน

**โหมดปกติ (ต้องมีเครื่องอ่านบัตร):**
1. เชื่อมต่อเครื่องอ่านบัตรเข้ากับคอมพิวเตอร์
2. ตั้งค่า environment variable: `SMARTCARD_DEMO_MODE=false`
3. เปิดเบราว์เซอร์ที่ `http://localhost:3000`
4. ใส่บัตรประชาชนเข้าเครื่องอ่านบัตร
5. รอระบบอ่านข้อมูลและแสดงผล
6. กดปุ่ม "ยืนยัน" หรือ "ปฏิเสธ" ตามต้องการ
7. ถอดบัตรออกเพื่อรีเซ็ตระบบ

**Demo Mode (ไม่ต้องมีเครื่องอ่านบัตร):**
1. รัน `pnpm dev` (demo mode เปิดโดยอัตโนมัติใน development)
2. เปิดเบราว์เซอร์ที่ `http://localhost:3000`
3. ระบบจะจำลองการใส่บัตรอัตโนมัติหลัง 5 วินาที
4. ข้อมูลตัวอย่างจะแสดงบนหน้าจอ
5. ทดสอบการยืนยัน/ปฏิเสธได้ตามปกติ

## โครงสร้างโปรเจกต์

```
thai-smartcard-webapp/
├── client/                    # Frontend React application
│   ├── src/
│   │   ├── components/
│   │   │   └── SmartCardReader.tsx  # Component หลักสำหรับอ่านบัตร
│   │   ├── pages/
│   │   │   └── SmartCardPage.tsx    # หน้าแสดงผล
│   │   └── App.tsx
│   └── public/
├── server/                    # Backend Express application
│   ├── smartcard/            # Smart card reader modules
│   │   ├── apdu/            # APDU commands
│   │   ├── applet/          # Card applet handlers
│   │   ├── helper/          # Utility functions
│   │   └── index.cjs        # Main smartcard module
│   ├── socketio.ts          # Socket.IO integration
│   └── routers.ts           # tRPC routers
└── drizzle/                  # Database schema
```

## การทำงานของระบบ

1. **Backend** เริ่มต้น Socket.IO server และเชื่อมต่อกับเครื่องอ่านบัตร
2. **Frontend** เชื่อมต่อกับ Socket.IO และส่งคำขอให้อ่านข้อมูลทุกฟิลด์
3. เมื่อ**ใส่บัตร** - Backend ส่ง event `smc-inserted` → Frontend แสดงสถานะ "กำลังอ่าน"
4. **อ่านข้อมูลสำเร็จ** - Backend ส่ง event `smc-data` → Frontend แสดงข้อมูลและหน้า consent
5. เมื่อ**ถอดบัตร** - Backend ส่ง event `smc-removed` → Frontend รีเซ็ตกลับสู่สถานะเริ่มต้น

## Socket.IO Events

### Client → Server
- `set-query` - กำหนดฟิลด์ที่ต้องการอ่าน
- `set-all-query` - อ่านข้อมูลทุกฟิลด์

### Server → Client
- `smc-inserted` - ตรวจพบการใส่บัตร
- `smc-data` - ส่งข้อมูลที่อ่านได้
- `smc-removed` - ตรวจพบการถอดบัตร
- `smc-error` - เกิดข้อผิดพลาด
- `smc-incorrect` - ใส่บัตรไม่ถูกต้อง

## ข้อมูลที่อ่านได้

- `cid` - เลขบัตรประชาชน 13 หลัก
- `name` - ชื่อ-นามสกุล (ภาษาไทย)
- `nameEn` - ชื่อ-นามสกุล (ภาษาอังกฤษ)
- `dob` - วันเกิด
- `gender` - เพศ
- `issuer` - หน่วยงานผู้ออกบัตร
- `issueDate` - วันออกบัตร
- `expireDate` - วันหมดอายุ
- `address` - ที่อยู่
- `photo` - รูปถ่าย (Base64)
- `nhso` - ข้อมูลสิทธิ์รักษาพยาบาล
- `laserId` - หมายเลขเลเซอร์

## การแก้ไขปัญหา

### ไม่พบเครื่องอ่านบัตร
- ตรวจสอบว่าเครื่องอ่านบัตรเชื่อมต่อกับคอมพิวเตอร์
- ตรวจสอบว่าติดตั้ง PC/SC daemon แล้ว
- รีสตาร์ท pcscd service: `sudo systemctl restart pcscd`

### Build Error บน @pokusew/pcsclite
- ติดตั้ง build tools: `sudo apt-get install build-essential`
- Approve builds: `pnpm approve-builds @pokusew/pcsclite`
- Rebuild: `pnpm rebuild @pokusew/pcsclite`

### อ่านข้อมูลไม่ได้
- ตรวจสอบว่าบัตรใส่ถูกทิศทาง
- ทำความสะอาดชิปบัตร
- ลองใส่บัตรใหม่อีกครั้ง

## ข้อมูลอ้างอิง

โปรเจกต์นี้ใช้โค้ดจาก [thai-smartcard-nodejs](https://github.com/somprasongd/thai-smartcard-nodejs) โดย Somprasong Damyos

## License

ISC
