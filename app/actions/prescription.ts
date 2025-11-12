'use server';

import db from '@/lib/db';


export const getAppointmentById = async (appointmentId: number) => {
  try {
    const appointment = await db.appointment.findUnique({
      where: { id: appointmentId },
      include: {
        patient: { select: { id: true, first_name: true, last_name: true } },
        doctor: { select: { id: true, name: true } },
      },
    });

    return JSON.parse(JSON.stringify(appointment));
  } catch (error) {
    console.error("Error fetching appointment:", error);
    return null;
  }
};


export const getPrescriptionByAppointment = async (appointmentId: number) => {
  try {
    const prescriptions = await db.prescription.findMany({
      where: { appointment_id: appointmentId },
      include: {
        drugs: {
          include: {
            drug: { select: { id: true, name: true } },
          },
        },
        doctor: { select: { id: true, name: true } },
        patient: { select: { id: true, first_name: true, last_name: true } },
      },
      orderBy: { createdAt: 'desc' },
    });

    return JSON.parse(JSON.stringify(prescriptions));
  } catch (error) {
    console.error('Error fetching prescription:', error);
    return [];
  }
};

export async function getAvailableDrugs() {
  const drugs = await db.drug.findMany({
    where: {
      expiryDate: { gte: new Date() },
    },
    select: {
      name: true,
      id: true,
      quantity: true,
      expiryDate: true,
      category: true,
      pricePerUnit:true,
    },
  });
  return drugs;
}