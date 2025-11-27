import db from '@/lib/db';
import { DrugCategory, PrescriptionStatus, Prisma } from '@prisma/client';
import { sub } from 'date-fns';

export async function getDrugs({
  page,
  limit,
  search,
  category,
}: {
  page: number;
  limit?: number;
  search?: string;
  category?: string;
}) {
  try {
    const PAGE_NUMBER = search ? 1 : Number(page) <= 0 ? 1 : Number(page);
    const LIMIT = Number(limit) || 10;

    const SKIP = (PAGE_NUMBER - 1) * LIMIT;

    const where: Prisma.DrugWhereInput = {
      ...(search && {
        OR: [
          { name: { contains: search, mode: 'insensitive' } },
          { manufacturer: { contains: search, mode: 'insensitive' } },
        ],
      }),
      ...(category &&
        category !== 'ALL' && { category: category as DrugCategory }),
    };

    const [drugs, total] = await Promise.all([
      db.drug.findMany({
        where,
        take: LIMIT,
        skip: SKIP,
        orderBy: { name: 'asc' },
      }),
      db.drug.count({ where }),
    ]);

    const totalPages = Math.ceil(total / LIMIT);

    return {
      data: drugs,
      totalRecord: total,
      totalPages,
      currentPage: PAGE_NUMBER,
    };
  } catch (error) {
    return { error: 'Failed to fetch drugs' };
  }
}

export async function getDrug(id: string) {
  try {
    const drug = await db.drug.findUnique({
      where: { id },
    });
    return { drug };
  } catch (error) {
    return { error: 'Failed to fetch drug' };
  }
}

export async function getInvoices({
  page,
  limit,
  search,
}: {
  page: number;
  limit?: number;
  search?: string;
}) {
  try {
    const PAGE_NUMBER = search ? 1 : Number(page) <= 0 ? 1 : Number(page);
    const LIMIT = Number(limit) || 10;

    const SKIP = (PAGE_NUMBER - 1) * LIMIT;

    const [invoices, total] = await Promise.all([
      db.invoice.findMany({
        include: {
          drugs: {
            include: {
              drug: { select: { name: true } },
            },
          },
        },
        orderBy: { purchaseDate: 'desc' },
      }),
      db.invoice.count(),
    ]);

    const totalPages = Math.ceil(total / LIMIT);
    return {
      data: invoices,
      totalRecord: total,
      totalPages,
      currentPage: PAGE_NUMBER,
    };
    return { invoices };
  } catch (error) {
    return { error: 'Failed to fetch invoices' };
  }
}

export async function getPrescriptions({
  page,
  limit,
  search,
  category,
}: {
  page: number;
  limit?: number;
  search?: string;
  category?: string;
}) {
  try {
    const PAGE_NUMBER = search ? 1 : Number(page) <= 0 ? 1 : Number(page);
    const LIMIT = Number(limit) || 10;

    const SKIP = (PAGE_NUMBER - 1) * LIMIT;

    const where: Prisma.PrescriptionWhereInput = {
      ...(search && {
        OR: [
          {
            patient: { first_name: { contains: search, mode: 'insensitive' } },
          },
          { patient: { last_name: { contains: search, mode: 'insensitive' } } },
          { patientId: { contains: search, mode: 'insensitive' } },
        ],
      }),
      ...(category &&
        category !== 'ALL' && { status: category as PrescriptionStatus }),

      drugs: { some: {} },
    };

    const [prescriptions, total] = await Promise.all([
      db.prescription.findMany({
        take: LIMIT,
        skip: SKIP,
        where: where,
        include: {
          patient: {
            select: {
              id: true,
              first_name: true,
              last_name: true,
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
          drugs: {
            include: {
              drug: true,
            },
          },
        },
        orderBy: [ { status: 'asc' },{ createdAt: 'desc' }],
      }),
      db.prescription.count({ where }),
    ]);

    const totalPages = Math.ceil(total / LIMIT);

    return {
      data: prescriptions,
      totalRecord: total,
      totalPages,
      currentPage: PAGE_NUMBER,
    };
  } catch (error) {
    return { error: 'Failed to fetch prescriptions' };
  }
}
export async function getIssuedDrugs({
  page,
  limit,
  search,
  category,
}: {
  page: number;
  limit?: number;
  search?: string;
  category?: string;
}) {
  try {
    const PAGE_NUMBER = search ? 1 : Number(page) <= 0 ? 1 : Number(page);
    const LIMIT = Number(limit) || 10;

    const SKIP = (PAGE_NUMBER - 1) * LIMIT;

    const where: Prisma.DrugIssuanceWhereInput = {
      ...(search && {
        OR: [
          {
            patient: { first_name: { contains: search, mode: 'insensitive' } },
          },
          { patient: { last_name: { contains: search, mode: 'insensitive' } } },
          { patientId: { contains: search, mode: 'insensitive' } },
        ],
      }),

      drugs: { some: {} },
    };

    const [data, total] = await Promise.all([
      db.drugIssuance.findMany({
        take: LIMIT,
        skip: SKIP,
        where: where,
        include: {
          patient: { select: { first_name: true, last_name: true } },
          prescription: { select: { id: true, status: true } },
          drugs: {
            include: {
              drug: { select: { id: true, name: true } },
            },
          },
          pharmacist: {
            select: { name: true, id: true },
          },
        },
        orderBy: {
          issuedAt: 'desc',
        },
      }),
      db.drugIssuance.count({ where }),
    ]);

    const totalPages = Math.ceil(total / LIMIT);

    return {
      data,
      totalRecord: total,
      totalPages,
      currentPage: PAGE_NUMBER,
    };
  } catch (error) {
    return { error: 'Failed to fetch prescriptions' };
  }
}

export async function getAvailableDrugs() {
  try {
    const drugs = await db.drug.findMany({
      where: {
        quantity: {
          gt: 0,
        },
      },
      orderBy: {
        name: 'asc',
      },
    });
    return { drugs };
  } catch (error) {
    return { error: 'Failed to fetch available drugs' };
  }
}

export async function getPatients(search?: string) {
  try {
    const where: Prisma.PatientWhereInput = search
      ? {
          OR: [
            { first_name: { contains: search, mode: 'insensitive' } },
            { email: { contains: search, mode: 'insensitive' } },
          ],
        }
      : {};

    const patients = await db.patient.findMany({
      where,
      orderBy: {
        first_name: 'asc',
        last_name: 'desc',
      },
    });
    return { patients };
  } catch (error) {
    return { error: 'Failed to fetch patients' };
  }
}

export async function getPharmacyDashboardStats(search?: string) {
  try {
    const EXPIRING_SOON_DAYS = 30;

    const expiringSoonDate = sub(new Date(), { days: -EXPIRING_SOON_DAYS });

    const [
      totalDrugs,
      totalLowStockList,
      expiringSoonDrugs,
      totalIssuedDrugs,
      expiringDrugList,
      drugIssuance,
    ] = await db.$transaction([
      db.drug.count(),
       db.drug.findMany({
        select: {
          id: true,
          name: true,
          quantity: true,
          low_stock_threshold: true,
        },
      }),
      db.drug.count({
        where: {
          expiryDate: {
            lte: expiringSoonDate,
          },
        },
      }),
      db.issuedDrug.count(),
      db.drug.findMany({
        where: {
          expiryDate: {
            lte: expiringSoonDate,
          },
        },
        take: 5,
      }),
      db.drugIssuance.findMany({
        take: 10,
        orderBy: { issuedAt: 'desc' },
        include: {
          patient: { select: { first_name: true, last_name: true } },
          prescription: { select: { id: true, status: true } },
          drugs: {
            include: {
              drug: { select: { id: true, name: true } },
            },
          },
          pharmacist: {
            select: { name: true, id: true },
          },
        },
      }),
    ]);

    let totalLowStocks = totalLowStockList.filter(
       (drug: any) => drug.quantity <= drug.low_stock_threshold,
     );

    return {
      totalDrugs,
      totalLowStocks,
      expiringSoonDrugs,
      totalIssuedDrugs,
      expiringDrugList,
      drugIssuance,
    };
  } catch (error) {
    return { error: 'Failed to fetch stats' };
  }
}

export async function getLowStockDrugs({
  page,
  limit,
  search,
  category,
}: {
  page: number;
  limit?: number;
  search?: string;
  category?: string;
}) {
  try {
    const PAGE_NUMBER = search ? 1 : Number(page) <= 0 ? 1 : Number(page);
    const LIMIT = Number(limit) || 10;
    const SKIP = (PAGE_NUMBER - 1) * LIMIT;

    const where: Prisma.DrugWhereInput = {
      ...(search && {
        OR: [
          { name: { contains: search, mode: 'insensitive' } },
          { manufacturer: { contains: search, mode: 'insensitive' } },
        ],
      }),
      ...(category &&
        category !== 'ALL' && { category: category as DrugCategory }),
    };

    // 1️⃣ Fetch all matching drugs (with quantity + threshold)
    const allDrugs = await db.drug.findMany({
      where,
      select: {
        id: true,
        name: true,
        batchNumber: true,
        manufacturer: true,
        expiryDate: true,
        quantity: true,
        low_stock_threshold: true,
        pricePerUnit: true,
        category: true,
        created_at: true,
      },
      orderBy: { name: 'asc' },
    });

    // 2️⃣ Filter low-stock only
    const lowStockDrugs = allDrugs.filter(
      (drug) => drug.quantity <= drug.low_stock_threshold,
    );

    // 3️⃣ Paginate AFTER filtering
    const totalRecord = lowStockDrugs.length;

    const paginated = lowStockDrugs.slice(SKIP, SKIP + LIMIT);

    const totalPages = Math.ceil(totalRecord / LIMIT);

    return {
      data: paginated,
      totalRecord,
      totalPages,
      currentPage: PAGE_NUMBER,
    };
  } catch (error) {
    console.error(error);
    return { error: 'Failed to fetch low stock drugs' };
  }
}


export async function getExpiringDrugs({
  page,
  limit,
  search,
  category,
}: {
  page: number;
  limit?: number;
  search?: string;
  category?: string;
}) {
  try {
    const EXPIRING_SOON_DAYS = 30;

    const expiringSoonDate = sub(new Date(), { days: -EXPIRING_SOON_DAYS });

    const PAGE_NUMBER = search ? 1 : Number(page) <= 0 ? 1 : Number(page);
    const LIMIT = Number(limit) || 10;

    const SKIP = (PAGE_NUMBER - 1) * LIMIT;

    const where: Prisma.DrugWhereInput = {
      ...(search && {
        OR: [
          { name: { contains: search, mode: 'insensitive' } },
          { manufacturer: { contains: search, mode: 'insensitive' } },
        ],
      }),
      ...(category &&
        category !== 'ALL' && { category: category as DrugCategory }),
      expiryDate: {
        lte: expiringSoonDate,
      },
    };

    const [drugs, total] = await Promise.all([
      db.drug.findMany({
        where,
        take: LIMIT,
        skip: SKIP,
        orderBy: { name: 'asc' },
      }),
      db.drug.count({ where }),
    ]);

    const totalPages = Math.ceil(total / LIMIT);

    return {
      data: drugs,
      totalRecord: total,
      totalPages,
      currentPage: PAGE_NUMBER,
    };
  } catch (error) {
    return { error: 'Failed to fetch drugs' };
  }
}

export async function getPrescriptionById(id: string) {
  try {
    if (!id) return { error: true, message: 'Please provide prescription id' };

    const data = await db.prescription.findUnique({
      where: { id: Number(id) },
      include: {
        patient: {
          select: {
            id: true,
            first_name: true,
            last_name: true,
            date_of_birth: true,
          },
        },
        diagnosis: {
          select: {
            id: true,
            medical: {
              select: { id: true, appointment_id: true },
            },
          },
        },
        doctor: {
          select: {
            id: true,
            name: true,
            details: true,
          },
        },
        drugs: {
          include: {
            drug: true,
          },
        },
      },
    });

    return { data };
  } catch (error) {
    return { error: 'Failed to fetch prescriptions' };
  }
}
