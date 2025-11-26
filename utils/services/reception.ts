import db from '@/lib/db';
import { daysOfWeek } from '..';
import { isAuthenticatedUser } from '../is-authenticated';
import { buildQuery } from './appointment';
import { processAppointments } from './patient';
import { startOfDay, endOfDay } from 'date-fns';
// import { getRole } from '@/utils/roles';

export async function getReceptionDashboardStatistics(search?: string) {
  try {
    await isAuthenticatedUser();

    const today = new Date().getDay();
    const todayDay = daysOfWeek[today];
    const start = startOfDay(new Date());
    const end = endOfDay(new Date());

    const [
      totalDoctors,
      encounterCount,
      upcomingToken,
      appointments,
      todayAppointmentCount,
    ] = await Promise.all([
      // Doctors available today
      db.user.count({
        where: {
          WorkingDays: { some: { day: todayDay } },
        },
      }),

      // Encounter Count (same as before)
      (async () => {
        const whereCondition: any = {
          created_at: { gte: start, lte: end },
        };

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

      // Upcoming token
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
        },
        orderBy: { appointment_date: 'desc' },
      }),
      db.appointment.count({
        where: {
          appointment_date: { gte: start, lte: end },
        },
      }),
    ]);
    const { appointmentCounts } = await processAppointments(appointments);
    return {
      totalDoctors,
      encounterCount,
      upcomingToken,
      appointmentCounts,
      todayAppointmentCount,
    };
  } catch (error) {
    console.log(error);
    return { success: false, message: 'Internal Server Error', status: 500 };
  }
}
