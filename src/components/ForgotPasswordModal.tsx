'use client';

import React, { useState } from 'react';
import Email from '@mui/icons-material/Email';
import Lock from '@mui/icons-material/Lock';
import Close from '@mui/icons-material/Close';
import VpnKey from '@mui/icons-material/VpnKey';
import ArrowForward from '@mui/icons-material/ArrowForward';
import CheckCircle from '@mui/icons-material/CheckCircle';
import ErrorIcon from '@mui/icons-material/Error';
import { authAPI } from '@/lib/api';

interface ForgotPasswordModalProps {
  isOpen: boolean;
  onClose: () => void;
}

export default function ForgotPasswordModal({ isOpen, onClose }: ForgotPasswordModalProps) {
  const [step, setStep] = useState<'email' | 'otp'>('email');
  const [email, setEmail] = useState('');
  const [otp, setOtp] = useState('');
  const [newPassword, setNewPassword] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [success, setSuccess] = useState(false);

  if (!isOpen) return null;

  const handleSendOTP = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setLoading(true);

    try {
      await authAPI.forgotPassword({ email });
      setStep('otp');
    } catch (err: any) {
      setError(err?.response?.data?.message || 'Failed to send OTP. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  const handleResetPassword = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setLoading(true);

    try {
      await authAPI.resetPassword({ email, otp, password: newPassword });
      setSuccess(true);
      setTimeout(() => {
        onClose();
        setSuccess(false);
        setStep('email');
        setEmail('');
        setOtp('');
        setNewPassword('');
      }, 2000);
    } catch (err: any) {
      setError(err?.response?.data?.message || 'Failed to reset password. Please check your OTP.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="fixed inset-0 z-[100] flex items-center justify-center p-4 bg-black/60 backdrop-blur-sm transition-all duration-300">
      <div 
        className="relative w-full max-w-md bg-white rounded-3xl shadow-2xl overflow-hidden animate-in fade-in zoom-in duration-300"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Header */}
        <div className="px-8 pt-8 pb-4 flex justify-between items-start">
          <div>
            <h2 className="text-2xl font-bold text-gray-900 tracking-tight">
              {success ? 'Success!' : step === 'email' ? 'Forgot Password?' : 'Reset Password'}
            </h2>
            <p className="mt-1 text-sm text-gray-500">
              {success 
                ? 'Your password has been reset successfully.' 
                : step === 'email' 
                  ? 'Enter your email to receive a 6-digit OTP code.' 
                  : 'Enter the 6-digit code and your new password.'}
            </p>
          </div>
          <button 
            onClick={onClose}
            className="p-2 hover:bg-gray-100 rounded-full text-gray-400 hover:text-gray-600 transition-colors"
          >
            <Close sx={{ fontSize: 24 }} />
          </button>
        </div>

        <div className="px-8 pb-8">
          {/* Messages */}
          {error && (
            <div className="mb-6 flex items-center gap-2 p-4 bg-red-50 border border-red-200 rounded-xl text-red-700 animate-shake">
              <ErrorIcon sx={{ fontSize: 20 }} />
              <span className="text-sm font-medium">{error}</span>
            </div>
          )}
          
          {success && (
            <div className="mb-6 flex flex-col items-center gap-4 p-8 bg-green-50 border border-green-100 rounded-2xl text-green-700 text-center">
              <div className="w-16 h-16 bg-green-100 rounded-full flex items-center justify-center">
                <CheckCircle sx={{ fontSize: 40 }} className="text-green-600" />
              </div>
              <div>
                <p className="font-semibold text-lg">Password Updated!</p>
                <p className="text-sm text-green-600/80">You can now sign in with your new password.</p>
              </div>
            </div>
          )}

          {!success && (
            <form onSubmit={step === 'email' ? handleSendOTP : handleResetPassword} className="space-y-5 mt-4">
              {step === 'email' ? (
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1.5">Email Address</label>
                  <div className="relative">
                    <div className="absolute inset-y-0 left-0 pl-4 flex items-center pointer-events-none">
                      <Email sx={{ fontSize: 20, color: '#9ca3af' }} />
                    </div>
                    <input
                      type="email"
                      required
                      value={email}
                      onChange={(e) => setEmail(e.target.value)}
                      className="block w-full pl-12 pr-4 py-3.5 bg-gray-50 border border-gray-200 rounded-xl text-gray-900 placeholder-gray-400 focus:outline-none focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500 transition-all"
                      placeholder="you@example.com"
                    />
                  </div>
                </div>
              ) : (
                <>
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1.5">6-Digit OTP Code</label>
                    <div className="relative">
                      <div className="absolute inset-y-0 left-0 pl-4 flex items-center pointer-events-none">
                        <VpnKey sx={{ fontSize: 20, color: '#9ca3af' }} />
                      </div>
                      <input
                        type="text"
                        required
                        maxLength={6}
                        value={otp}
                        onChange={(e) => setOtp(e.target.value.replace(/\D/g, ''))}
                        className="block w-full pl-12 pr-4 py-3.5 bg-gray-50 border border-gray-200 rounded-xl text-gray-900 placeholder-gray-400 focus:outline-none focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500 tracking-[0.5em] font-mono text-lg transition-all"
                        placeholder="000000"
                      />
                    </div>
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1.5">New Password</label>
                    <div className="relative">
                      <div className="absolute inset-y-0 left-0 pl-4 flex items-center pointer-events-none">
                        <Lock sx={{ fontSize: 20, color: '#9ca3af' }} />
                      </div>
                      <input
                        type="password"
                        required
                        value={newPassword}
                        onChange={(e) => setNewPassword(e.target.value)}
                        className="block w-full pl-12 pr-4 py-3.5 bg-gray-50 border border-gray-200 rounded-xl text-gray-900 placeholder-gray-400 focus:outline-none focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500 transition-all"
                        placeholder="••••••••"
                      />
                    </div>
                  </div>
                </>
              )}

              <button
                type="submit"
                disabled={loading}
                className="w-full flex justify-center items-center py-3.5 px-4 border border-transparent text-sm font-semibold rounded-xl text-white bg-gradient-to-r from-blue-600 to-indigo-600 hover:from-blue-700 hover:to-indigo-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-blue-500 disabled:opacity-70 disabled:cursor-not-allowed transition-all shadow-lg shadow-blue-500/25"
              >
                {loading ? (
                  <div className="w-5 h-5 border-2 border-white border-t-transparent rounded-full animate-spin" />
                ) : (
                  <>
                    {step === 'email' ? 'Send OTP Code' : 'Reset Password'}
                    <ArrowForward sx={{ fontSize: 18, ml: 1 }} />
                  </>
                )}
              </button>
              
              {step === 'otp' && (
                <button
                  type="button"
                  onClick={() => setStep('email')}
                  className="w-full text-center text-sm font-medium text-gray-500 hover:text-gray-700 transition-colors"
                >
                  Change Email
                </button>
              )}
            </form>
          )}
        </div>
      </div>
    </div>
  );
}
