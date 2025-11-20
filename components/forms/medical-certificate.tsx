'use client';

import React, { useState, useEffect } from 'react';
import { Form } from '@/components/ui/form';
import { Button } from '@/components/ui/button';
import { SubmitHandler, useForm } from 'react-hook-form';
import { useRouter } from 'next/navigation';
import {
  getAppointmentDetails,
  createMedicalCertificate,
} from '@/app/actions/certificates';
import { useParams } from 'next/navigation';
import { toast } from 'sonner';
import { format } from 'date-fns';
import { CustomInput } from '../custom-inputs';
import { pdf } from '@react-pdf/renderer';
import MedicalCertificatePDF from '@/components/pdf/MedicalCertificatePDF';
import { MedicalCertificateFormSchema } from '@/lib/schema';
import { zodResolver } from '@hookform/resolvers/zod';
import { sendMedicalCertificateFormEmail } from '@/lib/mailer';
import Image from 'next/image';
import { z } from 'zod';

export type PatientFormType = z.infer<typeof MedicalCertificateFormSchema>;

export const MedicalCertificateForm = () => {
  const [loading, setLoading] = useState(false);
  const params = useParams();
  const appointmentId = Number(params?.id);
  const [patientId, setPatientId] = useState('');
  const [doctorId, setDoctorId] = useState('');
  const router = useRouter();
  const form = useForm<z.infer<typeof MedicalCertificateFormSchema>>({
    resolver: zodResolver(MedicalCertificateFormSchema),
    defaultValues: {
      patient_name: '',
      age: '',
      gender: '',
      email: '',
      doctor_name: '',
      sickness: '',
      specialization: '',
      description: '',
      rest_from: '',
      rest_to: '',
      issued_date: format(new Date(), 'dd-MMM-yyyy'),
    },
  });

  const { watch } = form;

  // Watching values for live preview
  const patient_name = watch('patient_name');
  const age = watch('age');
  const gender = watch('gender');
  const doctor_name = watch('doctor_name');
  const sickness = watch('sickness');
  const description = watch('description');
  const rest_from = watch('rest_from');
  const rest_to = watch('rest_to');
  const issued_date = watch('issued_date');

  useEffect(() => {
    if (!appointmentId) return;

    const loadData = async () => {
      try {
        setLoading(true);

        const appointment: any = await getAppointmentDetails(appointmentId);

        const patient: any = appointment?.patient;
        const doctor = appointment?.doctor;
        setPatientId(patient?.id);
        setDoctorId(doctor?.id);
        form.setValue(
          'patient_name',
          patient?.first_name + ' ' + patient?.last_name,
        );
        if (patient?.date_of_birth) {
          const age = calculateAge(patient.date_of_birth);
          form.setValue('age', age.toString());
        }
        form.setValue('gender', patient?.gender);
        form.setValue('email', patient?.email);
        form.setValue('doctor_name', doctor?.name);
        form.setValue('specialization', doctor?.details?.specialization);
      } catch (err) {
        console.error(err);
        toast.error('Failed to load appointment data');
      } finally {
        setLoading(false);
      }
    };

    loadData();
  }, [appointmentId]);

  const calculateAge = (dob: any) => {
    const birthDate = new Date(dob);
    const today = new Date();

    let age = today.getFullYear() - birthDate.getFullYear();
    const monthDiff = today.getMonth() - birthDate.getMonth();

    if (
      monthDiff < 0 ||
      (monthDiff === 0 && today.getDate() < birthDate.getDate())
    ) {
      age--;
    }

    return age;
  };

  const downloadPdfBlob = async (data: any) => {
    try {
      const blob = await pdf(<MedicalCertificatePDF data={data} />).toBlob();
      const base64 = await new Promise<string>((resolve, reject) => {
        const reader = new FileReader();
        reader.onloadend = () => resolve(reader.result as string);
        reader.onerror = reject;
        reader.readAsDataURL(blob);
      });

      const link = document.createElement('a');
      link.href = URL.createObjectURL(blob);
      link.download = `medical-certificate_${
        data.patient_name || 'patient'
      }_${Date.now()}.pdf`;
      link.click();
      URL.revokeObjectURL(link.href);
      let mailData = {
        pdfBase64: base64,
        data,
      };
      // await sendMedicalCertificateFormEmail(mailData);
    } catch (err) {
      console.error('PDF generation failed', err);
      toast.error('Failed to generate PDF');
    }
  };

  const onSubmit: SubmitHandler<
    z.infer<typeof MedicalCertificateFormSchema>
  > = async (values) => {
    setLoading(true);

    const res = await createMedicalCertificate({
      ...values,
      appointment_id: appointmentId,
      patient_id: patientId,
      doctor_id: doctorId,
      rest_from: new Date(rest_from),
      rest_to: new Date(rest_to),
    });

    await downloadPdfBlob(values);
    setLoading(false);

    if (res?.success) {
      toast.success(res.msg);
      // form.reset();
      // router.refresh();
    } else {
      toast.error('Failed to save medical certificate');
    }
  };
  let doctor_signature_url = '/4.png';
  return (
    <div className="grid grid-cols-1 gap-8">
      {/* ------------------- LEFT: FORM ------------------- */}
      <div className="">
        <h2 className="text-xl font-bold mb-4 border-b pb-2">
          Medical Certificate Form
        </h2>

        <Form {...form}>
          <form
            onSubmit={form.handleSubmit(onSubmit)}
            className="space-y-2 mt-5 2xl:mt-10"
          >
            <div className="flex items-center gap-2">
              <CustomInput
                type="input"
                control={form.control}
                name="patient_name"
                placeholder="John"
                label="Patient Name"
                disabled
              />
              <CustomInput
                type="input"
                control={form.control}
                name="email"
                placeholder="vellies@gamil.com"
                label="Patient Email"
                disabled
              />
              <CustomInput
                type="input"
                control={form.control}
                name="age"
                placeholder="24"
                label="Age"
                disabled
              />
              <CustomInput
                type="input"
                control={form.control}
                name="gender"
                placeholder="male"
                label="Gender"
                disabled
              />
            </div>
            <div className="flex items-center gap-2">
              <CustomInput
                type="input"
                control={form.control}
                name="doctor_name"
                placeholder="Dr.Vellies"
                label="Doctor Name"
                disabled
              />
              <CustomInput
                type="input"
                control={form.control}
                name="rest_from"
                placeholder="01-05-2000"
                label="Rest From (Date)"
                inputType="date"
                min={new Date().toISOString().split('T')[0]} //Maximum today select
              />

              {/* Rest To */}
              <CustomInput
                type="input"
                control={form.control}
                name="rest_to"
                placeholder="01-05-2000"
                label="Rest To (Date)"
                inputType="date"
                min={new Date().toISOString().split('T')[0]} //Maximum today select
              />
            </div>
            <div className="flex items-center gap-2">
              <CustomInput
                type="textarea"
                control={form.control}
                name="sickness"
                label="Sickness"
                placeholder="Enter sickness here ..."
              />
              <CustomInput
                type="textarea"
                control={form.control}
                name="description"
                label="Doctor's description"
                placeholder="Enter description here ..."
              />
            </div>

            <Button
              disabled={loading}
              type="submit"
              className="w-full md:w-fit px-6"
            >
              Generate & Download{' '}
              {/* {type === 'create' ? 'Submit' : 'Update'} */}
            </Button>
          </form>
        </Form>
      </div>

      {/* ------------------- RIGHT: LIVE PREVIEW ------------------- */}

      <div className="border rounded p-6 bg-gray-50 shadow-sm">
        {/* <h2 className="text-2xl font-bold text-center mb-4 uppercase">
          Medical Certificate - Preview
        </h2> */}
        <div className="mb-10">
          <Image
            src={'/certificate_header.png'}
            width={220}
            height={60}
            alt="Doctor Signature"
            className="w-full h-full "
          />
        </div>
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
              {sickness || '_________________________________'}
            </span>
          </p>

          <p>
            I advised the patient:{' '}
            <span className="font-semibold">
              {description || '_________________________________'}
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

          {/* <Image
            src={doctor_signature_url}
            width={100}
            height={100}
            alt="Doctor"
            className="w-full h-full object-cover"
          /> */}
          <div className="mt-10 font-semibold flex justify-end">
            <div className="flex flex-col items-end">
              {/* Signature Image */}
              <div className="w-[100px] h-[60px]">
                <Image
                  src={doctor_signature_url}
                  width={220}
                  height={60}
                  alt="Doctor Signature"
                  className="w-full h-full "
                />
              </div>

              {/* Doctor Name */}
              <span className="mt-2 text-right block w-full">
                {/* Doctor Signature */}
                Dr. {doctor_name || 'Doctor Signature'}
              </span>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
