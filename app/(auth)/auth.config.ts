import type { NextAuthConfig } from 'next-auth';

export const authConfig = {
  secret: process.env.AUTH_SECRET,
  pages: {
    newUser: '/',
    signIn: 'signin'
  },
  providers: [
    // added later in auth.ts since it requires bcrypt which is only compatible with Node.js
    // while this file is also used in non-Node.js environments
  ],
  callbacks: {
    authorized({ auth, request: { nextUrl } }) {
      const isLoggedIn = !!auth?.user;
      const isOnHome =  nextUrl.pathname.startsWith('/')
      const isOnChat = nextUrl.pathname.startsWith('/chat');
      const isOnRegister = nextUrl.pathname.startsWith('/register');
      const isOnSignIn = nextUrl.pathname.startsWith('/signin');
      const isOnShare = nextUrl.pathname.startsWith('/share');

      // Allow access to the manifest file
      if (nextUrl.pathname === '/manifest.webmanifest' || nextUrl.pathname === '/manifest.json') {
        return true;
      }

      if (isLoggedIn && (isOnSignIn || isOnRegister)) {
        return Response.redirect(new URL('/', nextUrl as unknown as URL));
      }

      if (isOnRegister || isOnSignIn || isOnShare) {
        return true; // Always allow access to register and login pages, and share
      }

      if (isOnChat || isOnHome) {
        if (isLoggedIn) return true;
        return false; // Redirect unauthenticated users to login page
      }

      if (isLoggedIn) {
        return Response.redirect(new URL('/', nextUrl as unknown as URL));
      }

      return true;
    },
  },
} satisfies NextAuthConfig;