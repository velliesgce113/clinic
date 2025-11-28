import db from '@/lib/db';
import { Prisma } from '@prisma/client';
import { isAuthenticatedUser } from '../is-authenticated';

interface AllAppointmentProps {
  page: number | string;
  limit?: number | string;
  search: string;
  id?: string;
  role?: string;
  appointment_date: string;
}

// export const buildQueryOld = (
//   id?: string,
//   search?: string,
//   role?: string,
//   appointment_date?: string,
// ) => {
//   const STATUS_ENUMS = [
//     'PENDING',
//     'ARRIVED',
//     'SCHEDULED',
//     'CANCELLED',
//     'COMPLETED',
//     'BILLING',
//   ];

//   // detect if search matches a valid status
//   const searchUpper = search?.toUpperCase();
//   const isStatusSearch = searchUpper
//     ? STATUS_ENUMS.includes(searchUpper)
//     : false;

//   const searchConditions: Prisma.AppointmentWhereInput = search
//     ? {
//         OR: [
//           {
//             patient: {
//               first_name: { contains: search, mode: 'insensitive' },
//             },
//           },
//           {
//             patient: {
//               last_name: { contains: search, mode: 'insensitive' },
//             },
//           },
//           {
//             doctor: {
//               name: { contains: search, mode: 'insensitive' },
//             },
//           },
//           ...(isStatusSearch
//             ? [
//                 {
//                   status: searchUpper as any, // direct match if enum
//                 },
//               ]
//             : []),
//         ],
//       }
//     : {};

//   // ID filtering conditions if ID exists
//   const idConditions: Prisma.AppointmentWhereInput = id
//     ? {
//         OR: [
//           // { patient_id: Number(id) },
//           { doctor_id: Number(id) },
//         ],
//       }
//     : {};

//   // Role-based filtering
//   const roleConditions: Prisma.AppointmentWhereInput =
//     role === 'doctor'
//       ? {
//           status: {
//             in: ['SCHEDULED'], // or ["SCHEDULED", "ARRIVED"] if you want both
//           },
//         }
//       : {};

//   // Combine all filters
//   const combinedQuery: Prisma.AppointmentWhereInput =
//     id || search || role
//       ? {
//           AND: [
//             ...(Object.keys(searchConditions).length > 0
//               ? [searchConditions]
//               : []),
//             ...(Object.keys(idConditions).length > 0 ? [idConditions] : []),
//             ...(Object.keys(roleConditions).length > 0 ? [roleConditions] : []),
//           ],
//         }
//       : {};

//   return combinedQuery;
// };

export const buildQuery = (
  id?: string,
  search?: string,
  role?: string,
  appointment_date?: string,
) => {
  const STATUS_ENUMS = [
    'PENDING',
    'ARRIVED',
    'SCHEDULED',
    'CANCELLED',
    'COMPLETED',
    'BILLING',
  ];

  const searchUpper = search?.toUpperCase();
  const isStatusSearch = searchUpper && STATUS_ENUMS.includes(searchUpper);

  // -----------------------------
  // 📌 1. Appointment Date Filter (TOP PRIORITY)
  // -----------------------------
  const dateCondition: Prisma.AppointmentWhereInput = appointment_date
    ? {
        appointment_date: new Date(appointment_date),
      }
    : {};

  // -----------------------------
  // 📌 2. Search Conditions
  // -----------------------------
  const searchConditions: Prisma.AppointmentWhereInput = search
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
          {
            doctor: {
              name: { contains: search, mode: 'insensitive' },
            },
          },
          ...(isStatusSearch ? [{ status: searchUpper as any }] : []),
        ],
      }
    : {};

  // -----------------------------
  // 📌 3. ID Filter
  // -----------------------------
  const idConditions: Prisma.AppointmentWhereInput = id
    ? {
        OR: [{ doctor_id: Number(id) }],
      }
    : {};

  // -----------------------------
  // 📌 4. Role Filter
  // -----------------------------
  const roleConditions: Prisma.AppointmentWhereInput =
    role === 'doctor'
      ? {
          status: {
            in: ['SCHEDULED'],
          },
        }
      : {};

  // -----------------------------
  // 📌 5. COMBINE ALL CONDITIONS
  // -----------------------------
  const combinedQuery: Prisma.AppointmentWhereInput = {
    AND: [
      ...(appointment_date ? [dateCondition] : []),
      ...(Object.keys(searchConditions).length ? [searchConditions] : []),
      ...(Object.keys(idConditions).length ? [idConditions] : []),
      ...(Object.keys(roleConditions).length ? [roleConditions] : []),
    ],
  };

  return combinedQuery;
};

export async function getPatientAppointmentsById(patientId: string) {
  try {
    await isAuthenticatedUser();

    if (!patientId) {
      return {
        success: false,
        message: 'Appointment id does not exist.',
        status: 404,
      };
    }
    const data = await db.appointment.findMany({
      where: { patient_id: Number(patientId) },
      include: {
        doctor: {
          select: {
            id: true,
            name: true,
            details: true,
            img: true,
          },
        },
        // patient: {
        //   select: {
        //     id: true,
        //     first_name: true,
        //     phone: true,
        //     last_name: true,
        //     gender: true,
        //     img: true,
        //     date_of_birth: true,
        //     address: true,
        //   },
        // },
      },
    });

    if (!data) {
      return {
        success: false,
        message: 'Appointment information not found',
        status: 404,
      };
    }

    return { success: true, data, status: 200 };
  } catch (error) {
    console.log(error);
    return { success: false, message: 'Internal Server Error', status: 500 };
  }
}

export async function getAppointmentById(id: number) {
  try {
    await isAuthenticatedUser();

    if (!id) {
      return {
        success: false,
        message: 'Appointment id does not exist.',
        status: 404,
      };
    }
    const data = await db.appointment.findUnique({
      where: { id },
      include: {
        doctor: {
          select: {
            id: true,
            name: true,
            details: true,
            img: true,
          },
        },
        patient: {
          select: {
            id: true,
            first_name: true,
            phone: true,
            last_name: true,
            gender: true,
            img: true,
            date_of_birth: true,
            address: true,
          },
        },
      },
    });
    if (!data) {
      return {
        success: false,
        message: 'Appointment information not found',
        status: 404,
      };
    }
    return { success: true, data, status: 200 };
  } catch (error) {
    console.log(error);
    return { success: false, message: 'Internal Server Error', status: 500 };
  }
}

export async function getAppointmentWithMedicalRecordById(id: number) {
  try {
    await isAuthenticatedUser();

    if (!id) {
      return {
        success: false,
        message: 'Appointment id does not exist.',
        status: 404,
      };
    }
    const data = await db.appointment.findUnique({
      where: { id },
      include: {
        patient: {
          include: {
            patientPhysician: { select: { name: true, details: true } },
          },
        },
        doctor: true,
        medical: {
          include: {
            diagnosis: true,
            lab_test: true,
            vital_signs: true,
          },
        },
        bills: true,
      },
    });

    if (!data) {
      return {
        success: false,
        message: 'Appointment information not found',
        status: 404,
      };
    }
    return { success: true, data, status: 200 };
  } catch (error) {
    console.log(error);
    return { success: false, message: 'Internal Server Error', status: 500 };
  }
}

export async function getPatientAppointments({
  page,
  limit,
  search,
  id,
  role,
  appointment_date,
}: AllAppointmentProps) {
  try {
    await isAuthenticatedUser();

    const PAGE_NUMBER = Number(page) <= 0 ? 1 : Number(page);
    const LIMIT = Number(limit) || 10;

    const SKIP = (PAGE_NUMBER - 1) * LIMIT;

    const [data, totalRecord] = await Promise.all([
      db.appointment.findMany({
        where: buildQuery(id, search, role, appointment_date),
        skip: SKIP,
        take: LIMIT,
        select: {
          id: true,
          patient_id: true,
          doctor_id: true,
          type: true,
          appointment_date: true,
          time: true,
          status: true,

          patient: {
            select: {
              id: true,
              email: true,
              first_name: true,
              last_name: true,
              phone: true,
              gender: true,
              img: true,
              colorCode: true,
            },
          },
          doctor: {
            select: {
              id: true,
              name: true,
              img: true,
              details: true,
              colorCode: true,
            },
          },
        },
        orderBy: { id: 'desc' },
      }),
      db.appointment.count({
        where: buildQuery(id, search, role, appointment_date),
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

export async function getPrescriptionAppointments22({
  page = 1,
  limit = 10,
  search = '',
  appointment_date = '',
}: {
  page: number;
  limit: number;
  search?: string;
  appointment_date?: string;
}) {
  try {
    const skip = (Number(page) - 1) * limit;

    // SEARCH FILTER
    const searchFilter = search
      ? {
          OR: [
            { doctor: { name: { contains: search, mode: 'insensitive' } } },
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
            { reason: { contains: search, mode: 'insensitive' } },
          ],
        }
      : {};

    // MAIN QUERY
    const [appointments, totalRecord] = await Promise.all([
      db.appointment.findMany({
        where: {
          ...searchFilter,
          status: {
            in: ['BILLING', 'COMPLETED'],
          },
        },
        orderBy: [
          {
            // BILLING = 0, COMPLETED = 1 → BILLING first
            status: 'asc',
          },
          { appointment_date: 'desc' },
        ],
        skip,
        take: limit,
        include: {
          doctor: true,
          patient: true,
        },
      }),

      db.appointment.count({
        where: {
          ...searchFilter,
          status: {
            in: ['BILLING', 'COMPLETED'],
          },
        },
      }),
    ]);

    const totalPages = Math.ceil(totalRecord / limit);

    return {
      data: appointments,
      totalRecord,
      totalPages,
      currentPage: page,
    };
  } catch (error) {
    console.error('Error fetching patient appointments:', error);
    throw error;
  }
}

export async function getPrescriptionAppointments2({
  page = 1,
  limit = 10,
  search = '',
  appointment_date = '',
}: {
  page: number;
  limit: number;
  search?: string;
  appointment_date?: string;
}) {
  try {
    const skip = (Number(page) - 1) * limit;

    // SEARCH FILTER
    const searchFilter = search
      ? {
          OR: [
            { doctor: { name: { contains: search, mode: 'insensitive' } } },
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
            { reason: { contains: search, mode: 'insensitive' } },
          ],
        }
      : {};

    // DATE FILTER
    const dateFilter =
      appointment_date && appointment_date !== ''
        ? {
            appointment_date: {
              gte: new Date(`${appointment_date}T00:00:00`),
              lte: new Date(`${appointment_date}T23:59:59`),
            },
          }
        : {};

    // WHERE CLAUSE (status + search + date)
    const where = {
      AND: [
        { status: { in: ['BILLING', 'COMPLETED'] } },
        searchFilter,
        dateFilter,
      ],
    };

    // MAIN QUERY USING PROMISE.ALL
    const [appointments, totalRecord] = await Promise.all([
      db.appointment.findMany({
        where,
        orderBy: [
          { status: 'asc' }, // BILLING first
          { appointment_date: 'desc' },
        ],
        skip,
        take: limit,
        include: {
          doctor: true,
          patient: true,
        },
      }),

      db.appointment.count({ where }),
    ]);

    const totalPages = Math.ceil(totalRecord / limit);

    return {
      data: appointments,
      totalRecord,
      totalPages,
      currentPage: page,
    };
  } catch (error) {
    console.error('Error fetching patient appointments:', error);
    throw error;
  }
}

export async function getPrescriptionAppointments({
  page = 1,
  limit = 10,
  search = '',
  appointment_date = '',
}: {
  page: number;
  limit: number;
  search?: string;
  appointment_date?: string;
}) {
  try {
    const skip = (Number(page) - 1) * limit;

    // 🔍 SEARCH FILTER
    const searchFilter =
      search.trim() !== ''
        ? {
            OR: [
              { doctor: { name: { contains: search, mode: 'insensitive' } } },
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
              { reason: { contains: search, mode: 'insensitive' } },
            ],
          }
        : {};

    // 📅 DATE FILTER
    const dateFilter =
      appointment_date && appointment_date !== ''
        ? {
            appointment_date: {
              gte: new Date(`${appointment_date}T00:00:00`),
              lte: new Date(`${appointment_date}T23:59:59`),
            },
          }
        : {};

    // ✅ FINAL WHERE CONDITION (using AND always)
    const where: any = {
      AND: [
        { status: { in: ['BILLING', 'COMPLETED', 'SCHEDULED'] } },
        searchFilter,
        dateFilter,
      ],
    };

    // 🚀 RUN QUERIES IN PARALLEL
    const [appointments, totalRecord] = await Promise.all([
      db.appointment.findMany({
        where,
        orderBy: [
          { status: 'asc' }, // BILLING → COMPLETED
          { appointment_date: 'desc' },
        ],
        skip,
        take: limit,
        include: {
          doctor: true,
          patient: true,
        },
      }),

      db.appointment.count({ where }),
    ]);

    const totalPages = Math.ceil(totalRecord / limit);

    return {
      data: appointments,
      totalRecord,
      totalPages,
      currentPage: page,
    };
  } catch (error) {
    console.error('Error fetching patient appointments:', error);
    throw error;
  }
}
