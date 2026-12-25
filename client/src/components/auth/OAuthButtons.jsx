import React, { useEffect, useState } from 'react';
import { authService } from '../../services/authService';

const GoogleIcon = () => (
  <svg className="w-4 h-4 shrink-0" viewBox="0 0 24 24" aria-hidden="true">
    <path
      fill="#4285F4"
      d="M23.745 12.27c0-.7-.06-1.4-.19-2.07H12v4.51h6.6c-.29 1.52-1.14 2.82-2.4 3.68v3.05h3.88c2.27-2.09 3.665-5.17 3.665-9.17Z"
    />
    <path
      fill="#34A853"
      d="M12 24c3.3 0 6.08-1.09 8.1-2.96l-3.88-3.05c-1.09.73-2.49 1.16-4.22 1.16-3.24 0-5.99-2.19-6.97-5.14H1.03v3.14C3.04 21.14 7.21 24 12 24Z"
    />
    <path
      fill="#FBBC05"
      d="M5.03 14.01c-.25-.73-.39-1.51-.39-2.31s.14-1.58.39-2.31V6.25H1.03A11.97 11.97 0 0 0 0 11.7c0 1.94.46 3.77 1.03 5.45l4-3.14Z"
    />
    <path
      fill="#EA4335"
      d="M12 4.55c1.8 0 3.41.62 4.68 1.83l3.51-3.51C18.07.98 15.3 0 12 0 7.21 0 3.04 2.86 1.03 7.05l4 3.14C6.01 6.74 8.76 4.55 12 4.55Z"
    />
  </svg>
);

export const OAuthButtons = ({ mode = 'signin', onError }) => {
  const [providers, setProviders] = useState(null);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    let active = true;
    authService
      .getOAuthProviders()
      .then((res) => {
        if (active && res?.data) {
          setProviders(res.data);
        }
      })
      .catch(() => {
        // Ignore; backend route will still validate on click
      });
    return () => {
      active = false;
    };
  }, []);

  const handleGoogleClick = async () => {
    if (providers && providers.google === false) {
      onError?.(
        'Google OAuth is not configured yet. Add GOOGLE_CLIENT_ID and GOOGLE_CLIENT_SECRET to server/.env and restart the server.'
      );
      return;
    }

    try {
      setLoading(true);
      const redirectUri = `${window.location.origin}/oauth/callback`;
      const res = await authService.initOAuth('google', redirectUri);
      const { url, txToken } = res?.data || {};

      if (!url || !txToken) {
        throw new Error('Unable to initialize Google sign-in.');
      }

      sessionStorage.setItem('civix_oauth_tx', txToken);
      window.location.assign(url);
    } catch (err) {
      setLoading(false);
      onError?.(err.message || 'Unable to start Google sign-in. Please try again.');
    }
  };

  const label = mode === 'signup' ? 'Sign up with Google' : 'Continue with Google';

  return (
    <div className="space-y-3">
      <div className="relative flex items-center py-1">
        <div className="flex-grow border-t border-slate-200 dark:border-slate-800" />
        <span className="shrink mx-3 text-[11px] font-semibold uppercase tracking-wider text-slate-400 dark:text-slate-500">
          {mode === 'signup' ? 'Or instant Citizen sign up' : 'Or continue with'}
        </span>
        <div className="flex-grow border-t border-slate-200 dark:border-slate-800" />
      </div>

      <button
        type="button"
        onClick={handleGoogleClick}
        disabled={loading}
        className="w-full py-2.5 px-4 rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800/80 hover:bg-slate-50 dark:hover:bg-slate-800 text-slate-700 dark:text-slate-200 text-sm font-semibold flex items-center justify-center gap-2.5 transition-all disabled:opacity-60 cursor-pointer shadow-sm"
      >
        {loading ? (
          <div className="w-4 h-4 border-2 border-emerald-500 border-t-transparent rounded-full animate-spin" />
        ) : (
          <GoogleIcon />
        )}
        <span>{label}</span>
      </button>
    </div>
  );
};
