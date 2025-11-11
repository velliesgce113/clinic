'use server';

import db from '@/lib/db';
import { AppointmentSchema, VitalSignsSchema } from '@/lib/schema';
import { isAuthenticatedUser } from '@/utils/is-authenticated';
import { AppointmentStatus } from '@prisma/client';
import { startOfDay, endOfDay } from 'date-fns';

// export async function appointmentAction(
//   id: string | number,
//   status: AppointmentStatus,
//   reason: string,
// ) {
//   try {
//     await isAuthenticatedUser();

//     const appointment = await db.appointment.update({
//       where: { id: Number(id) },
//       data: {
//         status: status,
//         reason: reason,
//       },
//     });

//     const data = await db.appointment.findUnique({
//       where: { id: Number(id) },
//       include: {
//         doctor: { select: { name: true } },
//       },
//     });

//     // When patient has arrived (Approved = patient reached hospital)
//     if (status === AppointmentStatus.ARRIVED) {
//       const todayStart = new Date();
//       todayStart.setHours(0, 0, 0, 0);
//       const todayEnd = new Date();
//       todayEnd.setHours(23, 59, 59, 999);

//       // Find last token for today
//       const lastToken = await db.queueToken.findFirst({
//         where: {
//           date: {
//             gte: todayStart,
//             lte: todayEnd,
//           },
//         },
//         orderBy: {
//           token_number: 'desc',
//         },
//       });

//       const nextTokenNumber = lastToken ? lastToken.token_number + 1 : 1;

//       // Create a new queue token
//       await db.queueToken.create({
//         data: {
//           token_number: nextTokenNumber,
//           appointment_id: appointment.id,
//           patient_id: appointment.patient_id,
//           doctor_id: appointment.doctor_id ?? null,
//           status: 'WAITING', // could be 'WAITING' | 'IN_PROGRESS' | 'DONE'
//           // date and created_at default automatically
//         },
//       });
//     }

//     // ✅ When appointment is COMPLETED → mark encounter as COMPLETED
//     if (
//       status === AppointmentStatus.COMPLETED ||
//       status === AppointmentStatus.CANCELLED
//     ) {
//       await db.queueToken.updateMany({
//         where: {
//           appointment_id: appointment.id,
//         },
//         data: {
//           status: status,
//         },
//       });
//     }

//     // create notification
//     await db.notification.create({
//       data: {
//         user_id: data?.patient_id!,
//         title: 'Appointment notice',
//         message: `Your appointment with ${
//           data?.doctor?.name
//         } has been ${status.toLowerCase()}`,
//       },
//     });

//     return {
//       success: true,
//       error: false,
//       msg: `Appointment ${status.toLowerCase()} successfully`,
//     };
//   } catch (error) {
//     console.log(error);
//     return { success: false, msg: 'Internal Server Error' };
//   }
// }

export async function appointmentAction(
  id: string | number,
  status: AppointmentStatus,
  reason: string,
) {
  try {
    await isAuthenticatedUser();

    const appointment = await db.appointment.update({
      where: { id: Number(id) },
      data: {
        status: status,
        reason: reason,
      },
    });

    const data = await db.appointment.findUnique({
      where: { id: Number(id) },
      include: {
        doctor: { select: { name: true } },
      },
    });

    // When patient has arrived (Approved = patient reached hospital)
    if (status === AppointmentStatus.ARRIVED) {
      const todayStart = new Date();
      todayStart.setHours(0, 0, 0, 0);
      const todayEnd = new Date();
      todayEnd.setHours(23, 59, 59, 999);

      // Find last token for today
      const lastToken = await db.queueToken.findFirst({
        where: {
          date: {
            gte: todayStart,
            lte: todayEnd,
          },
        },
        orderBy: {
          token_number: 'desc',
        },
      });

      const nextTokenNumber = lastToken ? lastToken.token_number + 1 : 1;

      // Create a new queue token
      await db.queueToken.create({
        data: {
          token_number: nextTokenNumber,
          appointment_id: appointment.id,
          patient_id: appointment.patient_id,
          doctor_id: appointment.doctor_id ?? null,
          status: 'WAITING', // could be 'WAITING' | 'IN_PROGRESS' | 'DONE'
          // date and created_at default automatically
        },
      });

      //When patient arrived also create medical record
      await db.medicalRecords.create({
        data: {
          patient_id: Number(appointment.patient_id),
          doctor_id: appointment.doctor_id ?? null,
          appointment_id: Number(appointment.id),
        },
      });
    }

    // ✅ When appointment is COMPLETED → mark encounter as COMPLETED
    if (status === AppointmentStatus.COMPLETED) {
      await db.queueToken.updateMany({
        where: {
          appointment_id: appointment.id,
        },
        data: {
          status: status,
        },
      });
    }

    if (
      status === AppointmentStatus.CANCELLED ||
      status === AppointmentStatus.BILLING
    ) {
      await db.queueToken.updateMany({
        where: {
          appointment_id: appointment.id,
        },
        data: {
          status: 'COMPLETED',
        },
      });
    }

    // create notification
    // await db.notification.create({
    //   data: {
    //     user_id: data?.patient_id!,
    //     title: 'Appointment notice',
    //     message: `Your appointment with ${
    //       data?.doctor?.name
    //     } has been ${status.toLowerCase()}`,
    //   },
    // });

    return {
      success: true,
      error: false,
      msg: `Appointment ${status.toLowerCase()} successfully`,
    };
  } catch (error) {
    console.log(error);
    return { success: false, msg: 'Internal Server Error' };
  }
}

export async function addNewVitalSigns(data: any) {
  try {
    await isAuthenticatedUser();

    const isValidData = VitalSignsSchema.safeParse(data);

    const validatedData = isValidData.data;
    let medicalRecords = null;

    if (!validatedData?.medical_id) {
      medicalRecords = await db.medicalRecords.create({
        data: {
          patient_id: Number(validatedData?.patient_id!),
          doctor_id: data?.doctor_id!,  
          appointment_id: Number(data?.appointment_id),
        },
      });
    } else {
      medicalRecords = await db.medicalRecords.update({
        where: { id: Number(validatedData?.medical_id) },
        data: {
          doctor_id: Number(data?.doctor_id), // ✅ update or assign doctor
        },
      });
    }
    const med_id = validatedData?.medical_id || medicalRecords?.id;

    const res = await db.vitalSigns.create({
      data: {
        ...validatedData!,
        medical_id: Number(med_id!),
      },
    });

    return {
      success: true,
      error: false,
      msg: `Vital signs added successfully`,
    };
  } catch (error) {
    console.log(error);
    return { success: false, msg: 'Internal Server Error' };
  }
}

export async function createNewAppointment(data: any) {
  try {
    await isAuthenticatedUser();
    const validatedData = AppointmentSchema.safeParse(data);

    if (!validatedData.success) {
      return { success: false, msg: 'Invalid data' };
    }

    const validated = validatedData.data;
    const patientId = data.patient_id; // ✅ fix

    const appointmentDate = new Date(validated.appointment_date);
    const startOfDay = new Date(appointmentDate);
    startOfDay.setHours(0, 0, 0, 0);

    const endOfDay = new Date(appointmentDate);
    endOfDay.setHours(23, 59, 59, 999);

    // Check if patient already has an appointment today
    const existingAppointment = await db.appointment.findFirst({
      where: {
        patient_id: patientId,
        appointment_date: {
          gte: startOfDay,
          lte: endOfDay,
        },
      },
      orderBy: {
        created_at: 'desc', // or 'appointment_date' if you prefer
      },
    });

    console.log({ existingAppointment });
    if (
      existingAppointment &&
      !['COMPLETED', 'CANCELLED'].includes(existingAppointment.status)
    ) {
      return {
        success: false,
        msg: 'Patient already has an appointment for today',
      };
    }

    // Create appointment
    const appointmentData: any = {
      patient_id: patientId,
      time: validated.time,
      type: validated.type,
      appointment_date: appointmentDate,
      note: validated.note,
    };

    if (validated?.doctor_id) {
      appointmentData.doctor_id = Number(validated.doctor_id);
    }

    await db.appointment.create({
      data: appointmentData,
    });

    return {
      success: true,
      message: 'Appointment booked successfully',
    };
  } catch (error) {
    console.log(error);
    return { success: false, msg: 'Internal Server Error' };
  }
}

export async function startDoctorConsultation(doctorId: number) {
  try {
    const todayStart = startOfDay(new Date());
    const todayEnd = endOfDay(new Date());

    return await db.$transaction(async (tx) => {
      // 🧠  Check if doctor already has an ongoing or scheduled consultation
      const existingActive = await tx.appointment.findFirst({
        where: {
          doctor_id: doctorId,
          status: {
            in: ['SCHEDULED'],
          },
          appointment_date: {
            gte: todayStart,
            lte: todayEnd,
          },
        },
        include: {
          patient: true,
          queueTokens: true,
        },
      });

      if (existingActive) {
        return {
          success: false,
          message: `Doctor already has an active consultation (Appointment ID: ${existingActive.id}).`,
          data: existingActive,
        };
      }

      // 1️⃣ Find smallest waiting token for today (doctor null or matches input doctor)
      const nextToken = await tx.queueToken.findFirst({
        where: {
          status: 'WAITING',
          date: {
            gte: todayStart,
            lte: todayEnd,
          },
          OR: [{ doctor_id: null }, { doctor_id: doctorId }],
        },
        orderBy: {
          token_number: 'asc',
        },
        include: {
          appointment: true,
        },
      });

      if (!nextToken) {
        return {
          success: false,
          message: 'No waiting tokens found for today (matching this doctor)',
        };
      }

      // 2️⃣ Update appointment → set doctor & mark as SCHEDULED
      const updatedAppointment = await tx.appointment.update({
        where: { id: nextToken.appointment_id },
        data: {
          status: 'SCHEDULED',
          doctor_id: nextToken?.appointment?.doctor_id || doctorId, // assign if not already set
        },
      });

      // 3️⃣ Update queue token → mark as IN_PROGRESS
      const updatedToken = await tx.queueToken.update({
        where: { id: nextToken.id },
        data: {
          status: 'IN_PROGRESS',
          doctor_id: doctorId,
        },
      });

      return {
        success: true,
        message: 'Consultation started successfully',
        data: {
          appointment: updatedAppointment,
          queueToken: updatedToken,
        },
      };
    });
  } catch (error) {
    console.error('startDoctorConsultation error:', error);
    return {
      success: false,
      message: 'Something went wrong while starting consultation',
    };
  }
}

export async function getAppointmentById(id: number) {
  try {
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
          select: { id: true, name: true, details: true, img: true },
        },
        patient: {
          select: {
            id: true,
            first_name: true,
            last_name: true,
            date_of_birth: true,
            gender: true,
            img: true,
            address: true,
            phone: true,
          },
        },
      },
    });

    if (!data) {
      return {
        success: false,
        message: 'Appointment data not found',
        status: 200,
        data: null,
      };
    }

    return { success: true, data, status: 200 };
  } catch (error) {
    console.log(error);
    return { success: false, message: 'Internal Server Error', status: 500 };
  }
}
