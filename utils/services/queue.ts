import  db  from '@/lib/db';

export async function getAllQueueTokens({
  page,
  search,
  role,
  userId,
  limit,
}: {
  page: number | string;
  search?: string;
  role?: string;
  userId: string | null;
  limit?: number | string;
}) {
  try {
    const PAGE_NUMBER = Number(page) <= 0 ? 1 : Number(page);
    const LIMIT = Number(limit) || 10;
    const SKIP = (PAGE_NUMBER - 1) * LIMIT;

    // 🔹 Today's date range (to fetch only today’s tokens)
    const todayStart = new Date();
    todayStart.setHours(0, 0, 0, 0);
    const todayEnd = new Date();
    todayEnd.setHours(23, 59, 59, 999);

    const whereCondition: any = {
      date: {
        gte: todayStart,
        lte: todayEnd,
      },
      ...(search
        ? {
            OR: [
              {
                patient: {
                  first_name: { contains: search, mode: 'insensitive' },
                },
              },
              {
                patient: {
                  last_name: { contains: search, mode: 'insensitive' },
                },
              },
              { doctor: { name: { contains: search, mode: 'insensitive' } } },
              { status: { contains: search, mode: 'insensitive' } },
            ],
          }
        : {}),
    };

    // 🔹 Role-based filter: if role is doctor, only show doctor’s tokens
    if (role === 'doctor' && userId) {
      whereCondition.doctor_id = userId;
    }

    // 🔹 Get queue tokens and total count in parallel
    const [tokens, totalRecords] = await Promise.all([
      db.queueToken.findMany({
        where: whereCondition,
        include: {
          patient: {
            select: {
              id: true,
              first_name: true,
              last_name: true,
              phone: true,
              email: true,
              gender: true,
              address: true,
            },
          },
          doctor: {
            select: {
              id: true,
              name: true,
              specialization: true,
            },
          },
          appointment: {
            select: {
              id: true,
              type: true,
              appointment_date: true,
              status: true,
            },
          },
        },
        orderBy: { token_number: 'asc' },
        skip: SKIP,
        take: LIMIT,
      }),
      db.queueToken.count({ where: whereCondition }),
    ]);

    const totalPages = Math.ceil(totalRecords / LIMIT);

    return {
      success: true,
      data: tokens,
      totalRecords,
      totalPages,
      currentPage: PAGE_NUMBER,
      status: 200,
    };
  } catch (error) {
    console.error(error);
    return { success: false, message: 'Internal Server Error', status: 500 };
  }
}
