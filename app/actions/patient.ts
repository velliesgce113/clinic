'use server';

import db from '@/lib/db';
import { PatientFormSchema } from '@/lib/schema';
import { generateRandomColor } from '@/utils';
import { isAuthenticatedUser } from '@/utils/is-authenticated';

export async function createNewPatient(data: any) {
  try {
    await isAuthenticatedUser();

    const validateData = PatientFormSchema.safeParse(data);

    if (!validateData.success) {
      return {
        success: false,
        error: true,
        msg: 'Provide all required fields.',
      };
    }

    const validatedData = validateData.data;

    const colorCode = generateRandomColor();

    await db.patient.create({
      data: {
        first_name: validatedData.first_name,
        last_name: validatedData.last_name,
        date_of_birth: new Date(validatedData.date_of_birth),
        gender: validatedData.gender,
        phone: validatedData.phone,
        email: validatedData.email,
        marital_status: validatedData.marital_status,
        address: validatedData.address,
        emergency_contact_name: validatedData.emergency_contact_name,
        emergency_contact_number: validatedData.emergency_contact_number,
        relation: validatedData.relation,
        blood_group: validatedData.blood_group ?? null,
        allergies: validatedData.allergies ?? null,
        medical_conditions: validatedData.medical_conditions ?? null,
        medical_history: validatedData.medical_history ?? null,
        insurance_provider: validatedData.insurance_provider ?? null,
        insurance_number: validatedData.insurance_number ?? null,
        privacy_consent: validatedData.privacy_consent,
        service_consent: validatedData.service_consent,
        medical_consent: validatedData.medical_consent,
        img: validatedData.img ?? null,
        colorCode: colorCode,
        physician_id: Number(validatedData.primaryPhysician) ?? null, // Use physician_id directly
      },
    });

    // console.log({ patient });
    // await db.notification.create({
    //   data: {
    //     title: 'Welcome on board',
    //     message: `You are welcome to the Healthcare Management System Dr ${validatedData.first_name}  ${validatedData.last_name}.`,
    //     user_id: Number(patient.id),
    //   },
    // });

    return { success: true, error: false, msg: 'Registered successfully' };
  } catch (error: any) {
    console.error(error);
    return { success: false, error: true, msg: error?.message };
  }
}
export async function updatePatient(data: any, pid: string) {
  try {
    await isAuthenticatedUser();

    console.log({ pid });
    const validateData = PatientFormSchema.safeParse(data);

    if (!validateData.success) {
      return {
        success: false,
        error: true,
        msg: 'Provide all required fields.',
      };
    }

    const validatedData = validateData.data;
    // const client = await clerkClient();

    // await client.users.updateUser(pid, {
    //   firstName: validatedData.first_name,
    //   lastName: validatedData.last_name,
    // });

    await db.patient.update({
      data: {
        first_name: validatedData.first_name,
        last_name: validatedData.last_name,
        date_of_birth: new Date(validatedData.date_of_birth),
        gender: validatedData.gender,
        phone: validatedData.phone,
        email: validatedData.email,
        marital_status: validatedData.marital_status,
        address: validatedData.address,
        emergency_contact_name: validatedData.emergency_contact_name,
        emergency_contact_number: validatedData.emergency_contact_number,
        relation: validatedData.relation,
        blood_group: validatedData.blood_group ?? null,
        allergies: validatedData.allergies ?? null,
        medical_conditions: validatedData.medical_conditions ?? null,
        medical_history: validatedData.medical_history ?? null,
        insurance_provider: validatedData.insurance_provider ?? null,
        insurance_number: validatedData.insurance_number ?? null,
        privacy_consent: validatedData.privacy_consent,
        service_consent: validatedData.service_consent,
        medical_consent: validatedData.medical_consent,
        img: validatedData.img ?? null,
        physician_id: Number(validatedData.primaryPhysician) ?? null, // Use physician_id directly
      },
      where: { id: Number(pid) },
    });

    return { success: true, error: false, msg: 'Updated successfully' };
  } catch (error: any) {
    console.error(error);
    return { success: false, error: true, msg: error?.message };
  }
}

// export async function updatedPatientMetadata(patientId: string) {
//   const client = await clerkClient();

//   await client.users.updateUser(Number(patientId), {
//     publicMetadata: { role: "patient" },
//   });

//   return { success: true, message: "Updated patient metadata" };
// }
