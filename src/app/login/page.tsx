'use client';

import React, { useState, useEffect, useRef } from 'react';
import { signIn, getSession } from 'next-auth/react';
import { useRouter, useSearchParams } from 'next/navigation';
import { 
  Email, 
  Lock, 
  Visibility, 
  VisibilityOff,
  BeachAccess,
  ArrowForward,
  CheckCircle,
  Error as ErrorIcon
} from '@mui/icons-material';
import { resortAPI, setAuthToken } from '@/lib/api';
import ForgotPasswordModal from '@/components/ForgotPasswordModal';

export default function UnifiedLogin() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const callbackUrl = searchParams.get('callbackUrl') || '/';
  
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [success, setSuccess] = useState(false);
  const [isForgotPasswordOpen, setIsForgotPasswordOpen] = useState(false);
  const emailRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    emailRef.current?.focus();
  }, []);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    
    if (!email || !password) {
      setError('Please enter both email and password');
      return;
    }

    try {
      setLoading(true);
      const result = await signIn('credentials', {
        email,
        password,
        redirect: false,
      });

      if (result?.error) {
        // NextAuth wraps our thrown error. For custom errors, it might be in result.error
        // Depending on version, it might be the literal message or a code.
        if (result.error === 'CredentialsSignin') {
          setError('Invalid email or password');
        } else {
          setError(result.error);
        }
      } else if (result?.ok) {
        setSuccess(true);
// ... existing session and redirection logic ...
        const session = await getSession();
        const role = (session?.user as any)?.role;

        setTimeout(async () => {
          if (role === 'superadmin') {
            router.push('/admin');
          } else if (role === 'resort_owner') {
            try {
              // Set token for the API calls
              if (session?.accessToken) setAuthToken(session.accessToken);
              
              // Check if owner has any resorts
              const userId = (session?.user as any)?.id;
              const res = await resortAPI.getAll({ ownerId: userId });
              const resorts = res.data?.data?.data || res.data?.data || [];
              
              if (resorts.length === 0) {
                // No resorts yet, force to "Add Resort"
                router.push('/owner/dashboard/resorts/new');
              } else {
                // Has resorts, proceed to dashboard
                router.push('/owner/dashboard');
              }
            } catch (err) {
              console.error('Failed to check resort status:', err);
              router.push('/owner/dashboard');
            }
          } else if (role === 'resort_manager') {
            router.push('/manager/dashboard');
          } else {
            router.push(callbackUrl);
          }
        }, 500);
      }
    } catch {
      setError('Login failed. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen flex" style={{ paddingBottom: 'env(safe-area-inset-bottom, 0px)' }}>
      {/* Left Side - Form */}
      <div className="flex-1 flex flex-col justify-center items-center px-4 sm:px-6 lg:px-8 bg-white py-8 md:py-0">
        <div className="w-full max-w-md space-y-6 md:space-y-8">
          {/* Logo */}
          <div className="text-center">
            <div className="mx-auto w-12 h-12 md:w-16 md:h-16 bg-gradient-to-br from-blue-500 to-blue-700 rounded-xl md:rounded-2xl flex items-center justify-center shadow-lg">
              <BeachAccess sx={{ fontSize: { xs: 26, md: 36 }, color: '#fff' }} />
            </div>
            <h2 className="mt-4 md:mt-6 text-2xl md:text-3xl font-bold text-gray-900 tracking-tight">
              Welcome back
            </h2>
            <p className="mt-1 md:mt-2 text-sm text-gray-600">
              Sign in to access your account
            </p>
          </div>

          {/* Error/Success Messages */}
          {error && (
            <div className="flex items-center gap-2 p-4 bg-red-50 border border-red-200 rounded-xl text-red-700 animate-shake">
              <ErrorIcon sx={{ fontSize: 20 }} />
              <span className="text-sm font-medium">{error}</span>
            </div>
          )}
          
          {success && (
            <div className="flex items-center gap-2 p-4 bg-green-50 border border-green-200 rounded-xl text-green-700">
              <CheckCircle sx={{ fontSize: 20 }} />
              <span className="text-sm font-medium">Login successful! Redirecting...</span>
            </div>
          )}

          {/* Login Form */}
          <form className="mt-6 md:mt-8 space-y-5 md:space-y-6" onSubmit={handleSubmit}>
            <div className="space-y-5">
              <div>
                <label htmlFor="email" className="block text-sm font-medium text-gray-700 mb-1.5">
                  Email address
                </label>
                <div className="relative">
                  <div className="absolute inset-y-0 left-0 pl-4 flex items-center pointer-events-none">
                    <Email sx={{ fontSize: 20, color: '#9ca3af' }} />
                  </div>
                  <input
                    ref={emailRef}
                    id="email"
                    name="email"
                    type="email"
                    autoComplete="email"
                    required
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    className="block w-full pl-12 pr-4 py-3.5 bg-gray-50 border border-gray-200 rounded-xl text-gray-900 placeholder-gray-400 focus:outline-none focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500 transition-all"
                    placeholder="you@example.com"
                  />
                </div>
              </div>

              <div>
                <label htmlFor="password" className="block text-sm font-medium text-gray-700 mb-1.5">
                  Password
                </label>
                <div className="relative">
                  <div className="absolute inset-y-0 left-0 pl-4 flex items-center pointer-events-none">
                    <Lock sx={{ fontSize: 20, color: '#9ca3af' }} />
                  </div>
                  <input
                    id="password"
                    name="password"
                    type={showPassword ? 'text' : 'password'}
                    autoComplete="current-password"
                    required
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    className="block w-full pl-12 pr-12 py-3.5 bg-gray-50 border border-gray-200 rounded-xl text-gray-900 placeholder-gray-400 focus:outline-none focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500 transition-all"
                    placeholder="••••••••"
                  />
                  <button
                    type="button"
                    onClick={() => setShowPassword(!showPassword)}
                    className="absolute inset-y-0 right-0 pr-4 flex items-center"
                  >
                    {showPassword ? (
                      <VisibilityOff sx={{ fontSize: 20, color: '#9ca3af' }} />
                    ) : (
                      <Visibility sx={{ fontSize: 20, color: '#9ca3af' }} />
                    )}
                  </button>
                </div>
              </div>
            </div>

            <div className="flex items-center justify-between">
              <div className="flex items-center">
                <input
                  id="remember-me"
                  name="remember-me"
                  type="checkbox"
                  className="h-4 w-4 text-blue-600 focus:ring-blue-500 border-gray-300 rounded"
                />
                <label htmlFor="remember-me" className="ml-2 block text-sm text-gray-600">
                  Remember me
                </label>
              </div>
              <div className="text-sm">
                <button 
                  type="button"
                  onClick={() => setIsForgotPasswordOpen(true)}
                  className="font-medium text-blue-600 hover:text-blue-500 transition-colors"
                >
                  Forgot password?
                </button>
              </div>
            </div>

            <button
              type="submit"
              disabled={loading}
              className="group relative w-full flex justify-center py-3.5 px-4 border border-transparent text-sm font-semibold rounded-xl text-white bg-gradient-to-r from-blue-500 to-blue-600 hover:from-blue-600 hover:to-blue-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-blue-500 disabled:opacity-70 disabled:cursor-not-allowed transition-all shadow-lg shadow-blue-500/25"
            >
              {loading ? (
                <div className="w-5 h-5 border-2 border-white border-t-transparent rounded-full animate-spin" />
              ) : (
                <>
                  Sign in
                  <ArrowForward sx={{ fontSize: 18, ml: 1 }} className="group-hover:translate-x-1 transition-transform" />
                </>
              )}
            </button>

            <div className="text-center">
              <p className="text-sm text-gray-600">
                Don't have an account?{' '}
                <a href="/register" className="font-medium text-blue-600 hover:text-blue-500">
                  Sign up
                </a>
              </p>
            </div>
          </form>

          {/* Forgot Password Modal */}
          <ForgotPasswordModal 
            isOpen={isForgotPasswordOpen} 
            onClose={() => setIsForgotPasswordOpen(false)} 
          />

          {/* Demo Accounts */}
          <div className="mt-6 md:mt-8 pt-4 md:pt-6 border-t border-gray-100">
            <p className="text-xs text-gray-500 text-center mb-2 md:mb-3">Demo accounts:</p>
            <div className="grid grid-cols-3 gap-2 text-xs">
              <button 
                onClick={() => { setEmail('superadmin@resort.com'); setPassword('password123'); }}
                className="p-2 bg-gray-50 hover:bg-gray-100 rounded-lg text-gray-600 text-center transition-colors active:scale-95"
              >
                Admin
              </button>
              <button 
                onClick={() => { setEmail('owner@resort.com'); setPassword('password123'); }}
                className="p-2 bg-gray-50 hover:bg-gray-100 rounded-lg text-gray-600 text-center transition-colors active:scale-95"
              >
                Owner
              </button>
              <button 
                onClick={() => { setEmail('manager@resort.com'); setPassword('password123'); }}
                className="p-2 bg-gray-50 hover:bg-gray-100 rounded-lg text-gray-600 text-center transition-colors active:scale-95"
              >
                Manager
              </button>
            </div>
          </div>
        </div>
      </div>

      {/* Right Side - Image */}
      <div className="hidden lg:flex lg:flex-1 bg-gradient-to-br from-blue-500 via-blue-600 to-indigo-600 relative overflow-hidden">
        <div className="absolute inset-0 bg-[url('https://images.unsplash.com/photo-1506905925346-21bda4d32df4?auto=format&fit=crop&w=1920&q=80')] bg-cover bg-center opacity-20"></div>
        <div className="absolute inset-0 bg-gradient-to-t from-black/40 via-transparent to-black/20"></div>
        <div className="relative z-10 flex flex-col justify-end p-12">
          <h3 className="text-4xl font-bold text-white mb-4">
            Discover amazing stays
          </h3>
          <p className="text-blue-100 text-lg max-w-md">
            Find and book unique accommodations around the world. Your perfect getaway is just a click away.
          </p>
        </div>
        <div className="absolute top-8 right-8 flex gap-2">
          <div className="w-3 h-3 rounded-full bg-white/30"></div>
          <div className="w-3 h-3 rounded-full bg-white/50"></div>
          <div className="w-3 h-3 rounded-full bg-white/30"></div>
        </div>
      </div>
    </div>
  );
}