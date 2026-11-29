/**
 * Login Page — Google sign-in
 * Uses signInWithPopup for all platforms
 */

// ============================================================
// IMPORTS
// ============================================================
import React, { useState, useEffect } from 'react';
import AuthBackground from '../components/AuthBackground';
import AnimatedLogo from '../components/AnimatedLogo';
import { APP_NAME } from '../utils/helpers';
import { signInWithPopup, GoogleAuthProvider, browserPopupRedirectResolver } from 'firebase/auth';
import { auth } from '../firebase';
import InstallButton from '../components/InstallButton';

// ============================================================
// Login — MAIN COMPONENT
// ============================================================

export default function Login() {
  // ------------------------------------------------------------
  // STATE
  // ------------------------------------------------------------
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  // Warm up Google's hidden sign-in page while the login screen is showing, so
  // the popup can open straight from the tap. iPhones block a popup that has to
  // wait for that page to load first — the button then stayed on "Signing in…".
  // Only the login screen does this, so signed-in start-up stays fast.
  useEffect(() => {
    try { browserPopupRedirectResolver._initialize?.(auth).catch(() => {}); } catch { /* best effort */ }
  }, []);

  // ------------------------------------------------------------
  // EVENT HANDLERS
  // ------------------------------------------------------------

  const handleGoogleLogin = async () => {
    setLoading(true);
    setError('');
    const provider = new GoogleAuthProvider();

    // If Google's page never answers (some iPhone home-screen apps), don't hang
    // on "Signing in…" forever — say what to do instead.
    const stuck = setTimeout(() => {
      setLoading(false);
      setError('Sign-in is taking too long. If you opened this from the home screen, open the site in Safari, sign in there, then try again.');
    }, 20000);
    try {
      // Popup on all platforms — most reliable. The popup helper is loaded
      // only now (not at app start — see firebase.js).
      await signInWithPopup(auth, provider, browserPopupRedirectResolver);
      clearTimeout(stuck);
    } catch (err) {
      clearTimeout(stuck);
      console.error('Login error:', err.code, err.message);
      if (err.code === 'auth/popup-closed-by-user') {
        setError('');
      } else if (err.code === 'auth/popup-blocked') {
        setError('Popup blocked. Allow popups for this site and try again.');
      } else {
        setError(err.code || 'Login failed');
      }
      setLoading(false);
    }
  };

  // ------------------------------------------------------------
  // RENDER
  // ------------------------------------------------------------

  return (
    <div className="relative isolate min-h-[100dvh] bg-bb-sidebar flex flex-col items-center justify-center p-4">
      <AuthBackground />
      {/* Brand logo sits on the purple background (it's white, so it can't go on the white card) */}
      <AnimatedLogo className="h-28 w-auto mb-3" />
      <p className="mb-10 text-[13px] font-semibold tracking-[0.35em] uppercase text-[#e3ca7c]" aria-label={APP_NAME}>Studio</p>

      <div className="w-full max-w-sm bg-white rounded-2xl shadow-2xl p-8 text-center">
        <h1 className="text-xl font-bold text-gray-900 mb-1">Welcome</h1>
        <p className="text-sm text-gray-500 mb-8">Sign in to continue</p>

        <button
          onClick={handleGoogleLogin}
          disabled={loading}
          className="w-full flex items-center justify-center gap-3 px-4 py-3 border border-gray-300 rounded-xl hover:bg-gray-50 active:bg-gray-100 transition-colors cursor-pointer disabled:opacity-50"
        >
          <svg width="20" height="20" viewBox="0 0 24 24">
            <path d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z" fill="#4285F4"/>
            <path d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z" fill="#34A853"/>
            <path d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.07H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.93l2.85-2.22.81-.62z" fill="#FBBC05"/>
            <path d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.07l3.66 2.84c.87-2.6 3.3-4.53 6.16-4.53z" fill="#EA4335"/>
          </svg>
          <span className="text-sm font-medium text-gray-700">
            {loading ? 'Signing in...' : 'Sign in with Google'}
          </span>
        </button>

        <InstallButton className="mt-3" />

        {error && (
          <div className="mt-4 p-3 bg-red-50 rounded-lg">
            <p className="text-xs text-red-600">{error}</p>
          </div>
        )}
      </div>

      <p className="text-[11px] text-bb-sidebar-muted mt-6 space-x-3 text-center">
        <a href="#/privacy" className="hover:text-white">Privacy</a>
        <a href="#/terms" className="hover:text-white">Terms</a>
        <a href="#/data-protection" className="hover:text-white">How we protect your data</a>
      </p>
    </div>
  );
}
