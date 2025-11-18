'use client';

import { useForm } from 'react-hook-form';
import {
  Form,
  FormField,
  FormItem,
  FormLabel,
  FormControl,
} from '@/components/ui/form';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';

// export default function MedicalCertificate() {
  export const MedicalCertificateForm = () => {
  const form = useForm({
    defaultValues: {
      patient_name: '',
      age: '',
      gender: '',
      doctor_name: '',
      diagnosis: '',
      advice: '',
      rest_from: '',
      rest_to: '',
      issued_date: '',
    },
  });

  const { watch } = form;

  // Watching values for live preview
  const patient_name = watch('patient_name');
  const age = watch('age');
  const gender = watch('gender');
  const doctor_name = watch('doctor_name');
  const diagnosis = watch('diagnosis');
  const advice = watch('advice');
  const rest_from = watch('rest_from');
  const rest_to = watch('rest_to');
  const issued_date = watch('issued_date');

  return (
    <div className="grid grid-cols-1 gap-8">
      {/* ------------------- LEFT: FORM ------------------- */}
      <div className="border rounded p-5 bg-white shadow-sm">
        <h2 className="text-xl font-bold mb-4 border-b pb-2">
          Medical Certificate Form
        </h2>

        <Form {...form}>
          <form className="space-y-4">
            {/* Patient Name */}
            <FormField
              control={form.control}
              name="patient_name"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Patient Name</FormLabel>
                  <FormControl>
                    <Input {...field} placeholder="Enter patient name" />
                  </FormControl>
                </FormItem>
              )}
            />

            {/* Age */}
            <FormField
              control={form.control}
              name="age"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Age</FormLabel>
                  <FormControl>
                    <Input {...field} placeholder="Age" type="number" />
                  </FormControl>
                </FormItem>
              )}
            />

            {/* Gender */}
            <FormField
              control={form.control}
              name="gender"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Gender</FormLabel>
                  <FormControl>
                    <Input {...field} placeholder="Male / Female" />
                  </FormControl>
                </FormItem>
              )}
            />

            {/* Doctor Name */}
            <FormField
              control={form.control}
              name="doctor_name"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Doctor Name</FormLabel>
                  <FormControl>
                    <Input {...field} placeholder="Dr. John Doe" />
                  </FormControl>
                </FormItem>
              )}
            />

            {/* Diagnosis */}
            <FormField
              control={form.control}
              name="diagnosis"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Diagnosis</FormLabel>
                  <FormControl>
                    <Textarea {...field} placeholder="Enter diagnosis" />
                  </FormControl>
                </FormItem>
              )}
            />

            {/* Advice */}
            <FormField
              control={form.control}
              name="advice"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Doctor's Advice</FormLabel>
                  <FormControl>
                    <Textarea {...field} placeholder="Enter advice" />
                  </FormControl>
                </FormItem>
              )}
            />

            {/* Rest From */}
            <FormField
              control={form.control}
              name="rest_from"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Rest From (Date)</FormLabel>
                  <FormControl>
                    <Input {...field} type="date" />
                  </FormControl>
                </FormItem>
              )}
            />

            {/* Rest To */}
            <FormField
              control={form.control}
              name="rest_to"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Rest To (Date)</FormLabel>
                  <FormControl>
                    <Input {...field} type="date" />
                  </FormControl>
                </FormItem>
              )}
            />

            {/* Issued Date */}
            <FormField
              control={form.control}
              name="issued_date"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Issued Date</FormLabel>
                  <FormControl>
                    <Input {...field} type="date" />
                  </FormControl>
                </FormItem>
              )}
            />
          </form>
        </Form>
      </div>

      {/* ------------------- RIGHT: LIVE PREVIEW ------------------- */}
      <div className="border rounded p-6 bg-gray-50 shadow-sm">
        <h2 className="text-2xl font-bold text-center mb-4 uppercase">
          Medical Certificate
        </h2>

        <div className="space-y-3 text-[15px] leading-relaxed">
          <p>
            This is to certify that{' '}
            <span className="font-semibold">{patient_name || '_________'}</span>{' '}
            aged <span className="font-semibold">{age || '__'}</span> years,
            gender <span className="font-semibold">{gender || '___'}</span> was
            examined by me.
          </p>

          <p>
            The patient is suffering from:{' '}
            <span className="font-semibold">
              {diagnosis || '_________________________________'}
            </span>
          </p>

          <p>
            I advised the patient:{' '}
            <span className="font-semibold">
              {advice || '_________________________________'}
            </span>
          </p>

          <p>
            The patient is advised rest from{' '}
            <span className="font-semibold">{rest_from || '____'}</span> to{' '}
            <span className="font-semibold">{rest_to || '____'}</span>.
          </p>

          <p className="mt-5">
            Issued on:{' '}
            <span className="font-semibold">{issued_date || '__________'}</span>
          </p>

          <p className="text-right mt-10 font-semibold">
            {doctor_name || 'Doctor Signature'}
          </p>
        </div>
      </div>
    </div>
  );
}
