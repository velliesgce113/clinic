import db from '@/lib/db';
import { Prisma } from '@prisma/client';
import { daysOfWeek } from '..';
import { processAppointments } from './patient';
import { isAuthenticatedUser } from '../is-authenticated';

export async function getAdminDashboardStatistics() {
  try {
    const session = await isAuthenticatedUser();

    if (session.role !== 'ADMIN') {
      throw new Error('Unauthorized');
    }

    const today = new Date().getDay();

    const todayDay = daysOfWeek[today];

    const [totalPatient, totalDoctors, totalStaffs, appointments] =
      await Promise.all([
        db.patient.count(),
        db.user.count({
          where: {
            role: 'DOCTOR', // or whatever your enum value is
          },
        }),
        db.user.count({
          where: {
            role: {
              notIn: ['DOCTOR', 'ADMIN'],
            },
          },
        }),
        db.appointment.findMany({
          include: {
            patient: {
              select: {
                id: true,
                first_name: true,
                last_name: true,
                img: true,
                gender: true,
                colorCode: true,
              },
            },
            doctor: {
              select: {
                id: true,
                name: true,
                details: true,
                img: true,
                colorCode: true,
              },
            },
          },
          orderBy: { appointment_date: 'desc' },
        }),
      ]);

    const { appointmentCounts, monthlyData, todayCounts } =
      await processAppointments(appointments);


    return {
      totalPatient,
      appointmentCounts,
      totalAppointments: appointments?.length,
      totalDoctors,
      totalStaffs,
      monthlyData,
      todayCounts,
    };
  } catch (error) {
    console.log(error);
    return { success: false, message: 'Internal Server Error', status: 500 };
  }
}

export async function getServices() {
  try {
    await isAuthenticatedUser();

    const data = await db.services.findMany({
      orderBy: { name: 'asc' },
    });

    if (!data) {
      return {
        success: false,
        message: 'Data not found',
        status: 404,
        data: [],
      };
    }

    return {
      success: true,
      data,
    };
  } catch (error) {
    console.log(error);
    return { success: false, message: 'Internal Server Error', status: 500 };
  }
}

export async function getUsers({
  page,
  limit,
  search,
  role,
}: {
  page: number;
  limit?: number;
  search?: string;
  role?: string;
}) {
  try {
    await isAuthenticatedUser();

    const PAGE_NUMBER = Number(page) <= 0 ? 1 : Number(page);
    const LIMIT = Number(limit) || 10;

    const SKIP = (PAGE_NUMBER - 1) * LIMIT;

    const where: any = {
      ...(search && {
        OR: [
          { email: { contains: search, mode: 'insensitive' } },
          { name: { contains: search, mode: 'insensitive' } },
          { id: { contains: search, mode: 'insensitive' } },
        ],
      }),
      ...(role && role !== 'ALL' && { role: role }),
    };

    const [data, totalRecord] = await Promise.all([
      db.user.findMany({
        where: where,
        skip: SKIP,
        take: LIMIT,

        orderBy: { id: 'desc' },
      }),
      db.user.count({
        where: where,
      }),
    ]);

    if (!data) {
      return {
        success: false,
        data: [],
        message: 'Data not found',
        status: 404,
      };
    }
    const totalPages = Math.ceil(totalRecord / LIMIT);

    return { data, totalRecord, totalPages, currentPage: PAGE_NUMBER };
  } catch (error) {
    console.log(error);
    return { success: false, message: 'Internal Server Error', status: 500 };
  }
}
