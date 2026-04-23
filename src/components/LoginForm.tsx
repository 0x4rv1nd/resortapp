'use client';

import React, { useState } from 'react';
import { TextField, Button, Typography, Alert, CircularProgress, Box } from '@mui/material';
import { signIn, getSession } from 'next-auth/react';
import { useRouter } from 'next/navigation';

interface LoginFormProps {
  title?: string;
  subtitle?: string;
  redirectUrl?: string; // Where to redirect if no onSuccess is provided
  onSuccess?: () => void;
  onSwitchToRegister?: () => void;
  hideRegisterContext?: boolean; 
}

export default function LoginForm({
  title,
  subtitle,
  redirectUrl = '/',
  onSuccess,
  onSwitchToRegister,
  hideRegisterContext = false,
}: LoginFormProps) {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const router = useRouter();

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    if (!email || !password) return setError('Please enter email and password');

    try {
      setLoading(true);
      const result = await signIn('credentials', { email, password, redirect: false });
      if (result?.error) {
        setError('Invalid credentials');
      } else if (result?.ok) {
        if (onSuccess) {
          onSuccess();
        } else {
          // Check role for redirection
          const session = await getSession();
          const role = (session?.user as any)?.role;

          if (role === 'superadmin') {
            router.push('/admin');
          } else if (role === 'resort_owner') {
            router.push(redirectUrl === '/' ? '/owner/dashboard' : redirectUrl);
          } else if (role === 'resort_manager') {
            router.push('/manager/dashboard');
          } else {
            router.push(redirectUrl);
          }
          router.refresh();
        }
      }
    } catch {
      setError('Login failed');
    } finally {
      setLoading(false);
    }
  };

  return (
    <Box sx={{ width: '100%', bgcolor: 'white', p: { xs: 3, md: 4 }, borderRadius: 3, boxShadow: '0 8px 32px rgba(0,0,0,0.08)', border: '1px solid #e5e5e5' }}>
      {title && (
        <Typography variant="h5" sx={{ fontWeight: 600, color: '#222', mb: subtitle ? 1 : 3, textAlign: 'center' }}>
          {title}
        </Typography>
      )}
      {subtitle && (
        <Typography variant="body2" sx={{ color: '#737373', mb: 3, textAlign: 'center' }}>
          {subtitle}
        </Typography>
      )}
      {error && (
        <Alert severity="error" sx={{ mb: 2, borderRadius: 1.5 }} onClose={() => setError(null)}>
          {error}
        </Alert>
      )}
      <Box component="form" onSubmit={handleSubmit} sx={{ display: 'flex', flexDirection: 'column', gap: 2 }}>
        <TextField
          label="Email"
          type="email"
          value={email}
          onChange={(e) => setEmail(e.target.value)}
          fullWidth required size="small"
          sx={{
            '& .MuiOutlinedInput-root': {
              borderRadius: 1.5,
              '& fieldset': { borderColor: '#e5e5e5' },
              '&.Mui-focused fieldset': { borderColor: '#0a0a0a' },
            },
          }}
        />
        <TextField
          label="Password"
          type="password"
          value={password}
          onChange={(e) => setPassword(e.target.value)}
          fullWidth required size="small"
          sx={{
            '& .MuiOutlinedInput-root': {
              borderRadius: 1.5,
              '& fieldset': { borderColor: '#e5e5e5' },
              '&.Mui-focused fieldset': { borderColor: '#0a0a0a' },
            },
          }}
        />
        <Box sx={{ mt: 1, display: 'flex', flexDirection: 'column', gap: 2 }}>
          <Button
            type="submit"
            variant="contained"
            fullWidth
            size="medium"
            disabled={loading}
            sx={{
              py: 1.5,
              borderRadius: 2,
              fontWeight: 600,
              fontSize: '16px',
              bgcolor: '#0064D2',
              '&:hover': { bgcolor: '#004D9E' },
            }}
          >
            {loading ? <CircularProgress size={20} color="inherit" /> : 'Sign in'}
          </Button>

          {!hideRegisterContext && onSwitchToRegister && (
            <Typography variant="body2" sx={{ color: '#737373', textAlign: 'center' }}>
              Don&apos;t have an account?{' '}
              <Button
                onClick={onSwitchToRegister}
                sx={{
                  textTransform: 'none', p: 0, minWidth: 'auto',
                  color: '#0a0a0a', fontWeight: 500,
                  '&:hover': { bgcolor: 'transparent', textDecoration: 'underline' },
                }}
              >
                Sign up
              </Button>
            </Typography>
          )}
        </Box>
      </Box>
    </Box>
  );
}
