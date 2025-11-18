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
      pulse: z.string().optional(),
      temperature: z.string().optional(),
      spo2: z.string().optional(),
      weight: z.string().optional(),
      height: z.string().optional(),
      respiratory_rate: z.string().optional(),
    })
    .optional(),
});

type ReferForm = z.infer<typeof referSchema>;

export const ReferDoctorForm = () => {
  const params = useParams();
  const query = useSearchParams();

  const appointmentId = Number(params?.id);

  console.log('URL Appointment ID:', appointmentId);
  console.log('Query cat:', query.get('cat')); // should show refer

  const [loading, setLoading] = useState(false);
  const [prefill, setPrefill] = useState<any>({
    patient: {},
    referringDoctor: {},
    hospital: {},
    symptoms: '',
    diagnosis: '',
    vitals: {},
  });

  const form = useForm<ReferForm>({
    resolver: zodResolver(referSchema),
    defaultValues: {
      referredToName: '',
      referredToSpeciality: '',
      referredToAddress: '',
      referredToPhone: '',
      symptoms: '',
      diagnosis: '',
      notes: '',
      detailedDescription: '',
      vitals: {},
    },
  });

  // ⬇ Prefill the form after API loads
  useEffect(() => {
    form.reset({
      symptoms: prefill?.symptoms || '',
      diagnosis: prefill?.diagnosis || '',
      vitals: prefill?.vitals || {},
    });
  }, [prefill, form]);

  useEffect(() => {
    if (!appointmentId) return;

    const loadData = async () => {
      try {
        setLoading(true);

        const appointment: any = await getAppointmentDetails(appointmentId);
        console.log('APPOINTMENT:', appointment);

        const medicalId = Number(appointment?.medical?.[0]?.id);
        console.log('MEDICAL ID:', medicalId);

        const diagnosis = await getDiagnosisByAppointment(medicalId);
        console.log('DIAGNOSIS:', diagnosis);

        const vitals = await getVitalsByAppointment(medicalId);
        console.log('VITALS:', vitals);

        setPrefill({
          patient: appointment.patient,
          referringDoctor: appointment.doctor,
          hospital: {
            name: 'Your Hospital Name',
            address: 'Your Address',
            phone: '1234567890',
            email: 'hospital@mail.com',
            logoUrl: '/logo.png',
          },
          //   symptoms: diagnosis?.symptoms || '',
          //   diagnosis: diagnosis?.diagnosis || '',
          //   vitals: vitals || {},
          diagnosisList: diagnosis,
          vitalsList: vitals,
        });
      } catch (error) {
        console.error(error);
      } finally {
        setLoading(false);
      }
    };

    loadData();
  }, [appointmentId]);

  // const onSubmit = async (values: ReferForm) => {
  //   try {
  //     setLoading(true);

  //     const payload = {
  //       hospital: prefill.hospital,
  //       referringDoctor: prefill.referringDoctor,
  //       patient: prefill.patient,
  //       referredTo: {
  //         name: values.referredToName,
  //         speciality: values.referredToSpeciality,
  //         address: values.referredToAddress,
  //         phone: values.referredToPhone,
  //       },
  //       symptoms: values.symptoms,
  //       diagnosis: values.diagnosis,
  //       vitals: values.vitals,
  //       detailedDescription: values.detailedDescription,
  //       extraNotes: values.notes,
  //       date: new Date().toLocaleDateString(),
  //     };

  //     const blob = await pdf(<ReferralLetterPDF payload={payload} />).toBlob();

  //     const url = URL.createObjectURL(blob);
  //     const a = document.createElement('a');
  //     a.href = url;
  //     a.download = `referral_${prefill.patient.name}_${Date.now()}.pdf`;
  //     a.click();
  //     URL.revokeObjectURL(url);

  //     toast.success('Referral PDF Generated');
  //   } catch (err) {
  //     console.error(err);
  //     toast.error('Failed to generate PDF');
  //   } finally {
  //     setLoading(false);
  //   }
  // };

  const onSubmit = async (values: ReferForm) => {
    try {
      setLoading(true);

    const dbPayload = {
      hospital: prefill.hospital,
      referringDoctor: prefill.referringDoctor,
      patient: prefill.patient,
      referredTo: {
        name: values.referredToName,
        speciality: values.referredToSpeciality,
        address: values.referredToAddress,
        phone: values.referredToPhone,
      },

      diagnosis: values.diagnosis || [], // ← array of IDs
      vitals: values.vitals || [], // ← array of IDs

      detailedDescription: values.detailedDescription,
      extraNotes: values.notes,
      date: new Date(),
    };


console.log({ dbPayload });
      // Store in DB
      // await fetch('/api/referral', {
      //   method: 'POST',
      //   body: JSON.stringify(dbPayload),
      // });

      // ---- Create PDF ----
      // const pdfPayload = {
      //   ...dbPayload,
      //   date: new Date().toLocaleDateString(),
      // };

      // const blob = await pdf(
      //   <ReferralLetterPDF payload={pdfPayload} />,
      // ).toBlob();

      // const url = URL.createObjectURL(blob);
      // const a = document.createElement('a');
      // a.href = url;
      // a.download = `referral_${prefill.patient.name}_${Date.now()}.pdf`;
      // a.click();
      // URL.revokeObjectURL(url);

      toast.success('Referral PDF Generated');
    } catch (err) {
      console.error(err);
      toast.error('Failed to generate PDF');
    } finally {
      setLoading(false);
    }
  };

  return (
    <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-6 p-4">
      <h2 className="text-xl font-semibold mb-2">Referral Letter</h2>

      {/* PATIENT + DOCTOR INFO */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        {/* Patient */}
        <div className="bg-white p-3 border rounded">
          <h3 className="font-semibold">Patient</h3>
          <p>{prefill.patient?.name}</p>
          <p>
            Age: {prefill.patient?.age} • Sex: {prefill.patient?.gender}
          </p>
          {prefill.patient?.phone && <p>Phone: {prefill.patient.phone}</p>}
        </div>

        {/* Doctor */}
        <div className="bg-white p-3 border rounded">
          <h3 className="font-semibold">Referring Doctor</h3>
          <p>{prefill.referringDoctor?.name}</p>
          <p>{prefill.referringDoctor?.qualification}</p>
          <p>{prefill.referringDoctor?.department}</p>
        </div>
      </div>

      {/* Referred To */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        <Input {...form.register('referredToName')} placeholder="Refer To *" />
        <Input
          {...form.register('referredToSpeciality')}
          placeholder="Speciality"
        />
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        <Input {...form.register('referredToAddress')} placeholder="Address" />
        <Input {...form.register('referredToPhone')} placeholder="Phone" />
      </div>

      {Array.isArray(prefill.diagnosisList) &&
        prefill.diagnosisList.length > 0 && (
          <div className="bg-white p-3 border rounded mt-4">
            <h3 className="font-semibold mb-2">Diagnosis History</h3>

            <table className="w-full text-sm border">
              <thead className="bg-gray-200">
                <tr>
                  <th className="p-2 border">Symptoms</th>
                  <th className="p-2 border">Diagnosis</th>
                  <th className="p-2 border">Notes</th>
                  <th className="p-2 border">Action</th>
                </tr>
              </thead>
              <tbody>
                {prefill.diagnosisList.map((item: any, idx: number) => (
                  <tr key={idx}>
                    <td className="p-2 border max-w-[25px] truncate">
                      {item.symptoms}
                    </td>
                    <td className="p-2 border max-w-[25px] truncate">
                      {item.diagnosis}
                    </td>
                    <td className="p-2 border max-w-[25px] truncate">
                      {item.notes || '-'}
                    </td>
                    {/* Action Column */}
                    <td className="p-2 border text-center">
                      <button
                        className="px-3 py-1 bg-blue-600 text-white rounded text-xs hover:bg-blue-700"
                        onClick={() => console.log('View', item.id)}
                      >
                        View
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}

      {/* Vitals */}
      {Array.isArray(prefill.vitalsList) && prefill.vitalsList.length > 0 && (
        <div className="bg-white p-3 border rounded mt-4">
          <h3 className="font-semibold mb-2">Vitals History</h3>

          <div className="overflow-x-auto">
            <table className="w-full text-sm border min-w-[900px]">
              <thead className="bg-gray-200">
                <tr>
                  <th className="p-2 border">Body Temp</th>
                  <th className="p-2 border">Blood Pressure</th>
                  <th className="p-2 border">Heart Rate</th>
                  <th className="p-2 border">Weight</th>
                  <th className="p-2 border">Height</th>
                  <th className="p-2 border">BMI</th>
                  <th className="p-2 border">Resp Rate</th>
                  <th className="p-2 border">SpO₂</th>
                  <th className="p-2 border">Reading Date & Time</th>
                  <th className="p-2 border">Action</th>
                </tr>
              </thead>

              <tbody>
                {prefill.vitalsList.map((item: any, idx: number) => {
                  const weight = Number(item.weight); // kg
                  const heightCm = Number(item.height); // cm
                  const heightM = heightCm / 100; // convert to meters
                  const bmi =
                    heightM > 0
                      ? (weight / (heightM * heightM)).toFixed(2)
                      : '-';

                  // BMI Category
                  let bmiStatus = '';
                  const bmiVal = Number(bmi);
                  if (bmiVal < 18.5) bmiStatus = '(Underweight)';
                  else if (bmiVal < 24.9) bmiStatus = '(Normal)';
                  else if (bmiVal < 29.9) bmiStatus = '(Overweight)';
                  else bmiStatus = '(Obesity)';

                  // Date format
                  const formattedDate = new Date(
                    item.created_at,
                  ).toLocaleString('en-US', {
                    weekday: 'short',
                    year: 'numeric',
                    month: 'short',
                    day: 'numeric',
                    hour: '2-digit',
                    minute: '2-digit',
                    second: '2-digit',
                  });

                  return (
                    <tr key={idx} className="even:bg-gray-50">
                      <td className="p-2 border">{item.body_temperature} °C</td>
                      <td className="p-2 border">
                        {item.systolic}/{item.diastolic} mmHg
                      </td>
                      <td className="p-2 border">{item.heartRate} BPM</td>
                      <td className="p-2 border">{item.weight} Kg</td>
                      <td className="p-2 border">{item.height} Cm</td>

                      {/* BMI with category */}
                      <td className="p-2 border">
                        {bmi}{' '}
                        <span className="text-xs text-gray-500">
                          {bmiStatus}
                        </span>
                      </td>

                      <td className="p-2 border">{item.respiratory_rate}</td>
                      <td className="p-2 border">{item.oxygen_saturation}</td>

                      {/* Formatted Date */}
                      <td className="p-2 border whitespace-nowrap">
                        {formattedDate}
                      </td>

                      {/* Action Column */}
                      <td className="p-2 border text-center">
                        <button
                          className="px-3 py-1 bg-blue-600 text-white rounded text-xs hover:bg-blue-700"
                          onClick={() => console.log('View', item.id)}
                        >
                          View
                        </button>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </div>
      )}

      <Textarea
        {...form.register('detailedDescription')}
        rows={6}
        placeholder="Detailed Description"
      />
      <Textarea
        {...form.register('notes')}
        rows={4}
        placeholder="Extra Notes"
      />

      <div className="flex justify-end gap-3">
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
