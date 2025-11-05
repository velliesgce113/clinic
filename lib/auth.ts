import { cookies } from 'next/headers';
import jwt from 'jsonwebtoken';

const JWT_SECRET = process.env.JWT_SECRET!;

export async function getUserFromToken() {
  const cookieStore = await cookies(); // ✅ await is required
  const token = cookieStore.get('token')?.value;
  if (!token) return null;

  try {
    const user = jwt.verify(token, JWT_SECRET);
    return user; // { id, email, role, etc. }
  } catch {
    return null;
  }
}

export async function currentUser() {
    const cookieStore = await cookies(); // ✅ await is required
    const token = cookieStore.get('token')?.value;
  if (!token) return null;

  try {
    const decoded = jwt.verify(token, process.env.JWT_SECRET!);
    return decoded as { id: string; email: string; role: string; firstName:string; };
  } catch (error) {
    return null;
  }
}

export async function clerkClient() {
  const cookieStore = await cookies(); // ✅ await is required
  const token = cookieStore.get('token')?.value;
  if (!token) return null;

  try {
    const decoded = jwt.verify(token, process.env.JWT_SECRET!);
    return decoded as {
      id: string;
      email: string;
      role: string;
      firstName: string;
    };
  } catch (error) {
    return null;
  }
}

export async function auth() {
  const cookieStore = await cookies(); // ✅ await is required
  const token = cookieStore.get('token')?.value;

  if (!token) return { user: null };

  try {
    const decoded = jwt.verify(token, process.env.JWT_SECRET!);
    return { user: decoded as { userId: string; email: string; role: string } };
  } catch (err) {
    return { user: null };
  }
}