'use client';

import { useEffect, useState } from 'react';
import { jwtVerify, JWTPayload } from 'jose';

interface UserPayload extends JWTPayload {
  userId: number;
  email: string;
  role: string;
}

export function useUser() {
  const [user, setUser] = useState<UserPayload | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    async function decodeToken() {
      try {
        const token = document.cookie
          .split('; ')
          .find((row) => row.startsWith('token='))
          ?.split('=')[1];

        if (!token) {
          setLoading(false);
          return;
        }

        const secret = new TextEncoder().encode(
          process.env.NEXT_PUBLIC_JWT_SECRET!,
        );

        const { payload } = await jwtVerify(token, secret);
        setUser(payload as UserPayload);
      } catch (err) {
        console.error('Invalid or expired token:', err);
        setUser(null);
      } finally {
        setLoading(false);
      }
    }

    decodeToken();
  }, []);

  return { user, loading };
}
