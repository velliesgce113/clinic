'use server';

import { revalidatePath } from 'next/cache';

import db from '@/lib/db';
import {
  DiagnosisSchema,
  LabRequestSchema,
  LabResultSchema,
  PatientBillSchema,
  PaymentSchema,
} from '@/lib/schema';
import { isAuthenticatedUser } from '@/utils/is-authenticated';
import { checkRole } from '@/utils/roles';

export async function addNewDiagnosis(data: any) {
  try {
    const session = await isAuthenticatedUser();

    if (session.role !== 'DOCTOR') {
      throw new Error('Unauthorized user');
    }

    const isValidData = DiagnosisSchema.safeParse(data);

    const validatedData = isValidData.data;
    let medicalRecords = null;

    if (!validatedData?.medical_id) {
      medicalRecords = await db.medicalRecords.create({
        data: {
          patient_id: Number(validatedData?.patient_id!),
          doctor_id: data?.doctor_id!,
          appointment_id: data?.appointment_id,
        },
      });
    }

    const med_id = validatedData?.medical_id || medicalRecords?.id;

    const res = await db.diagnosis.create({
      data: {
        ...validatedData!,
        medical_id: Number(med_id!),
      },
    });

    return {
      success: true,
      error: false,
      msg: `Diagnosis added successfully`,
    };
  } catch (error) {
    console.log(error);
    return { success: false, msg: 'Internal Server Error' };
  }
}

export async function addNewBill(data: any) {
  try {
    await isAuthenticatedUser();

    const {
      success,
      data: validatedData,
      error: validationError,
    } = PatientBillSchema.safeParse(data);

    if (!success) {
      throw new Error(`Validation failed: ${validationError}`);
    }

    const appointmentId = Number(data?.appointment_id);
    const paymentId = data?.payment_id;
    let billInfo = null;

    const appointment = await db.appointment.findUnique({
      where: { id: appointmentId },
    });
    let paymentInfo = await db.payment.findFirst({
      where: { appointment_id: appointmentId },
    });

    if (!paymentInfo) {
      paymentInfo = await db.payment.create({
        data: {
          appointment_id: appointmentId,
          patient_id: appointment?.patient_id!,
          bill_date: new Date(),
          payment_date: new Date(),
          discount: 0.0,
          amount_paid: 0.0,
          total_amount: 0.0,
        },
      });
    }

    await db.$transaction(async (tx) => {
      const { service_name, service_date, quantity, unit_cost, total_cost } =
        validatedData;

      await tx.patientBills.create({
        data: {
          payment_id: paymentInfo.id,
          service_name,
          service_date: new Date(service_date),
          quantity: Number(quantity),
          unit_cost: Number(unit_cost),
          total_cost: Number(total_cost),
          drug_id: null
        },
      });

      await tx.payment.update({
        where: { id: paymentInfo.id },
        data: {
          total_amount: paymentInfo.total_amount! + Number(total_cost),
        },
      });
    });

    return {
      success: true,
      error: false,
      msg: `Bill added successfully`,
    };
  } catch (error: any) {
    console.error(`Error in addNewBill: ${error.message || error}`);
    return { success: false, msg: 'Internal Server Error' };
  }
}

export async function editBill(bill_id: number, data: any) {
  try {
    await isAuthenticatedUser();

    const {
      success,
      data: validatedData,
      error: validationError,
    } = PatientBillSchema.safeParse(data);

    if (!success) {
      throw new Error(`Validation failed: ${validationError}`);
    }

    const billId = Number(bill_id);
    if (!billId) throw new Error("Bill ID is required");

    // Get existing bill
    const existingBill = await db.patientBills.findUnique({
      where: { id: billId },
    });

    if (!existingBill) {
      throw new Error("Bill not found");
    }

    // Get payment info
    const paymentInfo = await db.payment.findUnique({
      where: { id: existingBill.payment_id },
    });

    if (!paymentInfo) throw new Error("Payment record not found");

    // Calculate new and old cost
    const oldCost = existingBill.total_cost;
    const newCost = Number(validatedData.total_cost);

    await db.$transaction(async (tx) => {
      const {
        service_name,
        service_date,
        quantity,
        unit_cost,
        total_cost,
      } = validatedData;

      // Update bill item
      await tx.patientBills.update({
        where: { id: billId },
        data: {
          service_name,
          service_date: new Date(service_date),
          quantity: Number(quantity),
          unit_cost: Number(unit_cost),
          total_cost: Number(total_cost),
        },
      });

      // Update payment total amount
      await tx.payment.update({
        where: { id: paymentInfo.id },
        data: {
          total_amount: paymentInfo.total_amount - oldCost + newCost,
        },
      });
    });

    return {
      success: true,
      error: false,
      msg: `Bill updated successfully`,
    };
  } catch (error: any) {
    console.error(`Error in editBill: ${error.message || error}`);
    return { success: false, msg: 'Internal Server Error' };
  }
}


export async function generateBill(data: any, appointment_id: any, stock: any) {
  try {
    const { userId, role } = await isAuthenticatedUser();
    const isValidData = PaymentSchema.safeParse(data);

    const validatedData = isValidData.data;
    const appointment = await db.appointment.findUnique({
      where: { id: Number(appointment_id) },
      select: { id: true, status: true },
    });

    if (!appointment) {
      // throw new Error('Appointment not found');
      return {
        success: false,
        error: true,
        msg: 'Appointment not found',
      };
    }

    // ✅ 2. Ensure appointment is ready for billing
    if (appointment.status !== 'BILLING') {
      return {
        success: false,
        error: true,
        msg: 'Doctor not yet complected appointment',
      };
    }

    const discountAmount =
      (Number(validatedData?.discount) / 100) *
      Number(validatedData?.total_amount);

    const res = await db.payment.update({
      data: {
        bill_date: new Date(validatedData?.bill_date),
        discount: discountAmount,
        total_amount: Number(validatedData?.total_amount)!,
      },
      where: { id: Number(validatedData?.id) },
    });

    // Update stock
    for (let index = 0; index < stock.length; index++) {
      const existingDrug = await db.drug.findUnique({
        where: { id: stock[index].drug_id },
      });

      if (existingDrug) {
        const newQty = existingDrug.quantity - Number(stock[index].quantity);

        await db.drug.update({
          where: { id: stock[index].drug_id },
          data: { quantity: newQty },
        });

        await db.stockUpdate.create({
          data: {
            drugId: stock[index].drug_id,
            previousQuantity: existingDrug.quantity,
            newQuantity: newQty,
            type: 'ISSUANCE',
            userId: userId!,
            notes: `Issued from prescription #Final bill Generated.`,
          },
        });
      }
    }

    await db.appointment.update({
      data: {
        status: 'COMPLETED',
      },
      where: { id: res.appointment_id },
    });

    // ✅ When appointment is COMPLETED → mark encounter as COMPLETED
    await db.queueToken.updateMany({
      where: {
        appointment_id: res.appointment_id,
      },
      data: {
        status: 'COMPLETED',
      },
    });



    return {
      success: true,
      error: false,
      msg: `Bill generated successfully`,
    };
  } catch (error) {
    console.log(error);
    return { success: false, msg: 'Internal Server Error' };
  }
}

export async function addLabRequest(
  data: any,
  selectedTests: any,
  appointmentId: number,
) {
  try {
    await isAuthenticatedUser();

    const isValidData = LabRequestSchema.safeParse(data);

    const validatedData = isValidData.data;
    let medicalRecords = null;

    if (!data?.recordId) {
      medicalRecords = await db.medicalRecords.create({
        data: {
          patient_id: data?.patientId,
          doctor_id: data?.doctorId!,
          appointment_id: data?.appointmentId,
        },
      });
    }

    const med_id = data?.recordId || medicalRecords?.id;

    const labData: any = validatedData?.testTypes.map((el) => ({
      service_id: Number(el),
      record_id: Number(med_id!),
      patient_id: data?.patientId,
    }));

    await db.labTest.createMany({ data: labData! });

    for (let i = 0; i < labData.length; i++) {
      const selectedTest = selectedTests.find(
        (test: any) => test.id === Number(labData[i].service_id),
      );

      await handlePrescriptionBilling(appointmentId, labData[i].patient_id, {
        service_name: selectedTest?.name,
        service_date: new Date(),
        quantity: 1,
        unit_cost: Number(selectedTest?.price),
        total_cost: Number(selectedTest?.price),
        drug_id: null,
      });
    }

    return {
      success: true,
      error: false,
      msg: `Request successful`,
    };
  } catch (error) {
    console.log(error);
    return { success: false, msg: 'Internal Server Error' };
  }
}

export async function addLabResult(data: any) {
  try {
    const session = await isAuthenticatedUser();

    if (session.role !== 'LABORATORY') {
      throw new Error('Unauthorized');
    }

    const isLabTech = checkRole('LABORATORY');

    if (!isLabTech) {
      return {
        success: false,
        error: true,
        message: 'Only laboratory technicians can add lab results',
      };
    }

    const isValidData = LabResultSchema.safeParse(data);

    if (!isValidData.success) {
      return {
        success: false,
        error: true,
        message: 'Provide all required fields',
      };
    }

    const validatedData = isValidData.data;

    await db.labTest.update({
      where: { id: Number(validatedData.testId) },
      data: {
        result: validatedData.result,
        test_date: new Date(validatedData?.testDate),
        resultNote: validatedData.notes,
        status: validatedData.status,
      },
    });

    return {
      success: true,
      error: false,
      message: `Result added Successful`,
    };
  } catch (error) {
    console.log(error);
    return { success: false, msg: 'Internal Server Error' };
  }
}

export async function createNewDiagnosis(data: {
  patientId: string;
  doctorId: string;
  diagnosis: string;
  medicalId?: string;
  symptoms: string;
  follow_up_plan?: string;
  notes?: string;
  drugs: {
    drugId: string;
    quantity: number;
    instructions?: string;
    frequency?: string;
    duration?: number;
  }[];
}) {
  try {
    const session = await isAuthenticatedUser();

    if (session.role !== 'DOCTOR') {
      throw new Error('Unauthorized: Only Doctor add diagnosis');
    }

    const diagnosis = await db.diagnosis.create({
      data: {
        patient_id: Number(data.patientId),
        doctor_id: Number(data.doctorId),
        diagnosis: data.diagnosis,
        medical_id: Number(data?.medicalId),
        symptoms: data.symptoms,
        follow_up_plan: data.follow_up_plan,
        notes: data.notes,
      },

      include: {
        medical: {
          select: { appointment_id: true },
        },
      },
    });

    //When nurse enter videl signs. sometime not have doctor it
    await db.medicalRecords.update({
      where: { id: Number(data?.medicalId) },
      data: {
        doctor_id: Number(data?.doctorId), // ✅ update or assign doctor
      },
    });

    if (data?.drugs.length > 0) {
      const pres = await db.prescription.create({
        data: {
          patientId: Number(data.patientId),
          doctorId: Number(data.doctorId),
          diagnosisId: diagnosis?.id,
          drugs: {
            create: data.drugs,
          },
        },
      });
    }

    revalidatePath(
      `/record/appointments/${diagnosis?.medical?.appointment_id}`,
    );
    return { diagnosis };
  } catch (error: any) {
    console.log(error);
    return { success: false, message: error.message };
  }
}

// export async function createPrescriptionOld(data: {
//   patientId: string;
//   doctorId: string;
//   medicalId?: string;
//   appointmentId?: string;
//   drugs: {
//     drugId: string;
//     quantity: number;
//     instructions?: string;
//     frequency?: string;
//     duration?: number;
//     pricePerUnit?: number;
//   }[];
// }) {
//   try {
//     const session = await isAuthenticatedUser();

//     if (session.role !== 'DOCTOR') {
//       throw new Error('Unauthorized: Only Doctor add Prescription');
//     }

//     //When nurse enter videl signs. sometime not have doctor it
//     await db.medicalRecords.update({
//       where: { id: Number(data?.medicalId) },
//       data: {
//         doctor_id: Number(data?.doctorId), // ✅ update or assign doctor
//       },
//     });

//     const pres = await db.prescription.create({
//       data: {
//         patient: {
//           connect: { id: Number(data.patientId) },
//         },
//         doctor: {
//           connect: { id: Number(data.doctorId) },
//         },
//         appointment: {
//           connect: { id: Number(data.appointmentId) },
//         },
//         medical: {
//           connect: { id: Number(data.medicalId) },
//         },
//         drugs: {
//           create: data.drugs.map((d) => ({
//             drugId: d.drugId,
//             quantity: d.quantity,
//             instructions: d.instructions,
//             frequency: d.frequency,
//             duration: d.duration,
//           })),
//         },
//       },
//     });

//     await handlePrescriptionBilling(pres.appointment_id, pres.patientId, {
//       service_name: 'Drug',
//       service_date: new Date(),
//       quantity: data.drugs[0].quantity,
//       unit_cost: Number(data.drugs[0].pricePerUnit),
//       total_cost:
//         Number(data.drugs[0].quantity) * Number(data.drugs[0].pricePerUnit),
//       drug_id: data?.drugs[0]?.drugId,
//     });

//     return { pres };
//   } catch (error: any) {
//     console.log(error);
//     return { success: false, message: error.message };
//   }
// }

export async function createPrescriptionOld2(data: {
  patientId: string;
  doctorId: string;
  medicalId?: string;
  appointmentId?: string;
  drugs: {
    drugId: string;
    quantity: number;
    instructions?: string;
    frequency?: string;
    duration?: number;
    pricePerUnit?: number;
  }[];
}) {
  try {
    const session = await isAuthenticatedUser();

    if (session.role !== "DOCTOR") {
      throw new Error("Unauthorized: Only Doctor add Prescription");
    }

    // Update doctor in medical record
    await db.medicalRecords.update({
      where: { id: Number(data?.medicalId) },
      data: {
        doctor_id: Number(data?.doctorId),
      },
    });

    // --------------------------
    // 🔥 RUN EVERYTHING IN A TRANSACTION
    // --------------------------
    const pres = await db.$transaction(async (tx) => {
      // 1️⃣ Create prescription
      const presRecord = await tx.prescription.create({
        data: {
          patientId: Number(data.patientId),
          doctorId: Number(data.doctorId),
          appointment_id: Number(data.appointmentId),
          medical_id: Number(data.medicalId),
        },
      });

      // 2️⃣ Insert all drugs manually (NOT nested)
      await tx.prescriptionDrug.createMany({
        data: data.drugs.map((d) => ({
          prescription_id: presRecord.id,
          drugId: d.drugId,
          quantity: d.quantity,
          instructions: d.instructions,
          frequency: d.frequency,
          duration: d.duration,
        })),
      });

      return presRecord;
    });

    // 3️⃣ Billing for all drugs
    for (const item of data.drugs) {
      await handlePrescriptionBilling(pres.appointment_id, pres.patientId, {
        service_name: "Drug",
        service_date: new Date(),
        quantity: item.quantity,
        unit_cost: Number(item.pricePerUnit),
        total_cost: item.quantity * Number(item.pricePerUnit),
        drug_id: item.drugId,
      });
    }

    return { success: true, pres };
  } catch (error: any) {
    console.log(error);
    return { success: false, message: error.message };
  }
}

export async function createPrescription(data: {
  patientId: string;
  doctorId: string;
  medicalId?: string;
  appointmentId?: string;
  drugs: {
    drugId: string;
    quantity: number;
    instructions?: string;
    frequency?: string;
    duration?: number;
    pricePerUnit?: number;
  }[];
}) {
  try {
    const session = await isAuthenticatedUser();

    if (session.role !== "DOCTOR") {
      throw new Error("Unauthorized: Only Doctor add Prescription");
    }

    // fix missing doctor in medical record
    await db.medicalRecords.update({
      where: { id: Number(data?.medicalId) },
      data: {
        doctor_id: Number(data?.doctorId),
      },
    });

    // create parent prescription with all drugs
    const pres = await db.prescription.create({
      data: {
        patient: { connect: { id: Number(data.patientId) } },
        doctor: { connect: { id: Number(data.doctorId) } },
        appointment: { connect: { id: Number(data.appointmentId) } },
        medical: { connect: { id: Number(data.medicalId) } },

        drugs: {
          create: data.drugs.map((d) => ({
            drugId: d.drugId,
            quantity: d.quantity,
            instructions: d.instructions,
            frequency: d.frequency,
            duration: d.duration,
          })),
        },
      },
    });

    // billing for each drug
    for (const item of data.drugs) {
      await handlePrescriptionBilling(
        pres.appointment_id,
        pres.patientId,
        {
          service_name: "Drug",
          service_date: new Date(),
          quantity: item.quantity,
          unit_cost: Number(item.pricePerUnit),
          total_cost: Number(item.quantity) * Number(item.pricePerUnit),
          drug_id: item.drugId,
        }
      );
    }

    return { success: true, pres };
  } catch (error: any) {
    console.log(error);
    return { success: false, message: error.message };
  }
}


export async function deletePrescription(prescriptionId: number) {
  try {
    const session = await isAuthenticatedUser();

    if (session.role !== 'DOCTOR') {
      throw new Error('Unauthorized: Only Doctor can delete prescriptions');
    }

    // Check if prescription exists
    const prescription = await db.prescription.findUnique({
      where: { id: Number(prescriptionId) },
      include: {
        drugs: true,
        appointment: true,
        patient: true,
      },
    });

    if (!prescription) {
      throw new Error('Prescription not found');
    }

    // Delete all prescribed drugs for this prescription
    await db.prescribedDrug.deleteMany({
      where: { prescriptionId: Number(prescriptionId) },
    });

    // Find related payment record
    const payment = await db.payment.findFirst({
      where: { appointment_id: prescription.appointment_id },
    });

    if (payment) {
      // Delete corresponding bill entries for drug services
      await db.patientBills.deleteMany({
        where: {
          payment_id: payment.id,
          service_name: 'Drug',
        },
      });

      // Update payment total after deletion
      const totalBills = await db.patientBills.aggregate({
        where: { payment_id: payment.id },
        _sum: { total_cost: true },
      });

      await db.payment.update({
        where: { id: payment.id },
        data: {
          total_amount: totalBills._sum.total_cost ?? 0,
        },
      });
    }

    // Finally, delete the prescription itself
    await db.prescription.delete({
      where: { id: Number(prescriptionId) },
    });

    return {
      success: true,
      message: 'Prescription and related bills deleted successfully',
    };
  } catch (error: any) {
    console.error(error);
    return { success: false, message: error.message };
  }
}

export const handlePrescriptionBilling = async (
  appointment_id: number,
  patient_id: number,
  // appointment: any,
  validatedData: {
    service_name: string;
    service_date: string | Date;
    quantity: number;
    unit_cost: number;
    total_cost: number;
    drug_id: any;
  },
) => {
  // 🧾 Step 1: Find or create a payment record
  let paymentInfo = await db.payment.findFirst({
    where: { appointment_id: appointment_id },
  });

  if (!paymentInfo) {
    paymentInfo = await db.payment.create({
      data: {
        appointment_id: appointment_id,
        patient_id: patient_id,
        bill_date: new Date(),
        payment_date: new Date(),
        discount: 0.0,
        amount_paid: 0.0,
        total_amount: 0.0,
      },
    });
  }

  // 💰 Step 2: Create patient bill and update total in a transaction
  await db.$transaction(async (tx) => {
    const {
      service_name,
      service_date,
      quantity,
      unit_cost,
      total_cost,
      drug_id,
    } = validatedData;

    // Add new bill entry for this drug/prescription
    await tx.patientBills.create({
      data: {
        payment_id: paymentInfo.id,
        service_name,
        service_date: new Date(service_date),
        quantity: Number(quantity),
        unit_cost: Number(unit_cost),
        total_cost: Number(total_cost),
        drug_id: drug_id,
      },
    });

    // Update payment total
    await tx.payment.update({
      where: { id: paymentInfo.id },
      data: {
        total_amount: paymentInfo.total_amount! + Number(total_cost),
      },
    });
  });

  return paymentInfo;
};
