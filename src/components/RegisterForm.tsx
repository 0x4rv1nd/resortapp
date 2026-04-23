'use client';

import React, { useState } from 'react';
import {
  TextField, Button, Typography, Alert, CircularProgress, IconButton, InputAdornment, Box,
} from '@mui/material';
import { authAPI, setAuthToken } from '@/lib/api';
import { getSession, signIn } from 'next-auth/react';
import { Visibility, VisibilityOff } from '@mui/icons-material';

export default function RegisterForm({
  title = 'Create account',
  subtitle = 'Join resorts.in and start booking resorts',
  onSuccess,
  onSwitchToLogin,
  wantsToBeOwner = false,
}: {
  title?: string;
  subtitle?: string;
  onSuccess?: (data: any) => void;
  onSwitchToLogin?: () => void;
  wantsToBeOwner?: boolean;
}) {
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [phone, setPhone] = useState('');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [loading, setLoading] = useState(false);
  const [errors, setErrors] = useState<{ phone?: string; password?: string; confirmPassword?: string; general?: string }>({});
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);

  const validatePhone = (phone: string) => {
    const cleaned = phone.replace(/\D/g, '');
    if (!phone) return 'Phone number is required';
    if (cleaned.length !== 10) return 'Phone number must be exactly 10 digits';
    return '';
  };

  const validatePassword = (password: string) => {
    if (!password) return 'Password is required';
    if (password.length < 8) return 'Password must be at least 8 characters';
    if (!/[A-Z]/.test(password)) return 'Password must contain at least one uppercase letter';
    if (!/[a-z]/.test(password)) return 'Password must contain at least one lowercase letter';
    if (!/[0-9]/.test(password)) return 'Password must contain at least one number';
    if (!/[@$!%*?&.\[\]]/.test(password)) return 'Password must contain at least one special character (@$!%*?&.[])';
    return '';
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    const newErrors: typeof errors = {};
    
    const phoneError = validatePhone(phone);
    if (phoneError) newErrors.phone = phoneError;
    
    const passwordError = validatePassword(password);
    if (passwordError) newErrors.password = passwordError;
    
    if (!name) newErrors.general = 'Full name is required';
    if (!email) newErrors.general = 'Email is required';
    if (!confirmPassword) newErrors.confirmPassword = 'Please confirm your password';
    else if (password !== confirmPassword) newErrors.confirmPassword = 'Passwords do not match';
    
    if (Object.keys(newErrors).length > 0) return setErrors(newErrors);

    try {
      setLoading(true);
      setErrors({});
      const res = await authAPI.register({ name, email, password, confirmPassword, phone, wantsToBeOwner });
      const data = res.data;
      if (data?.success) {
        const { token, user } = data;
        if (token) {
          setAuthToken(token);
          
          await signIn('credentials', { 
            email, 
            password,
            redirect: false 
          });
          
          await getSession();
          
          if (onSuccess) onSuccess(data);
        }
      } else {
        setErrors({ general: data?.message || 'Registration failed' });
      }
    } catch (err: any) {
      const apiErrors = err?.response?.data?.errors;
      if (apiErrors && typeof apiErrors === 'object') {
        const fieldErrors: typeof errors = {};
        if (apiErrors.phone) fieldErrors.phone = Array.isArray(apiErrors.phone) ? apiErrors.phone[0] : apiErrors.phone;
        if (apiErrors.password) fieldErrors.password = Array.isArray(apiErrors.password) ? apiErrors.password[0] : apiErrors.password;
        if (apiErrors.email) fieldErrors.general = Array.isArray(apiErrors.email) ? apiErrors.email[0] : apiErrors.email;
        if (Object.keys(fieldErrors).length > 0) {
          setErrors(fieldErrors);
        } else {
          setErrors({ general: err?.response?.data?.message || err?.message || 'Registration failed' });
        }
      } else {
        setErrors({ general: err?.response?.data?.message || err?.message || 'Registration failed' });
      }
    } finally {
      setLoading(false);
    }
  };

  const inputSx = {
    '& .MuiOutlinedInput-root': {
      borderRadius: 1.5,
      '& fieldset': { borderColor: '#e5e5e5' },
      '&.Mui-focused fieldset': { borderColor: '#0a0a0a' },
    },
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
      
      {errors.general && (
        <Alert severity="error" sx={{ mb: 2, borderRadius: 1.5 }} onClose={() => setErrors({})}>
          {errors.general}
        </Alert>
      )}

      <Box component="form" onSubmit={handleSubmit} sx={{ display: 'flex', flexDirection: 'column', gap: 2 }}>
        <TextField 
          label="Full name" 
          value={name} 
          onChange={(e) => { setName(e.target.value); setErrors(prev => ({ ...prev, general: undefined })); }} 
          fullWidth 
          required 
          size="small" 
          sx={inputSx} 
          error={!!errors.general?.toLowerCase().includes('name')}
          helperText={errors.general?.toLowerCase().includes('name') ? errors.general : ''}
        />
        <TextField 
          label="Email" 
          type="email" 
          value={email} 
          onChange={(e) => { setEmail(e.target.value); setErrors(prev => ({ ...prev, general: undefined })); }} 
          fullWidth 
          required 
          size="small" 
          sx={inputSx}
          error={!!errors.general?.toLowerCase().includes('email')}
          helperText={errors.general?.toLowerCase().includes('email') ? errors.general : ''}
        />
        <TextField 
          label="Phone" 
          value={phone} 
          onChange={(e) => { const val = e.target.value.replace(/\D/g, '').slice(0, 10); setPhone(val); setErrors(prev => ({ ...prev, phone: undefined })); }} 
          fullWidth 
          required 
          size="small" 
          sx={inputSx}
          error={!!errors.phone}
          helperText={errors.phone}
          inputProps={{ maxLength: 10, inputMode: 'numeric', pattern: '[0-9]*' }}
        />
        <TextField
          label="Password" 
          type={showPassword ? 'text' : 'password'} 
          value={password} 
          onChange={(e) => { setPassword(e.target.value); setErrors(prev => ({ ...prev, password: undefined })); }} 
          fullWidth 
          required 
          size="small"
          error={!!errors.password}
          helperText={errors.password}
          InputProps={{ endAdornment: (<InputAdornment position="end"><IconButton onClick={() => setShowPassword(!showPassword)} edge="end" size="small">{showPassword ? <VisibilityOff /> : <Visibility />}</IconButton></InputAdornment>) }}
          sx={inputSx}
        />
        <TextField
          label="Confirm password" 
          type={showConfirmPassword ? 'text' : 'password'} 
          value={confirmPassword} 
          onChange={(e) => { setConfirmPassword(e.target.value); setErrors(prev => ({ ...prev, confirmPassword: undefined })); }} 
          fullWidth 
          required 
          size="small"
          error={!!errors.confirmPassword}
          helperText={errors.confirmPassword}
          InputProps={{ endAdornment: (<InputAdornment position="end"><IconButton onClick={() => setShowConfirmPassword(!showConfirmPassword)} edge="end" size="small">{showConfirmPassword ? <VisibilityOff /> : <Visibility />}</IconButton></InputAdornment>) }}
          sx={inputSx}
        />

        <Box sx={{ mt: 1, display: 'flex', flexDirection: 'column', gap: 2 }}>
          <Button type="submit" variant="contained" fullWidth size="medium" disabled={loading} sx={{ py: 1.5, borderRadius: 2, fontWeight: 600, fontSize: '16px', bgcolor: '#0064D2', '&:hover': { bgcolor: '#004D9E' } }}>
            {loading ? <CircularProgress size={20} color="inherit" /> : 'Create account'}
          </Button>

          {onSwitchToLogin && (
            <Typography variant="body2" sx={{ color: '#737373', textAlign: 'center' }}>
              Already have an account?{' '}
              <Button onClick={onSwitchToLogin} sx={{ textTransform: 'none', p: 0, minWidth: 'auto', color: '#0a0a0a', fontWeight: 600, '&:hover': { bgcolor: 'transparent', textDecoration: 'underline' } }}>
                Sign in
              </Button>
            </Typography>
          )}
        </Box>
      </Box>
    </Box>
  );
}
