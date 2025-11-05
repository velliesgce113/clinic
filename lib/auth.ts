'use server';

import { cookies } from 'next/headers';
import { jwtVerify } from 'jose';

const JWT_SECRET = new TextEncoder().encode(process.env.JWT_SECRET!);

interface UserPayload {
  id: string;
  email: string;
  role: string;
  firstName?: string;
}

async function verifyToken(token: string): Promise<UserPayload | null> {
  try {
    const { payload } = await jwtVerify(token, JWT_SECRET);
    return payload as unknown as UserPayload;
  } catch (error) {
    console.error('JWT verification failed:', error);
    return null;
  }
}

export async function getUserFromToken() {
  const cookieStore = await cookies();
  const token = cookieStore.get('token')?.value;
  if (!token) return null;

  return await verifyToken(token);
}

export async function currentUser() {
  const cookieStore = await cookies();
  const token = cookieStore.get('token')?.value;
  if (!token) return null;

  return await verifyToken(token);
}

export async function clerkClient() {
  const cookieStore = await cookies();
  const token = cookieStore.get('token')?.value;
  if (!token) return null;

  return await verifyToken(token);
}

// export async function auth() {
//   const cookieStore = await cookies();
//   const token = cookieStore.get('token')?.value;
//   if (!token) return { user: null };

//   const user = await verifyToken(token);

//   return user;
// }
export async function auth() {
  const cookieStore = await cookies();
  const token = cookieStore.get('token')?.value;

  if (!token) return {};

  const user:any = await verifyToken(token);
  return user; // ✅ returns decoded token directly
}
export async function logout() {
  const cookieStore = await cookies();
  cookieStore.delete('token');
  return { success: true };
}
