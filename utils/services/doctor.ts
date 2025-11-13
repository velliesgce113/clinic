import db from '@/lib/db';
import { daysOfWeek } from '..';
import { isAuthenticatedUser } from '../is-authenticated';
import { processAppointments } from './patient';
import { startOfDay, endOfDay } from 'date-fns';
import { getRole } from '@/utils/roles';

export async function getAllDoctors({
  page,
  limit = 10,
  search,
}: {
  page: string | number;
  limit?: number | string;
  search?: string;
}) {
  try {
    await isAuthenticatedUser();

    const PAGE_NUMBER = Number(page) <= 0 ? 1 : Number(page);
    const LIMIT = Number(limit) || 10;

    const SKIP = (PAGE_NUMBER - 1) * LIMIT;

    const whereCondition: any = {
      role: 'DOCTOR',
      ...(search && {
        OR: [
          { email: { contains: search, mode: 'insensitive' } },
          { name: { contains: search, mode: 'insensitive' } },
        ],
      }),
    };

    const [doctors, totalRecord] = await Promise.all([
      db.user.findMany({
        where: whereCondition,
        select: {
          id: true,
          name: true,
          email: true,
          phone: true,
          role: true,
          img: true,
          colorCode: true,
          status: true,
          lastLogin: true,
          details: true, // contains department, specialization, etc.
          WorkingDays: true,
          created_at: true,
        },
        skip: SKIP,
        take: LIMIT,
        orderBy: { id: 'desc' },
      }),
      db.user.count({ where: { role: 'DOCTOR' } }),
    ]);

    if (!doctors) {
      return { success: false, message: 'Data not found', status: 404 };
    }

    const totalPages = Math.ceil(totalRecord / LIMIT);

    return {
      data: doctors,
      totalRecord,
      totalPages,
      currentPage: PAGE_NUMBER,
    };
  } catch (error) {
    console.log(error);
    return { success: false, message: 'Internal Server Error', status: 500 };
  }
}

export async function getDoctorById(id: string) {
  try {
    await isAuthenticatedUser();

    const [doctor, totalAppointment] = await Promise.all([
      db.user.findUnique({
        where: { id: Number(id) },
        include: {
          WorkingDays: true,
          doctorAppointments: {
            include: {
              patient: {
                select: {
                  id: true,
                  first_name: true,
                  last_name: true,
                  gender: true,
                  img: true,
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
            take: 10,
          },
        },
      }),
      db.appointment.count({ where: { doctor_id: Number(id) } }),
    ]);

    if (!doctor) {
      return { success: false, message: 'Doctor not found', status: 404 };
    }

    return { success: true, error: false, data: doctor, totalAppointment };
  } catch (error) {
    console.log(error);
    return { success: false, message: 'Internal Server Error', status: 500 };
  }
}

export async function getRatingById(id: string) {
  try {
    await isAuthenticatedUser();

    const ratings = await db.rating.findMany({
      where: { staff_id: Number(id) },
      include: {
        patient: {
          select: { last_name: true, first_name: true },
        },
      },
      orderBy: { created_at: 'desc' },
    });

    if (!ratings) {
      return {
        success: false,
        message: 'Ratings not found',
        status: 404,

        totalRatings: 0,
        averageRating: 0,
        ratings: [],
      };
    }
    const totalRatings = ratings?.length;
    const sumRatings = ratings?.reduce((sum, rating) => sum + rating.rating, 0);

    const averageRating = totalRatings > 0 ? sumRatings / totalRatings : 0;
    const formattedAverageRating = (
      Math.round(averageRating * 10) / 10
    ).toFixed(1);

    return {
      totalRatings,
      averageRating: formattedAverageRating,
      ratings,
    };
  } catch (error) {
    console.log(error);
    return { success: false, message: 'Internal Server Error', status: 500 };
  }
}

export async function getDoctorDashboardStatistics() {
  try {
    const { userId } = await isAuthenticatedUser();
    const role = await getRole();
    const isDoctor = role === 'doctor';
    const today = new Date().getDay();

    const todayDay = daysOfWeek[today];
    const start = startOfDay(new Date());
    const end = endOfDay(new Date());

    const [
      totalPatient,
      totalNurses,
      appointments,
      doctors,
      encounterCount,
      upcomingToken,
      // todayAppointments,
      todayAppointmentCount,
      totalEncounterPendingCount,
      ongoingEncounterPendingCount,
    ] = await Promise.all([
      db.patient.count(),
      db.user.count({ where: { role: 'NURSE' } }),
      db.appointment.findMany({
        where: {
          // doctor_id: userId!,
          appointment_date: { gte: start, lte: end },
        },
        include: {
          patient: {
            select: {
              id: true,
              first_name: true,
              last_name: true,
              img: true,
              gender: true,
            },
          },
          // doctor: {
          //   select: {
          //     id: true,
          //     name: true,
          //     details: true,
          //     img: true,
          //   },
          // },
        },
        orderBy: { appointment_date: 'desc' },
      }),
      db.user.findMany({
        where: {
          WorkingDays: { some: { day: todayDay } },
        },
        select: {
          id: true,
          name: true,
          details: true,
          img: true,
          WorkingDays: true,
        },
        take: 5,
      }),
      (async () => {
        const whereCondition: any = {
          created_at: { gte: start, lte: end },
        };

        // Only apply doctor filter if role is doctor
        if (isDoctor) {
          whereCondition.doctor_id = userId;
        }

        const total = await db.queueToken.count({
          where: whereCondition,
        });

        const grouped = await db.queueToken.groupBy({
          by: ['status'],
          where: whereCondition,
          _count: { status: true },
        });

        return {
          total,
          breakdown: grouped.map((item) => ({
            status: item.status,
            count: item._count.status,
          })),
        };
      })(),

      db.queueToken.findFirst({
        where: {
          status: 'WAITING',
          created_at: { gte: start, lte: end },
        },
        orderBy: { token_number: 'asc' },
        include: {
          patient: {
            select: {
              id: true,
              first_name: true,
              last_name: true,
              gender: true,
              img: true,
            },
          },
          appointment: {
            select: {
              id: true,
              type: true,
              appointment_date: true,
              time: true,
            },
          },
        },
      }),
      // db.appointment.findMany({
      //   where: {
      //     doctor_id: userId!,
      //     appointment_date: { gte: start, lte: end },
      //   },
      //   include: {
      //     patient: {
      //       select: {
      //         id: true,
      //         first_name: true,
      //         last_name: true,
      //         img: true,
      //         gender: true,
      //       },
      //     },
      //     doctor: {
      //       select: {
      //         id: true,
      //         name: true,
      //         details: true,
      //         img: true,
      //       },
      //     },
      //   },
      //   orderBy: { appointment_date: 'desc' },
      // }),
      db.appointment.count({
        where: {
          // doctor_id: userId!,
          appointment_date: { gte: start, lte: end },
        },
      }),
      db.queueToken.count({
        where: {
          status: { in: ['WAITING'] },
          created_at: { gte: start, lte: end },
        },
      }),
      db.appointment.count({
        where: {
          status: { in: ['SCHEDULED', 'BILLING'] },
          created_at: { gte: start, lte: end },
        },
      }),
    ]);

    const { appointmentCounts, monthlyData } = await processAppointments(
      appointments,
    );

    const last5Records = appointments?.slice(0, 5);
    // const availableDoctors = doctors.slice(0, 5);

    return {
      appointments,
      totalPatient,
      appointmentCounts,
      last5Records,
      totalAppointments: appointments?.length,
      availableDoctors: doctors,
      totalNurses,
      monthlyData,
      encounterCount,
      upcomingToken,
      // todayAppointments,
      todayAppointmentCount,
      totalEncounterPendingCount,
      ongoingEncounterPendingCount,
    };
  } catch (error) {
    console.log(error);
    return { success: false, message: 'Internal Server Error', status: 500 };
  }
}

export async function getDoctors() {
  try {
    const doctors = await db.user.findMany({
      where: {
        role: 'DOCTOR',
      },
    });

    if (!doctors) {
      return { success: false, message: 'Data not found', status: 404 };
    }

    return { data: doctors };
  } catch (error) {
    console.log(error);
    return { success: false, message: 'Internal Server Error', status: 500 };
  }
}
