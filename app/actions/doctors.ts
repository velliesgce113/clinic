'use server';

import db from '@/lib/db';
import { DoctorSchema, WorkingDaysSchema } from '@/lib/schema';
import { generateRandomColor } from '@/utils';
import { checkRole } from '@/utils/roles';
import { auth } from '@/lib/auth';
import { staffCreatedEmail } from '@/lib/mailer';
import { passwordBcrypt, generateStrongPassword } from '@/lib/bcrypt';
import { generateVerificationToken } from '@/lib/jwt';
import { UserStatus } from '@prisma/client';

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
    const password = await generateStrongPassword();
    const hashedPassword = await passwordBcrypt(password);
    let userData = validatedData;
    delete userData.password;

    const user = await db.user.create({
      data: {
        name: userData.name,
        role: 'DOCTOR',
        phone: userData.phone,
        email: userData.email,
        password: hashedPassword,
        status: validatedData.status as UserStatus,
        details: userData,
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
    validatedData.password = password;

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

export const updateDoctor = async (id: number, data: any) => {
  try {
    const { userId } = await auth();
    const isAdmin = await checkRole('ADMIN');

    if (!userId || !isAdmin) {
      throw new Error('Unauthorized user');
    }

    // Validate doctor and workdays
    const values = DoctorSchema.safeParse(data);
    const workdaysValues = WorkingDaysSchema.safeParse(data?.work_schedule);

    if (!values.success || !workdaysValues.success) {
      return { success: false, error: true, msg: 'Provide all fields.' };
    }

    const validatedData = values.data;
    const workDaysValidatedData: any = workdaysValues.data;

    // Check doctor exists
    const existingDoctor = await db.user.findUnique({
      where: { id },
    });

    if (!existingDoctor) {
      return { success: false, error: true, msg: 'Doctor not found.' };
    }

    // Update doctor details
    await db.user.update({
      where: { id },
      data: {
        name: validatedData.name,
        phone: validatedData.phone,
        email: validatedData.email,
        status: validatedData.status as UserStatus,
        details: validatedData,
      },
    });

    // Replace working days
    await db.workingDays.deleteMany({
      where: { doctor_id: id },
    });

    await db.workingDays.createMany({
      data: workDaysValidatedData.map((el: any) => ({
        ...el,
        doctor_id: id,
      })),
    });

    return { success: true, error: false, msg: 'Doctor updated successfully.' };
  } catch (error: any) {
    console.error('❌ Error while updating doctor:', error);

    let message = 'Something went wrong. Please try again later.';

    if (error.code === 'P2025') {
      message = 'Doctor not found in database.';
    } else if (error.code === 'P2002') {
      message = 'Duplicate entry found. Please check the email & phone.';
    } else if (error.message?.includes('Unauthorized')) {
      message = 'You are not authorized to perform this action.';
    }

    return { success: false, error: true, msg: message };
  }
};
