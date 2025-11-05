'use server';

import bcrypt from 'bcryptjs';
import jwt from 'jsonwebtoken';
import { cookies } from 'next/headers';

import db from '@/lib/db';
import { LoginSchema } from '@/lib/schema';

export const login = async (data: any) => {
  try {
    // 1️⃣ Validate input
    const values = LoginSchema.safeParse(data);
    if (!values.success) {
      return { success: false, error: true, msg: 'Invalid input fields.' };
    }

    const { email, password } = values.data;

    // 2️⃣ Check user existence
    const user = await db.user.findUnique({ where: { email } });
    if (!user) {
      return { success: false, error: true, msg: 'User not found.' };
    }

    // 3️⃣ Compare password
    const isValid = await bcrypt.compare(password, user.password);
    if (!isValid) {
      return { success: false, error: true, msg: 'Invalid credentials.' };
    }

    // 4️⃣ Generate JWT token
    const token = jwt.sign(
      {
        userId: user.id,
        email: user.email,
        role: user.role,
      },
      process.env.JWT_SECRET!,
      { expiresIn: '7d' },
    );

    // 5️⃣ Set cookie
    const cookieStore = await cookies();
    cookieStore.set('token', token, {
      httpOnly: true,
      secure: process.env.NODE_ENV === 'production',
      path: '/',
      maxAge: 7 * 24 * 60 * 60, // 7 days
    });

    // 6️⃣ Optional: Update last login
    await db.user.update({
      where: { id: user.id },
      data: { lastLogin: new Date() },
    });

    return { success: true, error: false, msg: 'Login successful.' };
  } catch (error: any) {
    console.error('Login Error:', error);
    return {
      success: false,
      error: true,
      msg: error?.message || 'Login failed.',
    };
  }
};
