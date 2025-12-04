import db from '@/lib/db';
import { isAuthenticatedUser } from '../is-authenticated';

export async function getMedicalCertificates({
  page,
  limit,
  search,
}: {
  page: number | string;
  limit?: number | string;
  search?: string;
}) {
  try {
    const session = await isAuthenticatedUser();
    
    // ADMIN → see ALL
    // DOCTOR → see only their certificates
    let baseFilter: any = {};
    if (session.role === 'DOCTOR') {
      baseFilter.doctor_id = session.userId;
    }

    if (session.role !== 'ADMIN' && session.role !== 'DOCTOR') {
      throw new Error('Unauthorized');
    }

    const PAGE = Number(page) <= 0 ? 1 : Number(page);
    const LIMIT = Number(limit) || 10;
    const SKIP = (PAGE - 1) * LIMIT;

    // 🔍 SEARCH FILTER FIXED
    const searchFilter = search
      ? {
          OR: [
            { sickness: { contains: search, mode: 'insensitive' } },
            {
              patient: {
                OR: [
                  { first_name: { contains: search, mode: 'insensitive' } },
                  { last_name: { contains: search, mode: 'insensitive' } },
                ],
              },
            },
          ],
        }
      : {};

    const finalWhere = {
      AND: [baseFilter, searchFilter],
    };

    const [certificates, totalRecords] = await Promise.all([
      db.medicalCertificate.findMany({
        where: finalWhere,
        include: {
          patient: {
            select: {
              id: true,
              first_name: true,
              last_name: true,
              gender: true,
              date_of_birth: true,
            },
          },
          doctor: {
            select: {
              id: true,
              name: true,
              details: true,
            },
          },
          appointment: {
            select: {
              id: true,
              appointment_date: true,
            },
          },
        },
        skip: SKIP,
        take: LIMIT,
        orderBy: { id: 'desc' },
      }),

      db.medicalCertificate.count({ where: finalWhere }),
    ]);

    return {
      success: true,
      data: certificates,
      totalRecords,
      totalPages: Math.ceil(totalRecords / LIMIT),
      currentPage: PAGE,
      status: 200,
    };
  } catch (error) {
    console.log('Error fetching medical certificates:', error);
    return { success: false, message: 'Internal Server Error', status: 500 };
  }
}

export async function getReferralLetters({
  page,
  limit,
  search,
}: {
  page: number | string;
  limit?: number | string;
  search?: string;
}) {
  try {
    const session = await isAuthenticatedUser();


    // ADMIN → all
    // DOCTOR → referrals issued by them only
    let baseFilter: any = {};
    if (session.role === 'DOCTOR') {
      baseFilter.from_doctor_id = session.userId;
    }

    if (session.role !== 'ADMIN' && session.role !== 'DOCTOR') {
      throw new Error('Unauthorized');
    }

    const PAGE = Number(page) <= 0 ? 1 : Number(page);
    const LIMIT = Number(limit) || 10;
    const SKIP = (PAGE - 1) * LIMIT;

    // 🔍 SEARCH FILTER
    const searchFilter = search
      ? {
          OR: [
            { notes: { contains: search, mode: 'insensitive' } },
            {
              detailed_description: {
                contains: search,
                mode: 'insensitive',
              },
            },
            { to_doctor_name: { contains: search, mode: 'insensitive' } },
            { speciality: { contains: search, mode: 'insensitive' } },
            { hospital_name: { contains: search, mode: 'insensitive' } },
            { hospital_address: { contains: search, mode: 'insensitive' } },
            { hospital_phone: { contains: search, mode: 'insensitive' } },

            // patient search
            {
              patient: {
                OR: [
                  { first_name: { contains: search, mode: 'insensitive' } },
                  { last_name: { contains: search, mode: 'insensitive' } },
                ],
              },
            },
            {
              fromDoctor: {
                OR: [
                  { name: { contains: search, mode: 'insensitive' } },
                ],
              },
            },
          ],
        }
      : {};

    // FINAL COMBINED FILTER
    const finalWhere = {
      AND: [baseFilter, searchFilter],
    };

    const [letters, totalRecords] = await Promise.all([
      db.referralLetter.findMany({
        where: finalWhere,
        include: {
          patient: {
            select: {
              id: true,
              first_name: true,
              last_name: true,
              gender: true,
              date_of_birth: true,
              phone: true,
            },
          },
          fromDoctor: {
            select: {
              id: true, 
              name: true,
              phone:true,
              details:true,
            },
          },
          appointment: {
            select: {
              id: true,
              appointment_date: true,
            },
          },
        },
        skip: SKIP,
        take: LIMIT,
        orderBy: { id: 'desc' },
      }),

      db.referralLetter.count({ where: finalWhere }),
    ]);

    const enrichedLetters = await Promise.all(
      letters.map(async (letter) => {
        const diagnoses = letter.diagnosis_ids.length
          ? await db.diagnosis.findMany({
            where: { id: { in: letter.diagnosis_ids } },
          })
          : [];

        const vitals = letter.vitals_ids.length
          ? await db.vitalSigns.findMany({
            where: { id: { in: letter.vitals_ids } },
          })
          : [];

        return {
          ...letter,
          diagnoses,
          vitals,
        };
      })
    );

    return {
      success: true,
      data: enrichedLetters,
      totalRecords,
      totalPages: Math.ceil(totalRecords / LIMIT),
      currentPage: PAGE,
      status: 200,
    };
  } catch (error) {
    console.log('Error fetching referral letters:', error);
    return { success: false, message: 'Internal Server Error', status: 500 };
  }
}