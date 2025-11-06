'use server';

import db from '@/lib/db';
import { DoctorSchema, WorkingDaysSchema } from '@/lib/schema';
import { generateRandomColor, USER_ROLES } from '@/utils';
import { checkRole } from '@/utils/roles';
import { auth } from '@/lib/auth';
import { staffCreatedEmail } from '@/lib/mailer';
import { passwordBcrypt } from '@/lib/bcrypt';
import { generateVerificationToken } from '@/lib/jwt';

export const createDoctor = async (data: any) => {
  try {
    const { userId } = await auth();
    const isAdmin = await checkRole('ADMIN');

    if (!userId && !isAdmin) {
      throw new Error('Unauthorized user');
    }

    const values: any = DoctorSchema.safeParse(data);

    const workdaysValues = WorkingDaysSchema.safeParse(data?.work_schedule);

    if (!values.success || !workdaysValues.success) {
      return { success: false, error: true, msg: 'Provide all fields.' };
    }

    const validatedData = values?.data;
    const password = validatedData?.password;
    const hashedPassword = await passwordBcrypt(password || 'Admin@123');

    const user = await db.user.create({
      data: {
        name: validatedData.name,
        role: 'DOCTOR',
        phone: validatedData.phone,
        email: validatedData.email,
        password: hashedPassword,
        details: validatedData,
        colorCode: generateRandomColor(),
      },
    });

    const workDaysValidatedData = workdaysValues.data!;

    await Promise.all(
      workDaysValidatedData.map((el) =>
        db.workingDays.create({
          data: { ...el, doctor_id: user.id },
        }),
      ),
    );

    await db.notification.create({
      data: {
        title: 'Welcome on board',
        message: `You are welcome to the Healthcare Management System Dr ${validatedData.name}.`,
        user_id: user.id,
      },
    });
    const token = await generateVerificationToken(validatedData?.email);
    validatedData.token = token;
    
    // Send welcome email
    await staffCreatedEmail(validatedData);
    return { success: true, error: false, msg: 'Doctor added successfully.' };
  } catch (error: any) {
    console.error('❌ Error while fetching doctor data:', error);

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
