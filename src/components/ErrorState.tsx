'use client';

import React from 'react';
import { Button } from '@mui/material';
import { ErrorOutline, Refresh, Home, ArrowBack } from '@mui/icons-material';
import Link from 'next/link';

interface ErrorStateProps {
  title?: string;
  message?: string;
  onRetry?: () => void;
  showHome?: boolean;
  showBack?: boolean;
  onBack?: () => void;
}

export default function ErrorState({
  title = 'Something went wrong',
  message = 'We encountered an error while loading this page. Please try again.',
  onRetry,
  showHome = true,
  showBack = false,
  onBack,
}: ErrorStateProps) {
  return (
    <div className="min-h-[50vh] flex items-center justify-center px-4">
      <div className="text-center max-w-md">
        <div className="w-20 h-20 bg-red-50 rounded-full flex items-center justify-center mx-auto mb-6">
          <ErrorOutline sx={{ fontSize: 40, color: 'error.main' }} />
        </div>
        <h2 className="text-2xl font-bold text-gray-900 mb-2">{title}</h2>
        <p className="text-gray-600 mb-8">{message}</p>
        <div className="flex flex-wrap gap-3 justify-center">
          {onRetry && (
            <Button
              variant="contained"
              startIcon={<Refresh />}
              onClick={onRetry}
              sx={{
                bgcolor: 'black',
                '&:hover': { bgcolor: '#333' },
                borderRadius: 3,
                textTransform: 'none',
                px: 3,
              }}
            >
              Try Again
            </Button>
          )}
          {showBack && (
            <Button
              variant="outlined"
              startIcon={<ArrowBack />}
              onClick={onBack}
              sx={{
                borderRadius: 3,
                textTransform: 'none',
                px: 3,
              }}
            >
              Go Back
            </Button>
          )}
          {showHome && (
            <Link href="/">
              <Button
                variant="outlined"
                startIcon={<Home />}
                sx={{
                  borderRadius: 3,
                  textTransform: 'none',
                  px: 3,
                }}
              >
                Home
              </Button>
            </Link>
          )}
        </div>
      </div>
    </div>
  );
}
