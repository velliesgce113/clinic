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
import { PDFViewer } from '@react-pdf/renderer';
import { z } from 'zod';

export type PatientFormType = z.infer<typeof MedicalCertificateFormSchema>;

export const MedicalCertificateForm = () => {
  const [loading, setLoading] = useState(false);
  const params = useParams();
  const appointmentId = Number(params?.id);
  const [patientId, setPatientId] = useState('');
  const [doctorId, setDoctorId] = useState('');
  const [showPreview, setShowPreview] = useState(false);
  const [previewData, setPreviewData] = useState<any>(null);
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
        const diagnosisText = appointment.medical[0].diagnosis
          .map((d: any) => d.diagnosis)
          .join("\n\n");
        form.setValue('sickness', diagnosisText);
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
      link.download = `medical-certificate_${data.patient_name || 'patient'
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

    const totalRestDays =
      values.rest_from && values.rest_to
        ? Math.ceil(
          (new Date(values.rest_to).getTime() -
            new Date(values.rest_from).getTime()) /
          (1000 * 60 * 60 * 24),
        ) + 1
        : 0;
    const icNo = String(patientId).padStart(10, '0');
    const res = await createMedicalCertificate({
      ...values,
      appointment_id: appointmentId,
      patient_id: patientId,
      doctor_id: doctorId,
      rest_from: new Date(values.rest_from),
      rest_to: new Date(values.rest_to),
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

  const handlePreview: SubmitHandler<
    z.infer<typeof MedicalCertificateFormSchema>
  > = async (values) => {
    const totalRestDays =
      values.rest_from && values.rest_to
        ? Math.ceil(
          (new Date(values.rest_to).getTime() -
            new Date(values.rest_from).getTime()) /
          (1000 * 60 * 60 * 24),
        ) + 1
        : 0;
    const icNo = String(patientId).padStart(10, '0');
    const pdfData = {
      ...values,
      doctorDetails,
      icNo,
      totalRestDays,
    };

    setPreviewData(pdfData);
    setShowPreview(true);
  };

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
                placeholder="Vellies"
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
                class="h-[300px]"
              />
              <CustomInput
                type="textarea"
                control={form.control}
                name="description"
                label="Doctor's description"
                placeholder="Enter description here ..."
                class="h-[300px]"
              />
            </div>

            <div className="flex justify-end pt-4 gap-3">
              <Button
                type="button"
                variant="secondary"
                onClick={form.handleSubmit(handlePreview)}
              >
                Preview
              </Button>

              <Button type="submit">Generate & Download </Button>
            </div>
          </form>
        </Form>
      </div>

      {showPreview && (
        <div className="mt-10 border p-4 shadow max-w-[800px]">
          <PDFViewer width="100%" height="900">
            <MedicalCertificatePDF data={previewData} />
          </PDFViewer>
        </div>
      )}
    </div>
  );
};
