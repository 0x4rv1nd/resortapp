'use client';

import React from 'react';
import { Button } from '@mui/material';
import { Inbox, Add, Search } from '@mui/icons-material';
import Link from 'next/link';

interface EmptyStateProps {
  icon?: 'inbox' | 'search' | 'heart' | 'calendar' | 'users';
  title: string;
  description?: string;
  actionLabel?: string;
  onAction?: () => void;
  href?: string;
}

const icons = {
  inbox: Inbox,
  search: Search,
  heart: '❤️',
  calendar: '📅',
  users: '👥',
};

export default function EmptyState({
  icon = 'inbox',
  title,
  description,
  actionLabel,
  onAction,
  href,
}: EmptyStateProps) {
  const IconComponent = icons[icon];

  return (
    <div className="min-h-[40vh] flex items-center justify-center px-4">
      <div className="text-center max-w-md">
        <div className="text-6xl mb-6">
          {typeof IconComponent === 'string' ? IconComponent : <IconComponent sx={{ fontSize: 64, color: 'gray.300' }} />}
        </div>
        <h3 className="text-xl font-bold text-gray-900 mb-2">{title}</h3>
        {description && (
          <p className="text-gray-600 mb-8 max-w-sm mx-auto">{description}</p>
        )}
        {(actionLabel && (onAction || href)) && (
          href ? (
            <Link href={href}>
              <Button
                variant="contained"
                startIcon={<Add />}
                sx={{
                  bgcolor: 'black',
                  '&:hover': { bgcolor: '#333' },
                  borderRadius: 3,
                  textTransform: 'none',
                  px: 4,
                }}
              >
                {actionLabel}
              </Button>
            </Link>
          ) : (
            <Button
              variant="contained"
              startIcon={<Add />}
              onClick={onAction}
              sx={{
                bgcolor: 'black',
                '&:hover': { bgcolor: '#333' },
                borderRadius: 3,
                textTransform: 'none',
                px: 4,
              }}
            >
              {actionLabel}
            </Button>
          )
        )}
      </div>
    </div>
  );
}
