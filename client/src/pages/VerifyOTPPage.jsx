import VerifyOTP from '../components/Auth/VerifyOTP';

export default function VerifyOTPPage() {
  return (
    <div className="min-h-screen bg-gray-50 flex items-center justify-center p-4">
      <div className="w-full max-w-sm bg-white rounded-2xl border border-gray-100 p-8 shadow-sm">
        <div className="flex items-center gap-2 mb-8">
          <div className="w-8 h-8 bg-brand-400 rounded-xl flex items-center justify-center">
            <span className="text-white text-sm font-bold">S</span>
          </div>
          <span className="font-semibold text-gray-900 text-lg">SyncSpace</span>
        </div>
        <VerifyOTP />
      </div>
    </div>
  );
}