import SmartCardReader from '@/components/SmartCardReader';

export default function SmartCardPage() {
  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 via-indigo-50 to-purple-50 dark:from-gray-900 dark:via-gray-800 dark:to-gray-900 flex items-center justify-center p-4">
      <SmartCardReader />
    </div>
  );
}
