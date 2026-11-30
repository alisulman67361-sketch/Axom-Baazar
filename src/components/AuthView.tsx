import React, { useState } from 'react';
import { signInWithPopup } from 'firebase/auth';
import { CheckCircle2, Lock, ShieldCheck, ShoppingBag } from 'lucide-react';
import { auth, googleProvider } from '../firebase';
import { ShopEaseLogo } from './StudioArt';

interface AuthViewProps {
  onSuccess: () => void;
  onContinueAsGuest: () => void;
}

export const AuthView: React.FC<AuthViewProps> = ({
  onSuccess,
  onContinueAsGuest,
}) => {
  const [mode, setMode] = useState<'login' | 'register'>('login');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  const handleGoogleAuth = async () => {
    setError('');
    setLoading(true);
    try {
      await signInWithPopup(auth, googleProvider);
      onSuccess();
    } catch (err) {
      const msg =
        err instanceof Error ? err.message : 'Unable to sign in with Google.';
      if (msg.includes('popup-closed-by-user')) {
        setError('Sign-in popup was closed before completing.');
      } else {
        setError(msg);
      }
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="max-w-md mx-auto py-4 sm:py-10">
      <div className="bg-white dark:bg-[#171524] rounded-3xl border border-[#E8E5F2] dark:border-[#28253A] p-7 sm:p-9 space-y-6">
        <div className="text-center space-y-2">
          <div className="flex justify-center">
            <ShopEaseLogo size="lg" />
          </div>
          <h2 className="font-display text-2xl font-extrabold text-[#141124] dark:text-white">
            {mode === 'login' ? 'Welcome back' : 'Create your account'}
          </h2>
          <p className="text-sm text-slate-500 dark:text-slate-400">
            ShopEase · Shop Smart. Live Better.
          </p>
        </div>

        {/* Mode Switch */}
        <div className="grid grid-cols-2 gap-1 p-1 rounded-xl bg-[#F3F1FA] dark:bg-[#1F1C2E]">
          <button
            type="button"
            onClick={() => {
              setMode('login');
              setError('');
            }}
            className={`min-h-[38px] rounded-lg text-sm font-semibold transition-colors cursor-pointer ${
              mode === 'login'
                ? 'bg-white dark:bg-[#171524] text-[#141124] dark:text-white shadow-xs'
                : 'text-slate-600 dark:text-slate-400'
            }`}
          >
            Sign In
          </button>
          <button
            type="button"
            onClick={() => {
              setMode('register');
              setError('');
            }}
            className={`min-h-[38px] rounded-lg text-sm font-semibold transition-colors cursor-pointer ${
              mode === 'register'
                ? 'bg-white dark:bg-[#171524] text-[#141124] dark:text-white shadow-xs'
                : 'text-slate-600 dark:text-slate-400'
            }`}
          >
            Register
          </button>
        </div>

        <div className="space-y-3 text-xs text-slate-600 dark:text-slate-300 bg-[#F8F7FC] dark:bg-[#1F1C2E] rounded-2xl p-4 border border-[#E8E5F2] dark:border-[#28253A]">
          <div className="flex items-center gap-2.5">
            <ShoppingBag className="w-4 h-4 text-[#5B21B6] dark:text-violet-400 shrink-0" />
            <span>Sync wishlist, saved delivery addresses, and order history</span>
          </div>
          <div className="flex items-center gap-2.5">
            <CheckCircle2 className="w-4 h-4 text-emerald-600 dark:text-emerald-400 shrink-0" />
            <span>Post verified product reviews and track shipments live</span>
          </div>
          <div className="flex items-center gap-2.5">
            <ShieldCheck className="w-4 h-4 text-[#5B21B6] dark:text-violet-400 shrink-0" />
            <span>Authorized store owners unlock the Business Admin Panel</span>
          </div>
        </div>

        {error && (
          <div className="p-3 rounded-xl bg-rose-50 dark:bg-rose-950/40 border border-rose-200 dark:border-rose-800 text-xs text-rose-700 dark:text-rose-300">
            {error}
          </div>
        )}

        <div className="space-y-3">
          <button
            type="button"
            disabled={loading}
            onClick={handleGoogleAuth}
            className="w-full min-h-[48px] px-5 py-3 rounded-2xl bg-[#5B21B6] hover:bg-[#4C1D95] disabled:opacity-60 text-white text-sm sm:text-base font-semibold flex items-center justify-center gap-3 transition-colors shadow-sm cursor-pointer"
          >
            <svg viewBox="0 0 24 24" className="w-5 h-5 shrink-0" aria-hidden="true">
              <path
                fill="currentColor"
                d="M21.35 11.1h-9.17v2.73h6.51c-.33 3.81-3.5 5.44-6.5 5.44C8.36 19.27 5 16.25 5 12c0-4.1 3.2-7.27 7.2-7.27c3.09 0 4.9 1.97 4.9 1.97L19 4.72S16.56 2 12.1 2C6.42 2 2.03 6.8 2.03 12c0 5.05 4.13 10 10.22 10c5.35 0 9.25-3.67 9.25-9.09c0-1.15-.15-1.81-.15-1.81Z"
              />
            </svg>
            <span>
              {loading
                ? 'Connecting...'
                : mode === 'login'
                  ? 'Continue with Google'
                  : 'Register with Google'}
            </span>
          </button>

          <button
            type="button"
            onClick={onContinueAsGuest}
            className="w-full min-h-[44px] px-4 py-2.5 rounded-2xl border border-[#E8E5F2] dark:border-[#28253A] text-sm font-medium text-slate-600 dark:text-slate-300 hover:bg-[#F8F7FC] dark:hover:bg-[#1F1C2E] transition-colors cursor-pointer"
          >
            Continue Browsing as Guest
          </button>
        </div>

        <p className="text-[11px] text-center text-slate-400 flex items-center justify-center gap-1.5">
          <Lock className="w-3.5 h-3.5" />
          <span>Secured by Firebase Authentication</span>
        </p>
      </div>
    </div>
  );
};
