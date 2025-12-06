'use server';

import bcrypt from 'bcryptjs';
import jwt from 'jsonwebtoken';
import { cookies } from 'next/headers';
import { jwtVerify } from 'jose';
import db from '@/lib/db';
import { LoginSchema } from '@/lib/schema';
import { UserStatus } from '@prisma/client';
import { auth } from '@/lib/auth';
import { compare } from 'bcryptjs';
import { createAuditLog } from '@/app/actions/audit-logs';
import { passwordBcrypt, generateStrongPassword } from '@/lib/bcrypt';
import { resendPasswordEmail } from '@/lib/mailer';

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

    if (user.status === 'PENDING') {
      return { success: false, error: true, msg: 'Please verify your email.' };
    } 
    if (user.status === 'INACTIVE') {
      return { success: false, error: true, msg: 'Your account inactive. Please contact admin.' };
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
        name: user.name,
        email: user.email,
        role: user.role,
      },
      process.env.JWT_SECRET!,
      { expiresIn: '1d' },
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
    let userData = await db.user.update({
      where: { id: user.id },
      data: { lastLogin: new Date() },
    });

    return {
      success: true,
      error: false,
      msg: 'Login successful.',
      data: {
        role: userData?.role,
      },
    };
  } catch (error: any) {
    console.error('Login Error:', error);
    return {
      success: false,
      error: true,
      msg: error?.message || 'Login failed.',
    };
  }
};

export const verifyEmail = async (token: string) => {
  try {
    // 1️⃣ Validate token
    if (!token) {
      return {
        success: false,
        error: true,
        msg: 'Missing verification token.',
      };
    }

    const secret = new TextEncoder().encode(process.env.JWT_SECRET!);
    const { payload } = await jwtVerify(token, secret);

    const email = payload.email as string;
    if (!email) {
      return { success: false, error: true, msg: 'Invalid token payload.' };
    }

    // 2️⃣ Find user
    const user = await db.user.findUnique({ where: { email } });
    if (!user) {
      return { success: false, error: true, msg: 'User not found.' };
    }

    // 3️⃣ Mark verified
    if (user?.status === UserStatus.PENDING) {
      await db.user.update({
        where: { email },
        data: { status: 'ACTIVE' },
      });
    }

    // ✅ Success
    return { success: true, error: false, msg: 'Email verified successfully.' };
  } catch (error: any) {
    console.error('Verify Email Error:', error);
    let msg = 'Invalid or expired verification link.';
    if (error?.code === 'ERR_JWT_EXPIRED') msg = 'Verification link expired.';
    return { success: false, error: true, msg };
  }
};

export async function getProfile() {
  try {
    const { userId } = await auth();
    if (!userId) return { status: 401, message: 'Unauthorized' };

    const user = await db.user.findUnique({
      where: { id: userId },
      select: {
        id: true,
        name: true,
        email: true,
        role: true,
        phone: true,
        img: true,
        status: true,
        colorCode: true,
        details: true,
        lastLogin: true,
      },
    });

    if (!user) return { status: 404, message: 'User not found' };

    return { status: 200, data: user };
  } catch (error) {
    console.error(error);
    return { status: 500, message: 'Server error' };
  }
}

export async function updateProfile(formData: any) {
  try {
    const { userId } = await auth();
    if (!userId) return { status: 401, message: 'Unauthorized' };

    const user = await db.user.update({
      where: { id: userId },
      data: {
        name: formData.name,
        phone: formData.phone,
      },
    });

    return { status: 200, data: user, message: 'Profile updated successfully' };
  } catch (error) {
    console.error(error);
    return { status: 500, message: 'Failed to update profile' };
  }
}

export async function updatePassword(formData: {
  oldPassword: string;
  newPassword: string;
}) {
  try {
    const { userId } = await auth();
    if (!userId) return { status: 401, message: 'Unauthorized' };

    const user = await db.user.findUnique({
      where: { id: userId },
      select: { password: true },
    });

    if (!user) return { status: 404, message: 'User not found' };

    const isMatch = await compare(formData.oldPassword, user.password || '');
    if (!isMatch) {
      return { status: 400, message: 'Old password is incorrect' };
    }

    const hashedPassword = await passwordBcrypt(formData?.newPassword);

    await db.user.update({
      where: { id: userId },
      data: { password: hashedPassword },
    });

    await createAuditLog({
      userId: userId, //Who is adding log
      recordId: userId, //whom to add log
      action: 'UPDATE',
      model: 'USER',
      details: 'Password updated.',
    });

    return { status: 200, message: 'Password updated successfully' };
  } catch (error) {
    console.error('Error updating password:', error);
    return { status: 500, message: 'Failed to update password' };
  }
}

export async function resendPassword(userId: number) {
  try {
    const { userId: performedBy } = await auth();
    // 1️⃣ Find User
    const user = await db.user.findUnique({
      where: { id: userId },
      select: { id: true, email: true, name: true }
    });

    if (!user) {
      return { status: 404, message: "User not found" };
    }

    // 2️⃣ Create new password
    const password = await generateStrongPassword();
    const hashedPassword = await passwordBcrypt(password);

    // 3️⃣ Update database
    await db.user.update({
      where: { id: userId },
      data: { password: hashedPassword }
    });

    // 4️⃣ Send email
    await resendPasswordEmail({
      name: user.name,
      email: user.email,
      password: password
    });

    // 5️⃣ Add Audit Log
    await createAuditLog({
      userId: performedBy,      // who performed the action (ADMIN)
      recordId: String(user?.id),        // whose password was reset
      action: "UPDATE",
      model: "USER",
      details: `Password resent to ${user.email}`
    });

    return { success: true, message: "New password sent to email" };
  } catch (err) {
    console.error("Resend password error:", err);

    return { success: false, message: "Failed to reset password" };
  }
}