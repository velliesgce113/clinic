'use server';

import db from '@/lib/db';
import { StaffSchema } from '@/lib/schema';
import { isAuthenticatedUser } from '@/utils/is-authenticated';
import { staffCreatedEmail } from '@/lib/mailer';
import { passwordBcrypt, generateStrongPassword } from '@/lib/bcrypt';
import { generateVerificationToken } from '@/lib/jwt';
import { UserStatus } from '@prisma/client';
import { checkRole } from '@/utils/roles';
import { auth } from '@/lib/auth';
import { generateRandomColor } from '@/utils';

export const createStaff = async (data: any) => {
  try {
    const { userId, role } = await isAuthenticatedUser();

    if (role !== 'ADMIN' && !userId) {
      throw new Error('Unauthorized');
    }
    const values: any = StaffSchema.safeParse(data);
    if (!values.success) {
      return { success: false, error: true, msg: 'Provide all fields.' };
    }
    const validatedData = values?.data;
    const password = await generateStrongPassword();
    const hashedPassword = await passwordBcrypt(password);

    let userData = validatedData;
    delete userData.password;
    let user = await db.user.create({
      data: {
        name: userData.name,
        role: userData.role,
        phone: userData.phone,
        email: userData.email,
        password: hashedPassword,
        status: validatedData.status as UserStatus, // ensure enum
        details: userData,
        colorCode: generateRandomColor(),
      },
    });

    await db.notification.create({
      data: {
        title: 'Welcome on board',
        message: `You are welcome to the Healthcare Management System ${validatedData.name}.`,
        user_id: user.id,
      },
    });
    const token = await generateVerificationToken(validatedData?.email);
    validatedData.token = token;
    validatedData.password = password;

    // 2️⃣ Send welcome email
    await staffCreatedEmail(validatedData);

    return { success: true, error: false, msg: 'Staff added successfully.' };
  } catch (error: any) {
    console.error('❌ Error while fetching staff data:', error);

    let message = 'Something went wrong. Please try again later.';

    if (error.code === 'P2021') {
      message = 'Database table not found. Please contact support.';
    } else if (error.code === 'P2002') {
      message = 'Duplicate entry found. Please check the email & phone.';
    } else if (error.message?.includes('Unauthorized')) {
      message = 'You are not authorized to perform this action.';
    }

    return { success: false, error: true, msg: message };
  }
};

export const updateStaff = async (id: number, data: any) => {
  try {
    const { userId } = await auth();
    const isAdmin = await checkRole('ADMIN');

    if (!userId || !isAdmin) {
      throw new Error('Unauthorized user');
    }

    // ✅ Validate staff input
    const values = StaffSchema.safeParse(data);
    if (!values.success) {
      return {
        success: false,
        error: true,
        msg: 'Provide all required fields.',
      };
    }

    const validatedData = values.data;

    // ✅ Check staff existence
    const existingStaff = await db.user.findUnique({
      where: { id },
    });

    if (!existingStaff) {
      return { success: false, error: true, msg: 'Staff not found.' };
    }

    // ✅ Update staff details
    await db.user.update({
      where: { id },
      data: {
        name: validatedData.name,
        phone: validatedData.phone,
        email: validatedData.email,
        role: validatedData.role, // e.g., NURSE, CASHIER, LAB_TECHNICIAN
        status: validatedData.status as UserStatus, // ensure enum
        details: validatedData,
      },
    });

    return { success: true, error: false, msg: 'Staff updated successfully.' };
  } catch (error: any) {
    console.error('❌ Error while updating staff:', error);

    let message = 'Something went wrong. Please try again later.';

    if (error.code === 'P2025') {
      message = 'Staff not found in database.';
    } else if (error.code === 'P2002') {
      message = 'Duplicate entry found. Please check the email & phone.';
    } else if (error.message?.includes('Unauthorized')) {
      message = 'You are not authorized to perform this action.';
    }

    return { success: false, error: true, msg: message };
  }
};
