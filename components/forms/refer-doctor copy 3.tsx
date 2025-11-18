'use client';

import React, { useEffect, useState } from 'react';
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

/**
 * Schema — diagnosis & vitals are arrays of IDs (numbers)
 */
const referSchema = z.object({
  referredToName: z.string().min(1, 'Referred-to doctor/hospital is required'),
  referredToSpeciality: z.string().optional(),
  referredToAddress: z.string().optional(),
  referredToPhone: z.string().optional(),

  // Keep symptoms as optional text if you still want free-text
  symptoms: z.string().optional(),

  // IMPORTANT: arrays of IDs (only id stored)
  diagnosis: z.array(z.number()).optional(),
  vitals: z.array(z.number()).optional(),

  notes: z.string().optional(),
  detailedDescription: z.string().optional(),
});

type ReferForm = z.infer<typeof referSchema>;

export const ReferDoctorForm = () => {
  const params = useParams();
  const query = useSearchParams();
  const appointmentId = Number(params?.id);

  const [loading, setLoading] = useState(false);
  const [prefill, setPrefill] = useState<any>({
    patient: {},
    referringDoctor: {},
    hospital: {},
    diagnosisList: [],
    vitalsList: [],
  });

  const form = useForm<ReferForm>({
    resolver: zodResolver(referSchema),
    defaultValues: {
      referredToName: '',
      referredToSpeciality: '',
      referredToAddress: '',
      referredToPhone: '',
      symptoms: '',
      diagnosis: [],
      notes: '',
      detailedDescription: '',
      vitals: [],
    },
  });

  // When prefill changes, reset only the textual fields (we keep selected ids)
  useEffect(() => {
    form.reset({
      ...form.getValues(), // preserve selected ids
      symptoms: prefill?.symptoms || form.getValues('symptoms') || '',
    });
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [prefill]); // only run when prefill updates

  // Load appointment, diagnosis list and vitals list
  useEffect(() => {
    if (!appointmentId) return;

    const loadData = async () => {
      try {
        setLoading(true);

        const appointment: any = await getAppointmentDetails(appointmentId);
        const medicalId = Number(appointment?.medical?.[0]?.id);

        const diagnosis = await getDiagnosisByAppointment(medicalId);
        const vitals = await getVitalsByAppointment(medicalId);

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
          diagnosisList: Array.isArray(diagnosis) ? diagnosis : [],
          vitalsList: Array.isArray(vitals) ? vitals : [],
        });
      } catch (err) {
        console.error(err);
        toast.error('Failed to load appointment data');
      } finally {
        setLoading(false);
      }
    };

    loadData();
  }, [appointmentId]);

  // Helpers: add/remove IDs (Diagnosis)
  const addDiagnosis = (id: number) => {
    const current = form.getValues('diagnosis') || [];
    if (!current.includes(id)) {
      form.setValue('diagnosis', [...current, id], {
        shouldDirty: true,
        shouldValidate: true,
      });
      toast.success('Diagnosis added');
    } else {
      toast('Already added');
    }
  };

  const removeDiagnosis = (id: number) => {
    const current = form.getValues('diagnosis') || [];
    form.setValue(
      'diagnosis',
      current.filter((x) => x !== id),
      { shouldDirty: true, shouldValidate: true },
    );
    toast.success('Diagnosis removed');
  };

  // Helpers: add/remove IDs (Vitals)
  const addVitals = (id: number) => {
    const current = form.getValues('vitals') || [];
    if (!current.includes(id)) {
      form.setValue('vitals', [...current, id], {
        shouldDirty: true,
        shouldValidate: true,
      });
      toast.success('Vitals added');
    } else {
      toast('Already added');
    }
  };

  const removeVitals = (id: number) => {
    const current = form.getValues('vitals') || [];
    form.setValue(
      'vitals',
      current.filter((x) => x !== id),
      { shouldDirty: true, shouldValidate: true },
    );
    toast.success('Vitals removed');
  };

  const onSubmit = async (values: ReferForm) => {
    try {
      setLoading(true);

      const dbPayload = {
        hospital: prefill.hospital,
        referringDoctor: prefill.referringDoctor, // stored as object snapshot
        patient: prefill.patient,
        referredTo: {
          name: values.referredToName,
          speciality: values.referredToSpeciality,
          address: values.referredToAddress,
          phone: values.referredToPhone,
        },
        // only ids
        diagnosis: values.diagnosis || [],
        vitals: values.vitals || [],

        detailedDescription: values.detailedDescription,
        extraNotes: values.notes,
        date: new Date(),
      };

      console.log({ dbPayload });

      // Persist to DB (uncomment and update route if you have it)
      // await fetch('/api/referral', {
      //   method: 'POST',
      //   headers: { 'Content-Type': 'application/json' },
      //   body: JSON.stringify(dbPayload),
      // });

      // Generate PDF (optional - uncomment if needed)
      // const pdfPayload = { ...dbPayload, date: new Date().toLocaleDateString() };
      // const blob = await pdf(<ReferralLetterPDF payload={pdfPayload} />).toBlob();
      // const url = URL.createObjectURL(blob);
      // const a = document.createElement('a');
      // a.href = url;
      // a.download = `referral_${prefill.patient?.name || 'patient'}_${Date.now()}.pdf`;
      // a.click();
      // URL.revokeObjectURL(url);

      toast.success('Referral processed (payload logged in console)');
    } catch (err) {
      console.error(err);
      toast.error('Failed to submit referral');
    } finally {
      setLoading(false);
    }
  };

  // Helper watchers for UI highlight
  const selectedDiagnosisIds = form.watch('diagnosis') || [];
  const selectedVitalsIds = form.watch('vitals') || [];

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

      {/* Selected Diagnosis IDs (tags) */}
      {selectedDiagnosisIds.length > 0 && (
        <div className="flex flex-wrap gap-2 mt-2">
          {selectedDiagnosisIds.map((id: number) => (
            <div
              key={id}
              className="flex items-center gap-2 px-2 py-1 bg-blue-50 text-blue-700 rounded text-xs"
            >
              <span>Diagnosis ID: {id}</span>
              <button
                type="button"
                onClick={() => removeDiagnosis(id)}
                className="text-red-500 text-xs"
              >
                Remove
              </button>
            </div>
          ))}
        </div>
      )}

      {/* Diagnosis History Table */}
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
                {prefill.diagnosisList.map((item: any) => {
                  const added = selectedDiagnosisIds.includes(item.id);
                  return (
                    <tr
                      key={item.id}
                      className={`${
                        added ? 'border-l-4 border-green-500 bg-green-50' : ''
                      }`}
                    >
                      <td className="p-2 border max-w-[25px] truncate">
                        {item.symptoms}
                      </td>
                      <td className="p-2 border max-w-[25px] truncate">
                        {item.diagnosis}
                      </td>
                      <td className="p-2 border max-w-[25px] truncate">
                        {item.notes || '-'}
                      </td>
                      <td className="p-2 border text-center">
                        {!added ? (
                          <button
                            type="button"
                            className="px-3 py-1 bg-green-600 text-white rounded text-xs hover:bg-green-700"
                            onClick={() => addDiagnosis(item.id)}
                          >
                            Add
                          </button>
                        ) : (
                          <button
                            type="button"
                            className="px-3 py-1 bg-red-600 text-white rounded text-xs hover:bg-red-700"
                            onClick={() => removeDiagnosis(item.id)}
                          >
                            Remove
                          </button>
                        )}
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}

      {/* Selected Vitals IDs (tags) */}
      {selectedVitalsIds.length > 0 && (
        <div className="flex flex-wrap gap-2 mt-2">
          {selectedVitalsIds.map((id: number) => (
            <div
              key={id}
              className="flex items-center gap-2 px-2 py-1 bg-purple-50 text-purple-700 rounded text-xs"
            >
              <span>Vitals ID: {id}</span>
              <button
                type="button"
                onClick={() => removeVitals(id)}
                className="text-red-500 text-xs"
              >
                Remove
              </button>
            </div>
          ))}
        </div>
      )}

      {/* Vitals History Table */}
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
                {prefill.vitalsList.map((item: any) => {
                  const added = selectedVitalsIds.includes(item.id);
                  const weight = Number(item.weight || 0);
                  const heightCm = Number(item.height || 0);
                  const heightM = heightCm / 100;
                  const bmi =
                    heightM > 0
                      ? (weight / (heightM * heightM)).toFixed(2)
                      : '-';

                  const formattedDate = item.created_at
                    ? new Date(item.created_at).toLocaleString('en-US', {
                        weekday: 'short',
                        year: 'numeric',
                        month: 'short',
                        day: 'numeric',
                        hour: '2-digit',
                        minute: '2-digit',
                        second: '2-digit',
                      })
                    : '-';

                  return (
                    <tr
                      key={item.id}
                      className={`${
                        added ? 'border-l-4 border-green-500 bg-green-50' : ''
                      }`}
                    >
                      <td className="p-2 border">{item.body_temperature} °C</td>
                      <td className="p-2 border">
                        {item.systolic}/{item.diastolic} mmHg
                      </td>
                      <td className="p-2 border">{item.heartRate} BPM</td>
                      <td className="p-2 border">{item.weight} Kg</td>
                      <td className="p-2 border">{item.height} Cm</td>
                      <td className="p-2 border">
                        {bmi} <span className="text-xs text-gray-500"></span>
                      </td>
                      <td className="p-2 border">{item.respiratory_rate}</td>
                      <td className="p-2 border">{item.oxygen_saturation}</td>
                      <td className="p-2 border whitespace-nowrap">
                        {formattedDate}
                      </td>

                      <td className="p-2 border text-center">
                        {!added ? (
                          <button
                            type="button"
                            className="px-3 py-1 bg-green-600 text-white rounded text-xs hover:bg-green-700"
                            onClick={() => addVitals(item.id)}
                          >
                            Add
                          </button>
                        ) : (
                          <button
                            type="button"
                            className="px-3 py-1 bg-red-600 text-white rounded text-xs hover:bg-red-700"
                            onClick={() => removeVitals(item.id)}
                          >
                            Remove
                          </button>
                        )}
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* Description + Notes */}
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
          {loading ? 'Processing...' : 'Create Referral'}
        </Button>
      </div>
    </form>
  );
};
