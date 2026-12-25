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

const GitHubIcon = () => (
  <svg className="w-4 h-4 shrink-0 fill-current" viewBox="0 0 24 24" aria-hidden="true">
    <path
      fillRule="evenodd"
      clipRule="evenodd"
      d="M12 2C6.477 2 2 6.484 2 12.017c0 4.425 2.865 8.18 6.839 9.504.5.092.682-.217.682-.483 0-.237-.008-.868-.013-1.703-2.782.605-3.369-1.343-3.369-1.343-.454-1.158-1.11-1.466-1.11-1.466-.908-.62.069-.608.069-.608 1.003.07 1.53 1.032 1.53 1.032.892 1.53 2.341 1.088 2.91.832.092-.647.35-1.088.636-1.338-2.22-.253-4.555-1.113-4.555-4.951 0-1.093.39-1.988 1.029-2.688-.103-.253-.446-1.272.098-2.65 0 0 .84-.27 2.75 1.026A9.564 9.564 0 0 1 12 6.844a9.59 9.59 0 0 1 2.504.337c1.909-1.296 2.747-1.027 2.747-1.027.546 1.379.202 2.398.1 2.651.64.7 1.028 1.595 1.028 2.688 0 3.848-2.339 4.695-4.566 4.943.359.309.678.92.678 1.855 0 1.338-.012 2.419-.012 2.747 0 .268.18.58.688.482A10.02 10.02 0 0 0 22 12.017C22 6.484 17.522 2 12 2Z"
    />
  </svg>
);

export const OAuthButtons = ({ mode = 'signin', onError }) => {
  const [providers, setProviders] = useState(null);
  const [loadingProvider, setLoadingProvider] = useState(null);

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

  const handleOAuthClick = (provider, label, envPrefix) => {
    if (providers && providers[provider] === false) {
      onError?.(
        `${label} OAuth is not configured yet. Add ${envPrefix}_CLIENT_ID and ${envPrefix}_CLIENT_SECRET to server/.env and restart the server.`
      );
      return;
    }

    setLoadingProvider(provider);
    window.location.assign(authService.getOAuthUrl(provider));
  };

  const actionPrefix = mode === 'signup' ? 'Sign up' : 'Continue';

  return (
    <div className="space-y-3">
      <div className="relative flex items-center py-1">
        <div className="flex-grow border-t border-slate-200 dark:border-slate-800" />
        <span className="shrink mx-3 text-[11px] font-semibold uppercase tracking-wider text-slate-400 dark:text-slate-500">
          {mode === 'signup' ? 'Or instant Citizen sign up' : 'Or continue with'}
        </span>
        <div className="flex-grow border-t border-slate-200 dark:border-slate-800" />
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
        <button
          type="button"
          onClick={() => handleOAuthClick('google', 'Google', 'GOOGLE')}
          disabled={loadingProvider !== null}
          className="w-full py-2.5 px-3.5 rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800/80 hover:bg-slate-50 dark:hover:bg-slate-800 text-slate-700 dark:text-slate-200 text-xs font-semibold flex items-center justify-center gap-2 transition-all disabled:opacity-60 cursor-pointer shadow-sm"
        >
          {loadingProvider === 'google' ? (
            <div className="w-4 h-4 border-2 border-emerald-500 border-t-transparent rounded-full animate-spin" />
          ) : (
            <GoogleIcon />
          )}
          <span>{actionPrefix} with Google</span>
        </button>

        <button
          type="button"
          onClick={() => handleOAuthClick('github', 'GitHub', 'GITHUB')}
          disabled={loadingProvider !== null}
          className="w-full py-2.5 px-3.5 rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800/80 hover:bg-slate-50 dark:hover:bg-slate-800 text-slate-700 dark:text-slate-200 text-xs font-semibold flex items-center justify-center gap-2 transition-all disabled:opacity-60 cursor-pointer shadow-sm"
        >
          {loadingProvider === 'github' ? (
            <div className="w-4 h-4 border-2 border-emerald-500 border-t-transparent rounded-full animate-spin" />
          ) : (
            <GitHubIcon />
          )}
          <span>{actionPrefix} with GitHub</span>
        </button>
      </div>
    </div>
  );
};
