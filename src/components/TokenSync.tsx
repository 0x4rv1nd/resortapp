'use client';

import { useEffect } from 'react';
import { useSession, getSession } from 'next-auth/react';
import { setAuthToken, registerRefreshHandler } from '@/lib/api';

/**
 * TokenSync — mounted once at the root level inside the SessionProvider.
 * Whenever the session changes (login, logout, token refresh) it pushes the
 * latest accessToken into the api module's interceptor so every subsequent
 * API call is automatically authenticated.
 */
export default function TokenSync() {
  const { data: session } = useSession();

  useEffect(() => {
    setAuthToken((session as any)?.accessToken ?? null);
  }, [session]);

  useEffect(() => {
    registerRefreshHandler(async () => {
      // getSession() will trigger the jwt callback, which will refresh the token if expired
      const newSession = await getSession() as any;
      return newSession?.accessToken ?? null;
    });
  }, []);

  return null;
}
