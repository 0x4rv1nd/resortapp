import NextAuth from 'next-auth';
import { JWT } from 'next-auth/jwt';
import CredentialsProvider from 'next-auth/providers/credentials';
import axios from 'axios';

declare module 'next-auth/jwt' {
  interface JWT {
    id?: string;
    accessToken?: string;
    refreshToken?: string;
    accessTokenExpires?: number;
    role?: string;
    error?: string;
  }
}

const API_BASE_URL = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:5001/api';

async function refreshAccessToken(token: JWT): Promise<JWT> {
  try {
    const response = await axios.post(`${API_BASE_URL}/auth/refresh`, {
      token: token.refreshToken,
    });

    const refreshed = response.data;

    return {
      ...token,
      accessToken: refreshed.token || refreshed.accessToken,
      refreshToken: refreshed.refreshToken || token.refreshToken,
      accessTokenExpires: Date.now() + (refreshed.expiresIn ? refreshed.expiresIn * 1000 : 60 * 60 * 1000),
    };
  } catch (error) {
    console.error('Refresh access token error:', error);
    return {
      ...token,
      error: 'RefreshAccessTokenError',
    };
  }
}

export const authOptions = {
  providers: [
    CredentialsProvider({
      name: 'credentials',
      credentials: {
        email: { label: 'Email', type: 'email' },
        password: { label: 'Password', type: 'password' }
      },
      async authorize(credentials: Record<string, string> | undefined) {
        if (!credentials?.email || !credentials?.password) {
          return null;
        }

        try {
          const response = await axios.post(`${API_BASE_URL}/auth/login`, {
            email: credentials.email,
            password: credentials.password,
          });

          const { token, refreshToken, user, expiresIn } = response.data;

          if (token && user) {
            return {
              id: user.id,
              email: user.email,
              name: user.name,
              role: user.role,
              image: user.image || user.avatar,
              accessToken: token,
              refreshToken,
              accessTokenExpires: Date.now() + (expiresIn ? expiresIn * 1000 : 60 * 60 * 1000),
            };
          }

          return null;
        } catch (error: any) {
          console.error('Auth error:', error);
          const message = error.response?.data?.message || 'Login failed';
          throw new Error(message);
        }
      }
    })
  ],
  session: {
    strategy: 'jwt' as const,
  },
  callbacks: {
    async jwt({ token, user }: { token: JWT; user?: any }): Promise<JWT> {
      if (user) {
        token.accessToken = user.accessToken;
        token.refreshToken = user.refreshToken;
        token.accessTokenExpires = user.accessTokenExpires;
        token.role = user.role;
        token.id = user.id;
        token.name = user.name;
        token.email = user.email;
        token.image = user.image;

        return token;
      }

      // If token has not expired (with a 30s buffer), return it
      if (token.accessToken && token.accessTokenExpires && Date.now() < (token.accessTokenExpires as number) - 30 * 1000) {
        return token;
      }

      // Token expired, refresh it
      return refreshAccessToken(token);
    },
    async session({ session, token }: { session: any; token: JWT }): Promise<any> {
      session.accessToken = token.accessToken;
      session.user = session.user || {};
      session.user.id = token.id;
      session.user.name = token.name;
      session.user.email = token.email;
      session.user.role = token.role;
      session.user.image = token.image;
      session.user.refreshToken = token.refreshToken;
      return session;
    },
  },
  pages: {
    signIn: '/login',
  },
};

const handler = NextAuth(authOptions);

export { handler as GET, handler as POST };