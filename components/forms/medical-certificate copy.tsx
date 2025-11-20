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
  const [doctorDetails, setDoctorDetails] = useState<any>({
    name: '',
    specialization: '',
    phone: '',
    department: '',
  });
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
  const icNo = String(patientId).padStart(10, '0');
  // const gender = watch('gender');
  // const doctor_name = watch('doctor_name');
  const sickness = watch('sickness');
  const description = watch('description');
  const rest_from = watch('rest_from');
  const rest_to = watch('rest_to');
  const issued_date = watch('issued_date');
  const totalRestDays =
    rest_from && rest_to
      ? Math.ceil(
          (new Date(rest_to).getTime() - new Date(rest_from).getTime()) /
            (1000 * 60 * 60 * 24),
        ) + 1
      : 0;

  useEffect(() => {
    if (!appointmentId) return;

    const loadData = async () => {
      try {
        setLoading(true);

        const appointment: any = await getAppointmentDetails(appointmentId);

        const patient: any = appointment?.patient;
        const doctor = appointment?.doctor;
        setDoctorDetails(doctor);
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
      router.push(`/record/appointments/${appointmentId}?cat=charts`);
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

    await downloadPdfBlob({ ...values, doctorDetails, icNo, totalRestDays });
    setLoading(false);

    if (res?.success) {
      toast.success(res.msg);
      form.reset();
      router.refresh();
    } else {
      toast.error('Failed to save medical certificate');
    }
  };
  // let doctor_signature_url = '/4.png';

  // console.log(doctorDetails);
  return (
    <div className="grid grid-cols-1 gap-8 ">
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
              {/* <CustomInput
                type="input"
                control={form.control}
                name="age"
                placeholder="24"
                label="Age"
                disabled
              /> */}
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
                label="Doctor Name (Dr.)"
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
      {doctorDetails && (
        <div className="border rounded p-6 shadow-sm max-w-[794px]">
          {/* Header */}
          <div className="mb-10">
            <Image
              src={'/certificate_header.png'}
              width={220}
              height={60}
              alt="Certificate Header"
              className="w-full h-full"
            />
          </div>

          <h2 className="text-2xl font-bold text-center mb-4 uppercase">
            Medical Certificate
          </h2>

          <div className="space-y-3 text-[15px] leading-relaxed">
            {/* Date */}
            <div className="my-10 flex justify-end">
              <div className="flex flex-col items-end">
                <p className="mt-5">
                  Date / Tarikh:{' '}
                  <span className="font-semibold">
                    {issued_date || '__________'}
                  </span>
                </p>
              </div>
            </div>

            {/* Certificate Text (Your Version) */}

            <p className="flex items-center gap-2">
              <span>This is to certify that </span>

              <span className="flex-1 border-b border-black  font-semibold">
                {patient_name || '\u00A0'}
              </span>
            </p>

            <p className="flex items-center gap-2">
              <span>of </span>

              <span className="flex-1 border-b border-black  font-semibold">
                {icNo || '\u00A0'}
              </span>
            </p>

            <p className="flex items-center gap-2">
              <span>will be</span>

              <span className="flex-1 border-b border-black  font-semibold">
                {sickness || '\u00A0'}
              </span>
            </p>

            <p className="flex items-center gap-2">
              <span>for</span>

              <span className="flex-1 border-b border-black  font-semibold">
                {totalRestDays + " day's" || '\u00A0'}
              </span>
            </p>

            <p className="flex items-center gap-2">
              <span>From</span>

              <span className="flex-1 border-b border-black  font-semibold">
                {rest_from || '\u00A0'}
              </span>
              <span>to</span>
              <span className="flex-1 border-b border-black  font-semibold">
                {rest_to || '\u00A0'}
              </span>
            </p>

            <p className="flex items-center gap-2">
              <span>Doctor on duty </span>

              <span className="flex-1 border-b border-black  font-semibold">
                Dr.{doctorDetails?.name || '\u00A0'}
              </span>
            </p>
            <p className="flex items-center gap-2">
              <span>Details</span>

              <span className="flex-1 border-b border-black font-semibold">
                {description || '\u00A0'}
              </span>
            </p>

            {/* Signature Block */}
            <div className="pt-32 font-semibold flex justify-end">
              <div className="flex flex-col items-end">
                <p>______________________________</p>

                <span className="mt-2 text-right block w-full">
                  <p>Name: Dr.{doctorDetails?.name}</p>
                  <p>Department: {doctorDetails?.details?.department}</p>
                  <p>
                    Specialization: {doctorDetails?.details?.specialization}
                  </p>
                  <p>Phone: {doctorDetails?.details?.phone}</p>
                </span>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
