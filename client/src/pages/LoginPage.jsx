import React, { useState, useEffect } from 'react';
import { Link, useNavigate, useLocation, useSearchParams } from 'react-router-dom';
import { useForm } from 'react-hook-form';
import { useAuth } from '../hooks/useAuth';
import { ROLE_DASHBOARDS } from '../constants/roles';
import { Alert } from '../components/common/Alert';
import { OAuthButtons } from '../components/auth/OAuthButtons';
import {
  Mail,
  Lock,
  LogIn,
  Shield,
  MapPin,
  Eye,
  EyeOff,
  HelpCircle,
  X,
  PhoneCall,
  Building
} from 'lucide-react';

export const LoginPage = () => {
  const { login } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();
  const [searchParams, setSearchParams] = useSearchParams();

  const [showPassword, setShowPassword] = useState(false);
  const [rememberMe, setRememberMe] = useState(false);
  const [forgotModalOpen, setForgotModalOpen] = useState(false);
  const [apiError, setApiError] = useState(null);
  const [submitting, setSubmitting] = useState(false);

  // Surface OAuth errors passed back via redirect query string
  useEffect(() => {
    const oauthErr = searchParams.get('oauth_error');
    if (oauthErr) {
      setApiError(oauthErr);
      const nextParams = new URLSearchParams(searchParams);
      nextParams.delete('oauth_error');
      setSearchParams(nextParams, { replace: true });
    }
  }, [searchParams, setSearchParams]);

  const {
    register,
    handleSubmit,
    setValue,
    formState: { errors }
  } = useForm({
    defaultValues: {
      email: '',
      password: ''
    }
  });

  // Load saved email if Remember Me was selected previously
  useEffect(() => {
    const savedEmail = localStorage.getItem('civix_remembered_email');
    if (savedEmail) {
      setValue('email', savedEmail);
      setRememberMe(true);
    }
  }, [setValue]);

  const onSubmit = async (data) => {
    try {
      setApiError(null);
      setSubmitting(true);

      if (rememberMe) {
        localStorage.setItem('civix_remembered_email', data.email);
      } else {
        localStorage.removeItem('civix_remembered_email');
      }

      const res = await login(data);
      const user = res.data?.user;

      // Handle mandatory first-login password change
      if (user?.mustChangePassword) {
        navigate('/change-password', { replace: true });
        return;
      }

      // Role-based dashboard redirect
      const destination =
        location.state?.from?.pathname ||
        (user ? ROLE_DASHBOARDS[user.role] : '/citizen/dashboard');

      navigate(destination, { replace: true });
    } catch (err) {
      setApiError(err.message || 'Login failed. Please verify your credentials.');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="space-y-6">
      <div className="text-center">
        <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-emerald-50 dark:bg-emerald-950/50 text-emerald-800 dark:text-emerald-300 border border-emerald-200 dark:border-emerald-800 text-xs font-semibold mb-2">
          <MapPin className="w-3.5 h-3.5 text-emerald-600 dark:text-emerald-400" />
          <span>Ludhiana Civic Service Portal</span>
        </div>
        <h3 className="text-xl font-bold text-navy-950 dark:text-white">Portal Sign In</h3>
        <p className="text-xs text-slate-500 dark:text-slate-400 mt-1">
          Access your civic dashboard and track municipal resolutions
        </p>
      </div>

      {apiError && (
        <Alert
          type="error"
          message={apiError}
          onClose={() => setApiError(null)}
        />
      )}

      <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
        {/* Email Field */}
        <div>
          <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 uppercase tracking-wider mb-1.5">
            Registered Email Address
          </label>
          <div className="relative">
            <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none text-slate-400 dark:text-slate-500">
              <Mail className="w-4 h-4" />
            </div>
            <input
              type="email"
              autoComplete="email"
              {...register('email', {
                required: 'Email address is required',
                pattern: {
                  value: /^[^\s@]+@[^\s@]+\.[^\s@]+$/,
                  message: 'Enter a valid email address'
                }
              })}
              className="w-full pl-9 pr-3 py-2.5 rounded-xl border border-slate-300 dark:border-slate-700 text-sm focus:outline-none focus:ring-2 focus:ring-emerald-500 focus:border-emerald-500 bg-white dark:bg-slate-800 text-slate-900 dark:text-white placeholder-slate-400 dark:placeholder-slate-500 transition-colors"
              placeholder="name@example.com"
            />
          </div>
          {errors.email && (
            <p className="text-xs text-rose-500 mt-1">{errors.email.message}</p>
          )}
        </div>

        {/* Password Field */}
        <div>
          <div className="flex items-center justify-between mb-1.5">
            <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 uppercase tracking-wider">
              Password
            </label>
            <button
              type="button"
              onClick={() => setForgotModalOpen(true)}
              className="text-xs font-medium text-emerald-600 dark:text-emerald-400 hover:text-emerald-700 hover:underline cursor-pointer"
            >
              Forgot password?
            </button>
          </div>
          <div className="relative">
            <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none text-slate-400 dark:text-slate-500">
              <Lock className="w-4 h-4" />
            </div>
            <input
              type={showPassword ? 'text' : 'password'}
              autoComplete="current-password"
              {...register('password', {
                required: 'Password is required'
              })}
              className="w-full pl-9 pr-10 py-2.5 rounded-xl border border-slate-300 dark:border-slate-700 text-sm focus:outline-none focus:ring-2 focus:ring-emerald-500 focus:border-emerald-500 bg-white dark:bg-slate-800 text-slate-900 dark:text-white placeholder-slate-400 dark:placeholder-slate-500 transition-colors"
              placeholder="••••••••"
            />
            <button
              type="button"
              onClick={() => setShowPassword(!showPassword)}
              className="absolute inset-y-0 right-0 pr-3 flex items-center text-slate-400 dark:text-slate-500 hover:text-slate-600 dark:hover:text-slate-300 transition-colors cursor-pointer"
            >
              {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
            </button>
          </div>
          {errors.password && (
            <p className="text-xs text-rose-500 mt-1">{errors.password.message}</p>
          )}
        </div>

        {/* Remember Me Checkbox */}
        <div className="flex items-center justify-between pt-1">
          <label className="flex items-center gap-2 cursor-pointer select-none">
            <input
              type="checkbox"
              checked={rememberMe}
              onChange={(e) => setRememberMe(e.target.checked)}
              className="w-4 h-4 text-emerald-600 rounded border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800 focus:ring-emerald-500"
            />
            <span className="text-xs font-medium text-slate-600 dark:text-slate-400">Remember email on this device</span>
          </label>
        </div>

        <button
          type="submit"
          disabled={submitting}
          className="w-full mt-2 py-3 px-4 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white font-semibold text-sm shadow-sm flex items-center justify-center gap-2 transition-all disabled:opacity-60 cursor-pointer"
        >
          {submitting ? (
            <div className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin"></div>
          ) : (
            <>
              <span>Sign In to CIVIX</span>
              <LogIn className="w-4 h-4" />
            </>
          )}
        </button>
      </form>

      <OAuthButtons mode="signin" onError={setApiError} />

      {/* Security & Access Notice */}
      <div className="pt-4 border-t border-slate-200 dark:border-slate-800 text-center space-y-2">
        <div className="flex items-center justify-center gap-1.5 text-xs text-slate-400 dark:text-slate-500">
          <Shield className="w-3.5 h-3.5 text-emerald-600 dark:text-emerald-400" />
          <span>Secured via Encrypted Session Authentication</span>
        </div>

        <div className="text-xs text-slate-500 dark:text-slate-400">
          <span>Are you a resident of Ludhiana? </span>
          <Link to="/register" className="font-semibold text-emerald-600 dark:text-emerald-400 hover:underline">
            Register as Citizen
          </Link>
        </div>

        <p className="text-[11px] text-slate-400 dark:text-slate-500">
          Staff and officer accounts are provisioned exclusively by the platform administrator.
        </p>
      </div>

      {/* Forgot Password Modal */}
      {forgotModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-navy-950/60 backdrop-blur-sm p-4">
          <div className="bg-white dark:bg-slate-900 rounded-2xl max-w-md w-full p-6 shadow-2xl border border-slate-200 dark:border-slate-800 relative animate-in fade-in zoom-in-95 duration-200 transition-colors">
            <button
              onClick={() => setForgotModalOpen(false)}
              className="absolute top-4 right-4 text-slate-400 hover:text-slate-600 dark:hover:text-slate-200"
            >
              <X className="w-5 h-5" />
            </button>

            <div className="w-12 h-12 rounded-xl bg-emerald-50 dark:bg-emerald-950/50 text-emerald-600 dark:text-emerald-400 flex items-center justify-center mb-4">
              <HelpCircle className="w-6 h-6" />
            </div>

            <h4 className="text-lg font-bold text-navy-950 dark:text-white">Password Recovery Protocol</h4>
            <p className="text-xs text-slate-600 dark:text-slate-300 mt-2 leading-relaxed">
              In accordance with civic cybersecurity guidelines, administrative credentials cannot be reset via unverified public links.
            </p>

            <div className="mt-4 space-y-3">
              <div className="p-3 bg-slate-50 dark:bg-slate-800/60 rounded-xl border border-slate-200 dark:border-slate-700 flex items-start gap-3">
                <Building className="w-4 h-4 text-emerald-600 dark:text-emerald-400 mt-0.5 shrink-0" />
                <div className="text-xs text-slate-700 dark:text-slate-300">
                  <p className="font-semibold">Super Admin & Municipal Officers</p>
                  <p className="text-slate-500 dark:text-slate-400 mt-0.5">Contact the Chief IT Security Officer at Municipal Corporation Headquarters, Zone-A, Mata Rani Chowk.</p>
                </div>
              </div>
              <div className="p-3 bg-slate-50 dark:bg-slate-800/60 rounded-xl border border-slate-200 dark:border-slate-700 flex items-start gap-3">
                <PhoneCall className="w-4 h-4 text-emerald-600 dark:text-emerald-400 mt-0.5 shrink-0" />
                <div className="text-xs text-slate-700 dark:text-slate-300">
                  <p className="font-semibold">Citizens & Field Personnel</p>
                  <p className="text-slate-500 dark:text-slate-400 mt-0.5">Call the Ludhiana Municipal Helpline at 0161-2747011 or email support@civix.ludhiana.gov.in.</p>
                </div>
              </div>
            </div>

            <button
              onClick={() => setForgotModalOpen(false)}
              className="mt-5 w-full py-2.5 rounded-xl bg-navy-950 dark:bg-slate-800 hover:bg-navy-900 dark:hover:bg-slate-700 text-white text-xs font-semibold shadow-sm transition-colors cursor-pointer"
            >
              Close Window
            </button>
          </div>
        </div>
      )}
    </div>
  );
};
