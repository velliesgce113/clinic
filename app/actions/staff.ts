'use server';

import db from '@/lib/db';
import { StaffSchema } from '@/lib/schema';
import { isAuthenticatedUser } from '@/utils/is-authenticated';
import { staffCreatedEmail } from '@/lib/mailer';
import { passwordBcrypt } from '@/lib/bcrypt';
import { generateVerificationToken } from '@/lib/jwt';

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
    const hashedPassword = await passwordBcrypt(
      validatedData?.password || 'Admin@123',
    );
    let user = await db.user.create({
      data: {
        name: validatedData.name,
        role: validatedData.role,
        phone: validatedData.phone,
        email: validatedData.email,
        password: hashedPassword,
        details: validatedData,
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
