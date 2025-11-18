
'use client';

import React, { useState, useEffect } from 'react';
import { useForm } from 'react-hook-form';
import * as z from 'zod';
import { zodResolver } from '@hookform/resolvers/zod';
import { pdf } from '@react-pdf/renderer';
import ReferralLetterPDF from '@/components/pdf/ReferralLetterPDF';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import { Button } from '@/components/ui/button';
import { toast } from 'sonner';
import { useParams, useSearchParams } from 'next/navigation';

import {
  getAppointmentDetails,
  getDiagnosisByAppointment,
  getVitalsByAppointment,
} from '@/app/actions/refer-doctor';

const referSchema = z.object({
  referredToName: z.string().min(1, 'Referred-to doctor/hospital is required'),
  referredToSpeciality: z.string().optional(),
  referredToAddress: z.string().optional(),
  referredToPhone: z.string().optional(),
  symptoms: z.string().optional(),
  diagnosis: z.string().optional(),
  notes: z.string().optional(),
  detailedDescription: z.string().optional(),
  vitals: z
    .object({
      bp: z.string().optional(),
      pulse: z.union([z.string(), z.number()]).optional(),
      temperature: z.union([z.string(), z.number()]).optional(),
      spo2: z.union([z.string(), z.number()]).optional(),
      weight: z.union([z.string(), z.number()]).optional(),
      height: z.union([z.string(), z.number()]).optional(),
      respiratory_rate: z.union([z.string(), z.number()]).optional(),
    })
    .optional(),
});

type ReferForm = z.infer<typeof referSchema>;

export const ReferDoctorForm = () => {
  const params = useParams(); // dynamic route

  const appointmentId = Number(params?.id);
  const [loading, setLoading] = useState(false);

  const [prefill, setPrefill] = useState<any>({
    patient: {},
  });

  const form = useForm<ReferForm>({
    resolver: zodResolver(referSchema),
    defaultValues: {
      referredToName: '',
      referredToSpeciality: '',
      referredToAddress: '',
      referredToPhone: '',
      symptoms: prefill?.symptoms || prefill?.patient?.details || '',
      diagnosis: prefill?.diagnosis || '',
      notes: '',
      detailedDescription: '',
      vitals: prefill?.vitals || {},
    },
  });

  useEffect(() => {
    if (!appointmentId) return;

    const loadData = async () => {
      try {
        setLoading(true);

        // 1) Get Appointment + Patient + Doctor
        const appointment:any = await getAppointmentDetails(appointmentId);

console.log({ appointment });
let medicalId=Number(appointment?.medical[0]?.id)

console.log({ medicalId });
        // 2) Get Diagnosis
        const diagnosis = await getDiagnosisByAppointment(medicalId);

console.log({ diagnosis });
        // 3) Get Vitals
        const vitals = await getVitalsByAppointment(medicalId);

console.log({ vitals });
        // Build prefill data for PDF
        setPrefill({
          patient: {
            id: appointment.patient.id,
            name: appointment.patient.name,
            age: appointment.patient.age,
            gender: appointment.patient.gender,
            phone: appointment.patient.phone,
            address: appointment.patient.address,
          },
          referringDoctor: {
            name: appointment.doctor.name,
            qualification: appointment.doctor.qualification,
            department: appointment.doctor.department,
            phone: appointment.doctor.phone,
            email: appointment.doctor.email,
          },
          hospital: {
            name: 'Your Hospital Name',
            address: 'Your Address',
            phone: '1234567890',
            email: 'hospital@mail.com',
            logoUrl: '/logo.png',
          },
          symptoms: diagnosis?.symptoms || '',
          diagnosis: diagnosis?.diagnosis || '',
          vitals: vitals || {},
        });
      } catch (error) {
        console.error(error);
      } finally {
        setLoading(false);
      }
    };

    loadData();
  }, [appointmentId]);

  const onSubmit = async (values: ReferForm) => {
    try {
      setLoading(true);

      // build payload for PDF
      const payload = {
        hospital: prefill.hospital,
        referringDoctor: prefill.referringDoctor,
        patient: prefill.patient,
        referredTo: {
          name: values.referredToName,
          speciality: values.referredToSpeciality,
          address: values.referredToAddress,
          phone: values.referredToPhone,
        },
        symptoms: values.symptoms,
        diagnosis: values.diagnosis,
        vitals: values.vitals,
        detailedDescription: values.detailedDescription,
        extraNotes: values.notes,
        date: new Date().toLocaleDateString(),
      };

      // generate pdf blob
      const blob = await pdf(<ReferralLetterPDF payload={payload} />).toBlob();

      // download
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = `referral_${prefill.patient.name.replace(
        /\s+/g,
        '_',
      )}_${Date.now()}.pdf`;
      a.click();
      URL.revokeObjectURL(url);

      toast.success('Referral PDF generated');
    } catch (err) {
      console.error(err);
      toast.error('Failed to generate PDF');
    } finally {
      setLoading(false);
    }
  };

  return (
    <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-6 p-4">
      {/* Basic patient / doctor / hospital info (read-only) */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        <div className="bg-white p-3 border rounded">
          <h3 className="font-semibold">Patient</h3>
          <p>
            {prefill.patient.name}{' '}
            {prefill.patient.id ? ` (ID: ${prefill.patient.id})` : ''}
          </p>
          <p>
            Age: {prefill.patient.age || '-'} • Sex:{' '}
            {prefill.patient.gender || '-'}
          </p>
          {prefill.patient.phone && <p>Phone: {prefill.patient.phone}</p>}
          {prefill.patient.address && <p>Address: {prefill.patient.address}</p>}
        </div>

        <div className="bg-white p-3 border rounded">
          <h3 className="font-semibold">Referring Doctor</h3>
          <p>{prefill.referringDoctor?.name}</p>
          {prefill.referringDoctor?.qualification && (
            <p>{prefill.referringDoctor?.qualification}</p>
          )}
          {prefill.referringDoctor?.department && (
            <p>{prefill.referringDoctor?.department}</p>
          )}
          {prefill.referringDoctor?.phone && (
            <p>Phone: {prefill.referringDoctor?.phone}</p>
          )}
        </div>
      </div>

      {/* Referred To */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        <div>
          <label className="block text-sm font-medium mb-1">
            Refer To (Doctor / Hospital) *
          </label>
          <input
            {...form.register('referredToName')}
            className="input w-full"
            placeholder="Dr. X or Specialty / Hospital name"
          />
        </div>
        <div>
          <label className="block text-sm font-medium mb-1">Speciality</label>
          <input
            {...form.register('referredToSpeciality')}
            className="input w-full"
            placeholder="e.g., Cardiology"
          />
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        <div>
          <label className="block text-sm font-medium mb-1">Address</label>
          <input
            {...form.register('referredToAddress')}
            className="input w-full"
            placeholder="Hospital address"
          />
        </div>
        <div>
          <label className="block text-sm font-medium mb-1">Contact</label>
          <input
            {...form.register('referredToPhone')}
            className="input w-full"
            placeholder="Phone / Email"
          />
        </div>
      </div>

      {/* Symptoms & Diagnosis (prefilled editable) */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        <div>
          <label className="block text-sm font-medium mb-1">Symptoms</label>
          <Textarea {...form.register('symptoms')} rows={6} />
        </div>
        <div>
          <label className="block text-sm font-medium mb-1">Diagnosis</label>
          <Textarea {...form.register('diagnosis')} rows={6} />
        </div>
      </div>

      {/* Vitals */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
        <div>
          <label className="block text-sm font-medium mb-1">BP</label>
          <Input {...form.register('vitals.bp')} placeholder="120/80" />
        </div>
        <div>
          <label className="block text-sm font-medium mb-1">Pulse</label>
          <Input {...form.register('vitals.pulse')} placeholder="78" />
        </div>
        <div>
          <label className="block text-sm font-medium mb-1">Temp (°C)</label>
          <Input {...form.register('vitals.temperature')} placeholder="37.0" />
        </div>
        <div>
          <label className="block text-sm font-medium mb-1">SpO2 (%)</label>
          <Input {...form.register('vitals.spo2')} placeholder="98" />
        </div>
        <div>
          <label className="block text-sm font-medium mb-1">Weight (kg)</label>
          <Input {...form.register('vitals.weight')} placeholder="70" />
        </div>
        <div>
          <label className="block text-sm font-medium mb-1">Height (cm)</label>
          <Input {...form.register('vitals.height')} placeholder="170" />
        </div>
        <div>
          <label className="block text-sm font-medium mb-1">Resp Rate</label>
          <Input
            {...form.register('vitals.respiratory_rate')}
            placeholder="16"
          />
        </div>
      </div>

      {/* Detailed Description (50-line optional) */}
      <div>
        <label className="block text-sm font-medium mb-1">
          Detailed Clinical Description (optional)
        </label>
        <Textarea {...form.register('detailedDescription')} rows={8} />
      </div>

      {/* Extra Notes */}
      <div>
        <label className="block text-sm font-medium mb-1">
          Extra Notes / Instructions
        </label>
        <Textarea {...form.register('notes')} rows={4} />
      </div>

      <div className="flex gap-3 justify-end">
        <Button
          variant="outline"
          type="button"
          onClick={() => window.history.back()}
        >
          Cancel
        </Button>
        <Button type="submit" disabled={loading}>
          {loading ? 'Generating...' : 'Create Referral PDF'}
        </Button>
      </div>
    </form>
  );
};
