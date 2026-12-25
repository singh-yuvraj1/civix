import React, { useEffect, useRef } from 'react';
import { useNavigate, useSearchParams } from 'react-router-dom';
import { ShieldCheck } from 'lucide-react';
import { useAuth } from '../hooks/useAuth';
import { authService } from '../services/authService';
import { ROLE_DASHBOARDS } from '../constants/roles';

export const OAuthCallbackPage = () => {
  const { checkAuth, setAuthUser } = useAuth();
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();
  const processedRef = useRef(false);

  useEffect(() => {
    if (processedRef.current) return;
    processedRef.current = true;

    let cancelled = false;

    const completeSignIn = async () => {
      const oauthError = searchParams.get('error');
      const errorDescription = searchParams.get('error_description');
      const code = searchParams.get('code');
      const state = searchParams.get('state');

      if (oauthError) {
        navigate(
          '/login?oauth_error=' +
            encodeURIComponent(errorDescription || 'Google sign-in was cancelled or denied.'),
          { replace: true }
        );
        return;
      }

      try {
        let authenticatedUser = null;

        if (code && state) {
          const txToken = sessionStorage.getItem('civix_oauth_tx');
          sessionStorage.removeItem('civix_oauth_tx');

          const redirectUri = `${window.location.origin}/oauth/callback`;
          const exchangeRes = await authService.exchangeOAuthCode('google', {
            code,
            state,
            redirectUri,
            txToken
          });

          if (cancelled) return;

          authenticatedUser = await checkAuth();
          if (!authenticatedUser && exchangeRes?.data?.user) {
            authenticatedUser = exchangeRes.data.user;
            setAuthUser(authenticatedUser);
          }
        } else {
          authenticatedUser = await checkAuth();
        }

        if (cancelled) return;

        if (authenticatedUser) {
          const destination = ROLE_DASHBOARDS[authenticatedUser.role] || '/citizen/dashboard';
          navigate(destination, { replace: true });
        } else {
          navigate(
            '/login?oauth_error=' +
              encodeURIComponent('OAuth session could not be verified. Please sign in again.'),
            { replace: true }
          );
        }
      } catch (err) {
        if (cancelled) return;
        navigate(
          '/login?oauth_error=' +
            encodeURIComponent(err.message || 'Google sign-in failed. Please try again.'),
          { replace: true }
        );
      }
    };

    completeSignIn();

    return () => {
      cancelled = true;
    };
  }, [checkAuth, navigate, searchParams, setAuthUser]);

  return (
    <div className="py-8 text-center space-y-4">
      <div className="w-12 h-12 rounded-2xl bg-emerald-50 dark:bg-emerald-950/50 border border-emerald-200 dark:border-emerald-800 flex items-center justify-center mx-auto text-emerald-600 dark:text-emerald-400">
        <ShieldCheck className="w-6 h-6 animate-pulse" />
      </div>
      <div className="space-y-1">
        <h3 className="text-base font-bold text-navy-950 dark:text-white">
          Completing Secure Sign-In
        </h3>
        <p className="text-xs text-slate-500 dark:text-slate-400">
          Verifying your civic session and loading your dashboard...
        </p>
      </div>
      <div className="flex justify-center pt-1">
        <div className="w-6 h-6 border-2 border-emerald-500 border-t-transparent rounded-full animate-spin" />
      </div>
    </div>
  );
};
