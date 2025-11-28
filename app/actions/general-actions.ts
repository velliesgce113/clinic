'use server';

import db from '@/lib/db';
import { DeleteType } from '@/types';
import { isAuthenticatedUser } from '@/utils/is-authenticated';
import { getRole } from '@/utils/roles';
import { clerkClient, currentUser } from '@/lib/auth';
import { Role } from '@prisma/client';

export async function deleteDataById(id: string, type: DeleteType) {
  try {
    const session = await isAuthenticatedUser();

    // const allowedRoles = ['ADMIN', 'DOCTOR', 'RECEPTION'];

    // if (!allowedRoles.includes(session.role)) {
    //   throw new Error('Unauthorized');
    // }

    // GLOBAL DELETE ACCESS (except patientBills)
    const allowedRoles = ['ADMIN', 'DOCTOR', 'RECEPTION'];

    // Special rule for patientBills
    if (type === 'patientBills') {
      if (session.role !== 'RECEPTION') {
        throw new Error('Only Reception can delete patient bills');
      }

      // await db.patientBills.delete({ where: { id: Number(id) } });

      // return { success: true, message: 'Patient bill deleted successfully' };

      // 1. Find the bill first
      const bill = await db.patientBills.findUnique({
        where: { id: Number(id) },
      });

      if (!bill) {
        return { success: false, message: 'Bill not found' };
      }

      // 2. Delete the bill
      await db.patientBills.delete({ where: { id: Number(id) } });

      // 3. Reduce the total amount in Payment table
      await db.payment.updateMany({
        where: { id: bill.payment_id },
        data: {
          total_amount: {
            decrement: bill.total_cost, // reduces payment
          },
        },
      });

      return { success: true, message: 'Bill deleted and payment updated' };
    }

    switch (type) {
      case 'doctor':
        await db.user.delete({ where: { id: Number(id) } });
        break;
      case 'staff':
        await db.user.delete({ where: { id: Number(id) } });
        break;
      case 'patient':
        await db.patient.delete({ where: { id: Number(id) } });
        break;
      case 'auditLog':
        await db.auditLog.delete({ where: { id: Number(id) } });
        break;
      case 'bill':
        await db.patientBills.delete({ where: { id: Number(id) } });
        break;
      case 'payment':
        await db.payment.delete({ where: { id: Number(id) } });
        break;
      case 'service':
        await db.services.delete({ where: { id: Number(id) } });
        break;
      case 'vital_signs':
        await db.vitalSigns.delete({ where: { id: Number(id) } });
        break;
      case 'diagnosis':
        const checkPresStatus = await db.prescription.findFirst({
          where: { diagnosisId: Number(id) },
        });
        if (checkPresStatus?.status === 'COMPLETED') {
          return {
            success: false,
            message:
              'Prescriptions of this diagnosis has been served and can not be deleted',
          };
        }
        await db.diagnosis.delete({ where: { id: Number(id) } });
        break;
      case 'drug':
        await db.drug.delete({ where: { id: String(id) } });
        break;
      default:
        break;
    }

    if (type === 'patient' || type === 'staff' || type === 'doctor') {
      await db.user.delete({ where: { id: Number(id) } });
    }

    return { success: true, message: 'Data deleted successfully' };
  } catch (error) {
    console.log(error);
    return { success: false, message: 'Internal Server Error' };
  }
}

export const addReview = async (data: any) => {
  try {
    await isAuthenticatedUser();

    await db.rating.create({
      data: {
        ...data,
      },
    });

    return { success: true, error: false, msg: 'Review added successfully.' };
  } catch (error: any) {
    console.log(error);
    return { success: false, error: true, msg: error?.message };
  }
};

export const markRead = async (userId: string, id?: number) => {
  try {
    await isAuthenticatedUser();

    if (id) {
      await db.notification.update({
        where: { id: Number(id) },
        data: { isRead: true },
      });
    } else {
      await db.notification.updateMany({
        where: { user_id: Number(userId) },
        data: { isRead: true },
      });
    }

    return { success: true, error: false, msg: 'Mark read successfully.' };
  } catch (error: any) {
    console.log(error);
    return { success: false, error: true, msg: error?.message };
  }
};

export const checkAndAddNewUser = async () => {
  try {
    const user = await currentUser();

    if (!user) {
      return { message: 'Unauthorized user' };
    }

    const userExist = await db.user.findUnique({
      where: { id: Number(user?.id) },
    });

    if (userExist) {
      if (
        userExist?.lastLogin.toISOString().slice(0, 10) ===
        new Date().toISOString().slice(0, 10)
      )
        return;

      await db.user.update({
        where: { id: Number(user?.id) },
        data: { lastLogin: new Date() },
      });
    } else {
      const role = await getRole();

      await db.user.create({
        data: {
          id: Number(user?.id!),
          email: user?.emailAddresses[0].emailAddress!,
          name: user?.firstName + ' ' + user?.lastName,
          role: role.toUpperCase() as Role,
          lastLogin: new Date(),
        },
      });
    }
    return { message: 'done' };
  } catch (error: any) {
    console.log(error);
    return { success: false, error: true, msg: error?.message };
  }
};
