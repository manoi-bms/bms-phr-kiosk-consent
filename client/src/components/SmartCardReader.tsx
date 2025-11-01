import { useEffect, useState } from 'react';
import { io, Socket } from 'socket.io-client';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { CheckCircle2, XCircle, CreditCard, Loader2 } from 'lucide-react';

interface SmartCardData {
  cid?: string;
  name?: string;
  nameEn?: string;
  dob?: string;
  gender?: string;
  issuer?: string;
  issueDate?: string;
  expireDate?: string;
  address?: string;
  photo?: string;
  nhso?: any;
  laserId?: string;
}

interface SocketResponse {
  status: number;
  description: string;
  data: SmartCardData | { message: string };
}

export default function SmartCardReader() {
  const [socket, setSocket] = useState<Socket | null>(null);
  const [cardData, setCardData] = useState<SmartCardData | null>(null);
  const [status, setStatus] = useState<'waiting' | 'inserted' | 'reading' | 'consent' | 'error'>('waiting');
  const [errorMessage, setErrorMessage] = useState<string>('');
  const [consent, setConsent] = useState<boolean>(false);

  useEffect(() => {
    // Connect to Socket.IO server
    const socketInstance = io(window.location.origin, {
      transports: ['websocket', 'polling'],
    });

    socketInstance.on('connect', () => {
      console.log('[Socket.IO] Connected');
      // Request all fields from smartcard
      socketInstance.emit('set-all-query');
    });

    socketInstance.on('smc-inserted', (response: SocketResponse) => {
      console.log('[Socket.IO] Card inserted:', response);
      setStatus('reading');
      setErrorMessage('');
    });

    socketInstance.on('smc-data', (response: SocketResponse) => {
      console.log('[Socket.IO] Card data received:', response);
      if (response.data && typeof response.data === 'object' && 'cid' in response.data) {
        setCardData(response.data as SmartCardData);
        setStatus('consent');
      }
    });

    socketInstance.on('smc-removed', (response: SocketResponse) => {
      console.log('[Socket.IO] Card removed:', response);
      // Reset to default state
      setCardData(null);
      setStatus('waiting');
      setConsent(false);
      setErrorMessage('');
    });

    socketInstance.on('smc-error', (response: SocketResponse) => {
      console.log('[Socket.IO] Error:', response);
      setStatus('error');
      setErrorMessage(
        typeof response.data === 'object' && 'message' in response.data
          ? response.data.message
          : 'เกิดข้อผิดพลาดในการอ่านบัตร'
      );
    });

    socketInstance.on('smc-incorrect', (response: SocketResponse) => {
      console.log('[Socket.IO] Incorrect card:', response);
      setStatus('error');
      setErrorMessage('ใส่บัตรไม่ถูกต้อง กรุณาลองใหม่อีกครั้ง');
    });

    setSocket(socketInstance);

    return () => {
      socketInstance.disconnect();
    };
  }, []);

  const handleAccept = () => {
    setConsent(true);
  };

  const handleDecline = () => {
    setConsent(false);
    setCardData(null);
    setStatus('waiting');
  };

  const handleSimulateInsert = () => {
    if (socket) {
      console.log('[Demo] Simulating card insert');
      socket.emit('demo-insert-card');
    }
  };

  const handleSimulateRemove = () => {
    if (socket) {
      console.log('[Demo] Simulating card remove');
      socket.emit('demo-remove-card');
    }
  };

  const renderStatus = () => {
    switch (status) {
      case 'waiting':
        return (
          <div className="flex flex-col items-center justify-center py-16 space-y-4">
            <CreditCard className="w-24 h-24 text-muted-foreground animate-pulse" />
            <h3 className="text-2xl font-semibold">รอการใส่บัตรประชาชน</h3>
            <p className="text-muted-foreground">กรุณาใส่บัตรประชาชนเข้าเครื่องอ่านบัตร</p>
          </div>
        );

      case 'reading':
        return (
          <div className="flex flex-col items-center justify-center py-16 space-y-4">
            <Loader2 className="w-24 h-24 text-primary animate-spin" />
            <h3 className="text-2xl font-semibold">กำลังอ่านข้อมูล...</h3>
            <p className="text-muted-foreground">กรุณารอสักครู่</p>
          </div>
        );

      case 'consent':
        if (!cardData) return null;
        return (
          <div className="space-y-6">
            <div className="flex items-center justify-between">
              <h3 className="text-2xl font-semibold">ยืนยันข้อมูลบัตรประชาชน</h3>
              <Badge variant="outline" className="text-lg px-4 py-1">
                <CreditCard className="w-4 h-4 mr-2" />
                บัตรถูกตรวจพบ
              </Badge>
            </div>

            {cardData.photo && (
              <div className="flex justify-center">
                <img
                  src={cardData.photo}
                  alt="รูปถ่าย"
                  className="w-32 h-32 rounded-lg border-2 border-border object-cover"
                />
              </div>
            )}

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <InfoField label="เลขบัตรประชาชน" value={cardData.cid} />
              <InfoField label="ชื่อ-นามสกุล" value={cardData.name} />
              <InfoField label="ชื่อ-นามสกุล (อังกฤษ)" value={cardData.nameEn} />
              <InfoField label="วันเกิด" value={cardData.dob} />
              <InfoField label="เพศ" value={cardData.gender} />
              <InfoField label="ผู้ออกบัตร" value={cardData.issuer} />
              <InfoField label="วันออกบัตร" value={cardData.issueDate} />
              <InfoField label="วันหมดอายุ" value={cardData.expireDate} />
              <InfoField
                label="ที่อยู่"
                value={cardData.address}
                className="md:col-span-2"
              />
            </div>

            {!consent && (
              <div className="flex gap-4 justify-center pt-6">
                <Button
                  onClick={handleDecline}
                  variant="outline"
                  size="lg"
                  className="min-w-32"
                >
                  <XCircle className="w-5 h-5 mr-2" />
                  ปฏิเสธ
                </Button>
                <Button
                  onClick={handleAccept}
                  size="lg"
                  className="min-w-32"
                >
                  <CheckCircle2 className="w-5 h-5 mr-2" />
                  ยืนยัน
                </Button>
              </div>
            )}

            {consent && (
              <div className="flex flex-col items-center justify-center py-8 space-y-4 bg-green-50 dark:bg-green-950 rounded-lg border-2 border-green-500">
                <CheckCircle2 className="w-16 h-16 text-green-600 dark:text-green-400" />
                <h3 className="text-2xl font-semibold text-green-700 dark:text-green-300">
                  ยืนยันข้อมูลเรียบร้อย
                </h3>
                <p className="text-muted-foreground">
                  คุณสามารถถอดบัตรออกได้แล้ว
                </p>
              </div>
            )}
          </div>
        );

      case 'error':
        return (
          <div className="flex flex-col items-center justify-center py-16 space-y-4">
            <XCircle className="w-24 h-24 text-destructive" />
            <h3 className="text-2xl font-semibold text-destructive">เกิดข้อผิดพลาด</h3>
            <p className="text-muted-foreground">{errorMessage}</p>
            <Button onClick={() => setStatus('waiting')} variant="outline">
              ลองใหม่อีกครั้ง
            </Button>
          </div>
        );

      default:
        return null;
    }
  };

  return (
    <div className="space-y-4">
      {/* Demo Control Buttons */}
      <div className="flex justify-center gap-4">
        <Button
          onClick={handleSimulateInsert}
          variant="secondary"
          size="sm"
          disabled={status === 'reading' || status === 'consent'}
        >
          🎮 จำลองใส่บัตร
        </Button>
        <Button
          onClick={handleSimulateRemove}
          variant="secondary"
          size="sm"
          disabled={status === 'waiting'}
        >
          🎮 จำลองถอดบัตร
        </Button>
      </div>

      <Card className="w-full max-w-4xl mx-auto">
        <CardHeader>
          <CardTitle className="text-center text-3xl">
            ระบบอ่านบัตรประชาชนไทย
          </CardTitle>
        </CardHeader>
        <CardContent>{renderStatus()}</CardContent>
      </Card>
    </div>
  );
}

function InfoField({
  label,
  value,
  className = '',
}: {
  label: string;
  value?: string;
  className?: string;
}) {
  return (
    <div className={`space-y-1 ${className}`}>
      <p className="text-sm font-medium text-muted-foreground">{label}</p>
      <p className="text-base font-semibold">{value || '-'}</p>
    </div>
  );
}
