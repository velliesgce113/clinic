'use server';

import db from '@/lib/db';
import { isAuthenticatedUser } from '@/utils/is-authenticated';

export async function getAppointmentDetails(appointmentId: number) {
  return await db.appointment.findUnique({
    where: { id: appointmentId },
    include: {
      patient: true,
      doctor: true,
      medical: {
        include: {
          diagnosis: true,
          vital_signs: true,
        },
      },
    },
  });
}

export async function getDiagnosisByAppointment(appointmentId: any) {
  return await db.diagnosis.findMany({
    where: { medical_id: appointmentId },
  });
}

export async function getVitalsByAppointment(appointmentId: number) {
  return await db.vitalSigns.findMany({
    where: { medical_id: appointmentId },
  });
}

export async function createNewReferralLetter(data: any) {
  try {
    const session = await isAuthenticatedUser();

    if (session.role !== 'DOCTOR') {
      throw new Error('Unauthorized: Only Doctor can create referral letter');
    }

    // 1️⃣ Create Referral Letter
    const referral = await db.referralLetter.create({
      data: {
        appointment_id: Number(data.appointment_id),
        patient_id: Number(data.patient_id),
        from_doctor_id: Number(data.from_doctor_id),
        to_doctor_name: data.to_doctor_name,
        speciality: data?.speciality,
        hospital_name: data.hospital_name,
        hospital_address: data.hospital_address,
        hospital_phone: data.hospital_phone,
        diagnosis_ids: data.diagnosisIds || [],
        vitals_ids: data.vitalsIds || [],
        notes: data.notes,
        detailed_description: data.detailed_description,
      },
    });

    return { success: true, data: referral };
  } catch (error: any) {
    console.log(error);
    return { success: false, message: error.message };
  }
}

export async function createMedicalCertificate(data: any) {
  try {
    const session = await isAuthenticatedUser();

    if (session.role !== 'DOCTOR') {
      throw new Error(
        'Unauthorized: Only Doctor can create medical certificate',
      );
    }

    const certificate = await db.medicalCertificate.create({
      data: {
        appointment_id: data.appointment_id || null,
        patient_id: data.patient_id,
        doctor_id: data.doctor_id,
        sickness: data.sickness,
        description: data.description,
        rest_from: data.rest_from,
        rest_to: data.rest_to,
      },
    });

    return { success: true, msg: 'Medical certificate created', certificate };
  } catch (error: any) {
    return { success: false, msg: 'Failed to create certificate' };
  }
}
