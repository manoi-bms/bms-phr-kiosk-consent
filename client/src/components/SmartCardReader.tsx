import { useEffect, useState } from 'react';
import { io, Socket } from 'socket.io-client';
import { Card, CardContent } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { CheckCircle2, XCircle, CreditCard, Loader2, Shield, Activity } from 'lucide-react';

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
          <div className="flex flex-col items-center justify-center min-h-[60vh] space-y-8">
            <div className="relative">
              {/* Outer glow rings */}
              <div className="absolute inset-0 bg-gradient-to-br from-primary/30 via-primary/20 to-transparent blur-3xl rounded-full animate-pulse"></div>
              <div className="absolute inset-0 bg-primary/10 blur-2xl rounded-full animate-pulse" style={{animationDelay: '0.5s'}}></div>
              
              {/* Card icon with elegant styling */}
              <div className="relative bg-gradient-to-br from-primary/10 to-primary/5 p-12 rounded-3xl border-2 border-primary/20 shadow-2xl backdrop-blur-sm">
                <div className="absolute inset-0 bg-gradient-to-tr from-primary/5 to-transparent rounded-3xl"></div>
                <CreditCard className="relative w-24 h-24 text-primary drop-shadow-lg animate-pulse" strokeWidth={1.5} />
                {/* Decorative corner accents */}
                <div className="absolute top-2 left-2 w-4 h-4 border-t-2 border-l-2 border-primary/40 rounded-tl-lg"></div>
                <div className="absolute top-2 right-2 w-4 h-4 border-t-2 border-r-2 border-primary/40 rounded-tr-lg"></div>
                <div className="absolute bottom-2 left-2 w-4 h-4 border-b-2 border-l-2 border-primary/40 rounded-bl-lg"></div>
                <div className="absolute bottom-2 right-2 w-4 h-4 border-b-2 border-r-2 border-primary/40 rounded-br-lg"></div>
              </div>
            </div>
            <div className="text-center space-y-4 max-w-md">
              <h2 className="text-3xl font-bold tracking-tight bg-gradient-to-r from-foreground to-foreground/70 bg-clip-text">รอการใส่บัตรประชาชน</h2>
              <p className="text-lg text-muted-foreground leading-relaxed">
                กรุณาใส่บัตรประชาชนเข้าเครื่องอ่านบัตร<br />
                เพื่อเริ่มกระบวนการให้ความยินยอม
              </p>
            </div>
          </div>
        );

      case 'reading':
        return (
          <div className="flex flex-col items-center justify-center min-h-[60vh] space-y-8">
            <div className="relative">
              <div className="absolute inset-0 bg-primary/20 blur-3xl rounded-full"></div>
              <Loader2 className="relative w-32 h-32 text-primary animate-spin" strokeWidth={1.5} />
            </div>
            <div className="text-center space-y-4">
              <h2 className="text-3xl font-bold tracking-tight">กำลังอ่านข้อมูล</h2>
              <p className="text-lg text-muted-foreground">กรุณารอสักครู่...</p>
            </div>
          </div>
        );

      case 'consent':
        if (!cardData) return null;
        return (
          <div className="max-w-5xl mx-auto py-8 space-y-8">
            {/* Header Section */}
            <div className="text-center space-y-4 pb-6 border-b">
              <div className="flex items-center justify-center gap-3">
                <Shield className="w-10 h-10 text-primary" />
                <h2 className="text-3xl font-bold tracking-tight">ยืนยันข้อมูลและให้ความยินยอม</h2>
              </div>
              <p className="text-muted-foreground text-lg">
                กรุณาตรวจสอบข้อมูลของคุณและให้ความยินยอมในการเข้าถึงข้อมูลประวัติสุขภาพ
              </p>
            </div>

            {/* Card Data Display */}
            <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
              {/* Photo Section */}
              <div className="lg:col-span-1 flex flex-col items-center space-y-4">
                {cardData.photo && (
                  <div className="relative group">
                    <div className="absolute inset-0 bg-primary/10 blur-xl rounded-2xl group-hover:bg-primary/20 transition-colors"></div>
                    <img
                      src={cardData.photo}
                      alt="รูปถ่าย"
                      className="relative w-48 h-48 rounded-2xl border-4 border-border object-cover shadow-xl"
                    />
                  </div>
                )}
                <Badge variant="outline" className="text-base px-4 py-2">
                  <CreditCard className="w-4 h-4 mr-2" />
                  บัตรประชาชนไทย
                </Badge>
              </div>

              {/* Personal Information */}
              <div className="lg:col-span-2 space-y-6">
                <Card className="border-2">
                  <CardContent className="pt-6">
                    <h3 className="text-xl font-semibold mb-4 flex items-center gap-2">
                      <Activity className="w-5 h-5 text-primary" />
                      ข้อมูลส่วนบุคคล
                    </h3>
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                      <InfoField label="เลขบัตรประชาชน" value={cardData.cid} highlight />
                      <InfoField label="ชื่อ-นามสกุล" value={cardData.name} highlight />
                      <InfoField label="ชื่อ-นามสกุล (อังกฤษ)" value={cardData.nameEn} />
                      <InfoField label="วันเกิด" value={cardData.dob} />
                      <InfoField label="เพศ" value={cardData.gender} />
                      <InfoField label="ผู้ออกบัตร" value={cardData.issuer} />
                      <InfoField label="วันออกบัตร" value={cardData.issueDate} />
                      <InfoField label="วันหมดอายุ" value={cardData.expireDate} />
                    </div>
                  </CardContent>
                </Card>

                <Card className="border-2">
                  <CardContent className="pt-6">
                    <h3 className="text-xl font-semibold mb-4">ที่อยู่ตามทะเบียนบ้าน</h3>
                    <p className="text-base leading-relaxed">{cardData.address || '-'}</p>
                  </CardContent>
                </Card>
              </div>
            </div>

            {/* Consent Actions */}
            {!consent && (
              <Card className="border-2 border-primary/20 bg-primary/5">
                <CardContent className="pt-6">
                  <div className="space-y-6">
                    <div className="flex items-start gap-3">
                      <Shield className="w-6 h-6 text-primary mt-1 flex-shrink-0" />
                      <div className="space-y-2">
                        <h3 className="text-xl font-semibold">การให้ความยินยอม</h3>
                        <p className="text-muted-foreground leading-relaxed">
                          ข้าพเจ้ายินยอมให้เข้าถึงข้อมูลประวัติสุขภาพของข้าพเจ้า เพื่อวัตถุประสงค์ในการให้บริการทางการแพทย์
                          และการดูแลสุขภาพ โดยข้อมูลจะถูกเก็บรักษาความปลอดภัยตามมาตรฐาน PDPA
                        </p>
                      </div>
                    </div>
                    
                    <div className="flex gap-4 justify-center pt-4">
                      <Button
                        onClick={handleDecline}
                        variant="outline"
                        size="lg"
                        className="min-w-40 h-14 text-base"
                      >
                        <XCircle className="w-5 h-5 mr-2" />
                        ไม่ยินยอม
                      </Button>
                      <Button
                        onClick={handleAccept}
                        size="lg"
                        className="min-w-40 h-14 text-base bg-primary hover:bg-primary/90"
                      >
                        <CheckCircle2 className="w-5 h-5 mr-2" />
                        ยินยอม
                      </Button>
                    </div>
                  </div>
                </CardContent>
              </Card>
            )}

            {/* Success State */}
            {consent && (
              <Card className="border-2 border-green-500 bg-green-50 dark:bg-green-950">
                <CardContent className="pt-6">
                  <div className="flex flex-col items-center justify-center py-8 space-y-6">
                    <div className="relative">
                      <div className="absolute inset-0 bg-green-500/20 blur-2xl rounded-full"></div>
                      <CheckCircle2 className="relative w-24 h-24 text-green-600 dark:text-green-400" />
                    </div>
                    <div className="text-center space-y-2">
                      <h3 className="text-3xl font-bold text-green-700 dark:text-green-300">
                        ยืนยันความยินยอมเรียบร้อย
                      </h3>
                      <p className="text-lg text-muted-foreground">
                        ข้อมูลของคุณได้รับการบันทึกเรียบร้อยแล้ว<br />
                        คุณสามารถถอดบัตรออกได้
                      </p>
                    </div>
                  </div>
                </CardContent>
              </Card>
            )}
          </div>
        );

      case 'error':
        return (
          <div className="flex flex-col items-center justify-center min-h-[60vh] space-y-8">
            <div className="relative">
              <div className="absolute inset-0 bg-destructive/20 blur-3xl rounded-full"></div>
              <XCircle className="relative w-32 h-32 text-destructive" strokeWidth={1.5} />
            </div>
            <div className="text-center space-y-4 max-w-md">
              <h2 className="text-3xl font-bold tracking-tight text-destructive">เกิดข้อผิดพลาด</h2>
              <p className="text-lg text-muted-foreground">{errorMessage}</p>
              <Button onClick={() => setStatus('waiting')} variant="outline" size="lg" className="mt-4">
                ลองใหม่อีกครั้ง
              </Button>
            </div>
          </div>
        );

      default:
        return null;
    }
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-background via-background to-primary/5">
      {/* Header */}
      <header className="border-b bg-background/80 backdrop-blur-sm sticky top-0 z-50">
        <div className="container mx-auto px-4 py-6">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-3">
              <div className="p-2 bg-primary/10 rounded-lg">
                <Shield className="w-8 h-8 text-primary" />
              </div>
              <div>
                <h1 className="text-2xl font-bold tracking-tight">
                  ระบบให้ความยินยอมเข้าถึงข้อมูลประวัติสุขภาพ
                </h1>
                <p className="text-sm text-muted-foreground">ด้วยบัตรประชาชน</p>
              </div>
            </div>
            
            {/* Demo Controls */}
            <div className="flex gap-3">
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
          </div>
        </div>
      </header>

      {/* Main Content */}
      <main className="container mx-auto px-4 py-8">
        {renderStatus()}
      </main>

      {/* Footer */}
      <footer className="border-t bg-background/50 backdrop-blur-sm mt-auto">
        <div className="container mx-auto px-4 py-6">
          <div className="flex items-center justify-center gap-2 text-sm text-muted-foreground">
            <Shield className="w-4 h-4" />
            <span>ข้อมูลของคุณได้รับการปกป้องตามมาตรฐาน PDPA</span>
          </div>
        </div>
      </footer>
    </div>
  );
}

function InfoField({
  label,
  value,
  highlight = false,
}: {
  label: string;
  value?: string;
  highlight?: boolean;
}) {
  return (
    <div className="space-y-2">
      <p className="text-sm font-medium text-muted-foreground">{label}</p>
      <p className={`text-base ${highlight ? 'font-bold text-lg' : 'font-semibold'}`}>
        {value || '-'}
      </p>
    </div>
  );
}
