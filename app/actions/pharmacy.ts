'use server';

import { auth } from '@/lib/auth';
import { revalidatePath } from 'next/cache';

import db from '@/lib/db';
import { isAuthenticatedUser } from '@/utils/is-authenticated';
import { Drug, StockUpdateType } from '@prisma/client';

export async function createDrug(
  data: Omit<Drug, 'id' | 'created_at' | 'updatedAt'>,
) {
  try {
    const session = await isAuthenticatedUser();

    if (session.role !== 'PHARMACY' && session.role !== 'ADMIN') {
      throw new Error('Unauthorized');
    }

    const drug = await db.drug.create({
      data,
    });
    revalidatePath('/pharmacy/drugs');
    return { drug, success: true, message: 'Drug added successfully' };
  } catch (error) {
    console.log(error);
    return { success: false, error: true, message: 'Failed to create drug' };
  }
}

export async function updateDrug(id: string, data: Partial<Drug>) {
  try {
    const session = await isAuthenticatedUser();

    if (session.role !== 'PHARMACY' && session.role !== 'ADMIN') {
      throw new Error('Unauthorized');
    }

    const drug = await db.drug.update({
      where: { id },
      data,
    });

    return { drug, success: true, message: 'Drug updated successfully' };
  } catch (error) {
    return { error: 'Failed to update drug' };
  }
}

export async function deleteDrug(id: string) {
  try {
    const session = await isAuthenticatedUser();

    if (session.role !== 'PHARMACY' && session.role !== 'ADMIN') {
      throw new Error('Unauthorized');
    }

    await db.drug.delete({
      where: { id },
    });

    return { success: true, message: 'Drug deleted successfully' };
  } catch (error) {
    return { error: 'Failed to delete drug' };
  }
}

// Stock Management
export async function updateStock(
  drugId: string,
  quantity: number,
  type: 'RESTOCK' | 'ISSUANCE',
  notes?: string,
) {
  try {
    await isAuthenticatedUser();

    const drug = await db.drug.findUnique({
      where: { id: drugId },
    });

    if (!drug) {
      return { error: true, message: 'Drug not found' };
    }

    const previousQuantity = drug.quantity;
    const newQuantity =
      type === 'RESTOCK'
        ? previousQuantity + quantity
        : previousQuantity - quantity;

    if (newQuantity < 0) {
      return { error: true, message: 'Insufficient stock' };
    }
    const { userId } = await auth();

    await db.$transaction([
      db.drug.update({
        where: { id: drugId },
        data: { quantity: newQuantity },
      }),
      db.stockUpdate.create({
        data: {
          drugId,
          previousQuantity,
          newQuantity,
          type,
          userId: userId!,
          notes: notes!,
        },
      }),
    ]);

    //   revalidatePath('/pharmacy/drugs');
    return { success: true, message: 'Stock updated successfully' };
  } catch (error) {
    return { error: 'Failed to update stock' };
  }
}

export type CreateInvoiceData = {
  providerName: string;
  purchaseDate: Date;
  drugs: {
    drugId: string;
    quantity: number;
    pricePerUnit: number;
  }[];
};

export async function createInvoice(data: CreateInvoiceData) {
  try {
    const session = await isAuthenticatedUser();

    if (session.role !== 'PHARMACY' && session.role !== 'ADMIN') {
      throw new Error('Unauthorized');
    }

    const totalCost = data.drugs.reduce(
      (acc, drug) => acc + drug.quantity * drug.pricePerUnit,
      0,
    );

    const invoice = await db.invoice.create({
      data: {
        providerName: data.providerName,
        purchaseDate: data.purchaseDate,
        totalCost,
        status: 'PENDING',
        drugs: {
          create: data.drugs,
        },
      },
      include: {
        drugs: {
          include: {
            drug: true,
          },
        },
      },
    });

    revalidatePath('/pharmacy/invoices');
    return { invoice };
  } catch (error) {
    return { error: 'Failed to create invoice' };
  }
}

export async function updateInvoiceStatus(
  id: string,
  status: 'PENDING' | 'RECEIVED' | 'CANCELLED' | 'PAID',
) {
  try {
    const session = await isAuthenticatedUser();

    if (session.role !== 'PHARMACY' && session.role !== 'ADMIN') {
      throw new Error('Unauthorized');
    }

    const invoice = await db.invoice.findUnique({
      where: { id },
      include: {
        drugs: true,
      },
    });

    if (!invoice) {
      return { message: 'Invoice not found' };
    }

    const { userId } = await auth();

    if (status === 'RECEIVED' && invoice.status !== 'RECEIVED') {
      await db.$transaction(async (tx) => {
        await tx.invoice.update({
          where: { id },
          data: { status },
        });

        for (const item of invoice.drugs) {
          const drug = await tx.drug.findUnique({
            where: { id: item.drugId },
          });

          if (drug) {
            await tx.drug.update({
              where: { id: item.drugId },
              data: {
                quantity: drug.quantity + item.quantity,
              },
            });

            // Create stock update record
            await tx.stockUpdate.create({
              data: {
                drugId: item.drugId,
                previousQuantity: drug.quantity,
                newQuantity: drug.quantity + item.quantity,
                type: 'RESTOCK',
                userId: userId!,
                notes: `Stock updated from Invoice #${invoice.id}`,
              },
            });
          }
        }
      });
    } else {
      // Just update status if not RECEIVED
      await db.invoice.update({
        where: { id },
        data: { status },
      });
    }

    revalidatePath('/pharmacy/invoices');
    return { success: true };
  } catch (error) {
    return { error: 'Failed to update invoice status' };
  }
}

export async function issueDrugs(data: {
  prescriptionId: number;
  patientId: string;
  appointment_id: number;
  drugs: {
    drugId: string;
    quantity: number;
    pricePerUnit: number;
  }[];
}) {
  try {
    const totalCost = data.drugs.reduce(
      (acc, drug) => acc + drug.quantity * drug.pricePerUnit,
      0,
    );

    const { userId, role } = await isAuthenticatedUser();

    if (role !== 'PHARMACY') {
      throw new Error('Unauthorized');
    }

    await db.$transaction(async (tx) => {
      await tx.drugIssuance.create({
        data: {
          prescriptionId: Number(data.prescriptionId),
          patientId: Number(data.patientId),
          pharmacistId: userId!,
          totalCost,
          drugs: {
            create: data.drugs,
          },
        },
      });

      await tx.prescription.update({
        where: { id: Number(data.prescriptionId) },
        data: { status: 'COMPLETED' },
      });

      let payment;

      payment = await tx.payment.findFirst({
        where: { appointment_id: data?.appointment_id },
      });

      if (payment) {
        // await tx.payment.update({
        //   where: { id: payment?.id! },
        //   data: { total_amount: payment?.total_amount + totalCost },
        // });
      } else {
        payment = await tx.payment.create({
          data: {
            patient_id: Number(data.patientId),
            appointment_id: data?.appointment_id,
            total_amount: totalCost,
          },
        });
      }

      await tx.patientBills.create({
        data: {
          payment_id: payment?.id!,
          service_name: 'Drugs',
          quantity: 1,
          unit_cost: totalCost,
          total_cost: totalCost,
        },
      });

      for (const drugItem of data.drugs) {
        const drugId = drugItem.drugId;

        const currentDrug = await tx.drug.findUnique({
          where: { id: drugId },
        });

        if (!currentDrug) {
          console.warn(`Drug ID ${drugId} not found`);
          continue;
        }

        if (
          currentDrug.quantity === undefined ||
          currentDrug.quantity === null
        ) {
          console.error(
            `Invalid quantity for drug ID ${drugId}: ${currentDrug.quantity}`,
          );
          continue;
        }

        const newDrugQuantity = currentDrug.quantity - drugItem.quantity;

        await db.drug.update({
          where: { id: currentDrug.id },
          data: {
            quantity: newDrugQuantity,
          },
        });

        const stockUpdatePayload = {
          drugId: currentDrug.id,
          previousQuantity: currentDrug.quantity,
          newQuantity: newDrugQuantity,
          type: 'ISSUANCE' as StockUpdateType,
          userId: userId!,
          notes: `Issued for prescription #${data.prescriptionId}`,
        };

        await db.stockUpdate.create({ data: { ...stockUpdatePayload } });
      }
    });

    // revalidatePath("/pharmacy/drug-issuance");
    return { success: true };
  } catch (error) {
    console.log(error);
    return { error: 'Failed to issue drugs' };
  }
}

export async function checkDrugStockForAppointment(appointmentId: number) {
  try {
    // 1️⃣ Fetch all prescription records for this appointment
    const prescriptions = await db.prescription.findMany({
      where: { appointment_id: appointmentId },
      include: {
        drugs: {
          include: {
            drug: true,
          },
        },
      },
    });

    if (!prescriptions || prescriptions.length === 0) {
      return {
        ok: false,
        insufficient: [],
        message: 'No prescription found',
      };
    }

    const insufficient: any[] = [];

    // 2️⃣ Loop through ALL prescriptions + ALL drugs inside each prescription
    for (const pres of prescriptions) {
      for (const item of pres.drugs) {
        const requiredQty = item.quantity;
        const availableQty = item.drug.quantity;

        if (availableQty < requiredQty) {
          insufficient.push({
            drugId: item.drug.id,
            drugName: item.drug.name,
            requiredQty,
            availableQty,
          });
        }
      }
    }

    // 3️⃣ Final status
    return {
      ok: insufficient.length === 0,
      insufficient,
      prescriptions,
      message:
        insufficient.length === 0
          ? 'All drugs have enough quantity'
          : 'Some drugs are out of stock',
    };
  } catch (error) {
    console.error('Stock check error:', error);
    return {
      ok: false,
      insufficient: [],
      message: 'Error checking stock',
    };
  }
}

export async function getPrescriptionFromAppointment(appointmentId: number) {
  try {
    // STEP 1 — get appointment to extract patientId
    const appointment = await db.appointment.findUnique({
      where: { id: Number(appointmentId) },
      include: {
        patient: true,
      },
    });

    if (!appointment) {
      return { success: false, error: 'Appointment not found' };
    }

    const patientId = appointment?.patient_id;

    // STEP 2 — get prescription using patientId + appointmentId
    const prescription = await db.prescription.findMany({
      where: {
        patientId: patientId,
        appointment_id: Number(appointmentId),
      },
      include: {
        patient: true,
        doctor: true,
        appointment: true,
        drugs: {
          include: {
            drug: true,
          },
        },
      },
    });

    if (!prescription) {
      return { success: false, error: 'Prescription not found' };
    }

    // STEP 3 — return data
    return {
      success: true,
      data: prescription,
    };
  } catch (error) {
    console.error(error);
    return { success: false, error: 'Failed to fetch prescription' };
  }
}

export async function issueAppointmentDrugs(data: {
  appointment_id: number;
  patientId: number;
  drugs: {
    drugId: string;
    quantity: number;
    pricePerUnit: number;
    prescriptionId: number;
    selected: boolean;
  }[];
}) {
  try {
    const { userId, role } = await isAuthenticatedUser();
    if (role !== 'PHARMACY') throw new Error('Unauthorized');

    // Only selected drugs
    const selectedDrugs = data.drugs.filter((d) => d.selected);

    if (selectedDrugs.length === 0) return { error: 'No drugs selected' };

    // Fetch prescriptions for appointment
    const prescriptions = await db.prescription.findMany({
      where: { appointment_id: data.appointment_id },
      include: {
        drugs: true,
      },
    });

    if (prescriptions.length === 0) return { error: 'No prescriptions found' };

    await db.$transaction(async (tx) => {
      for (const drug of selectedDrugs) {
        // Find which prescription this drug belongs to
        const prescription = prescriptions.find((p) =>
          p.drugs.some((pd) => pd.drugId === drug.drugId),
        );

        if (!prescription) {
          console.warn('Drug not found in any prescription:', drug.drugId);
          continue;
        }

        console.log({ prescription, drug });
        const totalCost = drug.quantity * drug.pricePerUnit;

        let prescriptionId = Number(drug.prescriptionId);

        // 1) Create issuance record for this specific drug
        await tx.drugIssuance.create({
          data: {
            patientId: data.patientId,
            prescriptionId: prescriptionId,
            pharmacistId: userId!,
            totalCost,
            drugs: {
              create: {
                drugId: drug.drugId,
                quantity: drug.quantity,
                pricePerUnit: drug.pricePerUnit,
              },
            },
          },
        });

        // 2) Update prescription status
        await tx.prescription.update({
          where: { id: prescriptionId },
          data: { status: 'COMPLETED' },
        });

        // 3) Update stock
        const existingDrug = await tx.drug.findUnique({
          where: { id: drug.drugId },
        });

        if (existingDrug) {
          const newQty = existingDrug.quantity - drug.quantity;

          await tx.drug.update({
            where: { id: drug.drugId },
            data: { quantity: newQty },
          });

          await tx.stockUpdate.create({
            data: {
              drugId: drug.drugId,
              previousQuantity: existingDrug.quantity,
              newQuantity: newQty,
              type: 'ISSUANCE',
              userId: userId!,
              notes: `Issued from prescription #${prescription.id}`,
            },
          });
        }
      }

      // 4) Payment creation or update
      const totalCostSum = selectedDrugs.reduce(
        (acc, d) => acc + d.quantity * d.pricePerUnit,
        0,
      );

      let payment = await tx.payment.findFirst({
        where: { appointment_id: data.appointment_id },
      });

      if (payment) {
        await tx.payment.update({
          where: { id: payment.id },
          data: {
            total_amount: payment.total_amount + totalCostSum,
          },
        });
      } else {
        payment = await tx.payment.create({
          data: {
            patient_id: data.patientId,
            appointment_id: data.appointment_id,
            total_amount: totalCostSum,
          },
        });
      }

      await tx.patientBills.create({
        data: {
          payment_id: payment.id,
          service_name: 'Drugs',
          quantity: 1,
          unit_cost: totalCostSum,
          total_cost: totalCostSum,
        },
      });
    });

    return { success: true };
  } catch (err) {
    console.error(err);
    return { error: 'Failed to issue drugs' };
  }
}
