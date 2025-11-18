'use client';

import React, { useState, useEffect } from 'react';
import { pdf } from '@react-pdf/renderer';
import MedicalCertificatePDF from '@/components/pdf/MedicalCertificatePDF';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import { Button } from '@/components/ui/button';
import { toast } from 'sonner';
import {
  getAppointmentDetails,
  getDiagnosisByAppointment,
  getVitalsByAppointment,
  createNewReferralLetter,
} from '@/app/actions/refer-doctor';
import { useParams } from 'next/navigation';

/**
 * MedicalCertificateForm
 * - Top: form inputs
 * - Bottom: live preview
 * - Generate button: saves (optional) + auto-download PDF
 *
 * NOTE:
 * - If you want to persist in DB, uncomment the fetch() call in submitAndSave()
 *   and implement an API route such as /api/medical-certificate.
 */

// export default function MedicalCertificateForm() {
export const MedicalCertificateForm = () => {
  const [loading, setLoading] = useState(false);
  const params = useParams();
  const appointmentId = Number(params?.id);

  const [form, setForm] = useState({
    // patient info
    patientName: '',
    patientId: '',
    gender: '',
    dob: '',
    phone: '',
    address: '',

    // certificate
    sickness: '',
    description: '',
    restFrom: '',
    restTo: '',
    fitnessDate: '',
    notes: '',

    // doctor
    doctorName: '',
    department: '',
    specialization: '',
    doctorPhone: '',
  });

  // helper to update form fields
  const handleChange = (
    e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>,
  ) => {
    setForm((prev) => ({ ...prev, [e.target.name]: e.target.value }));
  };

  // optional: populate some defaults (for dev/demo)
  useEffect(() => {
    if (!appointmentId) return;

    const loadData = async () => {
      try {
        setLoading(true);

        const appointment: any = await getAppointmentDetails(appointmentId);

        console.log({ appointment });
        const patient = appointment?.patient;
        const doctor = appointment?.doctor;

  setValue('patientName', appointment?.patient?.name);
  setValue('patientAge', appointment?.patient?.age);
  setValue('doctorName', appointment?.doctor?.name);
  setValue('doctorSpecialization', appointment?.doctor?.specialization);

        // const medicalId = Number(appointment?.medical?.[0]?.id);

        // const diagnosis = await getDiagnosisByAppointment(medicalId);
        // const vitals = await getVitalsByAppointment(medicalId);

        // setPrefill({
        //   patient: appointment.patient,
        //   referringDoctor: appointment.doctor,
        //   to_doctor_name: '',
        //   speciality: '',
        //   hospital_name: '',
        //   hospital_address: '',
        //   hospital_phone: '',
        //   diagnosisList: Array.isArray(diagnosis) ? diagnosis : [],
        //   vitalsList: Array.isArray(vitals) ? vitals : [],
        // });
      } catch (err) {
        console.error(err);
        toast.error('Failed to load appointment data');
      } finally {
        setLoading(false);
      }
    };

    loadData();
  }, [appointmentId]);

  const getPayloadForPdf = () => {
    // map fields to PDF prop shape
    return {
      patient: {
        id: form.patientId,
        name: form.patientName,
        dob: form.dob,
        gender: form.gender,
        phone: form.phone,
        address: form.address,
      },
      certificate: {
        sickness: form.sickness,
        description: form.description,
        restFrom: form.restFrom,
        restTo: form.restTo,
        fitnessDate: form.fitnessDate,
        notes: form.notes,
      },
      doctor: {
        name: form.doctorName,
        department: form.department,
        specialization: form.specialization,
        phone: form.doctorPhone,
      },
      generatedAt: new Date().toISOString(),
    };
  };

  const downloadPdfBlob = async (pdfData: any) => {
    try {
      const blob = await pdf(
        <MedicalCertificatePDF payload={pdfData} />,
      ).toBlob();
      const link = document.createElement('a');
      link.href = URL.createObjectURL(blob);
      link.download = `medical-certificate_${
        pdfData.patient?.name || 'patient'
      }_${Date.now()}.pdf`;
      link.click();
      URL.revokeObjectURL(link.href);
    } catch (err) {
      console.error('PDF generation failed', err);
      toast.error('Failed to generate PDF');
    }
  };

  const submitAndSave = async () => {
    // This function demonstrates:
    // 1) optional server save (commented)
    // 2) PDF generation + auto-download
    setLoading(true);
    try {
      const pdfData = getPayloadForPdf();

      // OPTIONAL: persist to DB
      // const resp = await fetch('/api/medical-certificate', {
      //   method: 'POST',
      //   headers: { 'Content-Type': 'application/json' },
      //   body: JSON.stringify({
      //     patientId: form.patientId,
      //     doctorId: 'currentDoctorId', // set logged in doctor id
      //     sickness: form.sickness,
      //     description: form.description,
      //     rest_from: form.restFrom,
      //     rest_to: form.restTo,
      //     fitness_date: form.fitnessDate,
      //     notes: form.notes,
      //   }),
      // });
      // const result = await resp.json();
      // if (!result?.success) throw new Error(result?.message || 'Save failed');

      // Generate + download PDF
      await downloadPdfBlob(pdfData);

      toast.success('Medical certificate generated and downloaded');
    } catch (err: any) {
      console.error(err);
      toast.error(err?.message || 'Something went wrong');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="max-w-5xl mx-auto space-y-8 p-4">
      {/* header */}
      <div className="flex items-center justify-between">
        <h2 className="text-2xl font-semibold">Medical Certificate</h2>
        <div className="text-sm text-gray-500">
          Live preview below — enter details and click Generate
        </div>
      </div>

      {/* form */}
      <div className="bg-white border rounded-lg p-6">
        <h3 className="font-medium mb-4">Patient Information</h3>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          <Input
            name="patientName"
            value={form.patientName}
            onChange={handleChange}
            placeholder="Patient Name"
          />
          <Input
            name="patientId"
            value={form.patientId}
            onChange={handleChange}
            placeholder="Patient ID"
          />
          <Input
            name="gender"
            value={form.gender}
            onChange={handleChange}
            placeholder="Gender"
          />
          {/* <Input
            name="dob"
            type="date"
            name="dob"
            value={form.dob}
            onChange={handleChange}
          /> */}
          <Input
            name="phone"
            value={form.phone}
            onChange={handleChange}
            placeholder="Phone"
          />
          <Input
            name="address"
            value={form.address}
            onChange={handleChange}
            placeholder="Address"
          />
        </div>

        <hr className="my-6" />

        <h3 className="font-medium mb-4">Certificate Details</h3>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <Input
            name="sickness"
            value={form.sickness}
            onChange={handleChange}
            placeholder="Sickness / Illness"
          />
          <Input
            name="fitnessDate"
            type="date"
            value={form.fitnessDate}
            onChange={handleChange}
          />
          <Textarea
            name="description"
            value={form.description}
            onChange={handleChange}
            placeholder="Diagnosis / Description"
          />
          <div className="grid grid-cols-2 gap-4">
            <Input
              name="restFrom"
              type="date"
              value={form.restFrom}
              onChange={handleChange}
            />
            <Input
              name="restTo"
              type="date"
              value={form.restTo}
              onChange={handleChange}
            />
          </div>
          <Textarea
            name="notes"
            value={form.notes}
            onChange={handleChange}
            placeholder="Notes (optional)"
          />
        </div>

        <hr className="my-6" />

        <h3 className="font-medium mb-4">Doctor Details</h3>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          <Input
            name="doctorName"
            value={form.doctorName}
            onChange={handleChange}
            placeholder="Doctor Name"
          />
          <Input
            name="department"
            value={form.department}
            onChange={handleChange}
            placeholder="Department"
          />
          <Input
            name="specialization"
            value={form.specialization}
            onChange={handleChange}
            placeholder="Specialization"
          />
          <Input
            name="doctorPhone"
            value={form.doctorPhone}
            onChange={handleChange}
            placeholder="Doctor Phone"
          />
        </div>

        <div className="flex justify-end mt-6 gap-3">
          <Button
            variant="outline"
            onClick={() => {
              setForm({
                patientName: '',
                patientId: '',
                gender: '',
                dob: '',
                phone: '',
                address: '',
                sickness: '',
                description: '',
                restFrom: '',
                restTo: '',
                fitnessDate: '',
                notes: '',
                doctorName: '',
                department: '',
                specialization: '',
                doctorPhone: '',
              });
              toast('Cleared');
            }}
          >
            Clear
          </Button>

          <Button onClick={submitAndSave} disabled={loading}>
            {loading ? 'Generating...' : 'Generate & Download'}
          </Button>
        </div>
      </div>

      {/* live preview */}
      <div className="bg-white border rounded-lg p-6">
        <div className="text-center mb-6">
          <h3 className="text-xl font-bold underline">MEDICAL CERTIFICATE</h3>
          <div className="text-sm text-gray-500 mt-1">
            This is a live preview — values will be used for the PDF
          </div>
        </div>

        {/* patient rows */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-2 mb-4">
          <div>
            <b>Patient:</b> {form.patientName || '__________'}
          </div>
          <div>
            <b>ID:</b> {form.patientId || '__________'}
          </div>
          <div>
            <b>Gender:</b> {form.gender || '__________'}
          </div>
          <div>
            <b>DOB:</b> {form.dob || '__________'}
          </div>
          <div className="col-span-2">
            <b>Phone:</b> {form.phone || '__________'}
          </div>
          <div className="col-span-2">
            <b>Address:</b> {form.address || '__________'}
          </div>
        </div>

        <p>
          This is to certify that <b>{form.patientName || '__________'}</b> was
          examined and found to be suffering from{' '}
          <b>{form.sickness || '__________'}</b>.
        </p>

        {form.description && <p className="mt-2">{form.description}</p>}

        <p className="mt-4">
          The patient is advised rest from <b>{form.restFrom || '_____'}</b> to{' '}
          <b>{form.restTo || '_____'}</b>.
        </p>

        <p className="mt-2">
          Patient is fit to resume duties from{' '}
          <b>{form.fitnessDate || '_____'}</b>.
        </p>

        {form.notes && (
          <p className="mt-4">
            <b>Notes:</b> {form.notes}
          </p>
        )}

        <div className="mt-8">
          <div>
            <b>Doctor:</b> {form.doctorName || '__________'}
          </div>
          <div>
            <b>Department:</b> {form.department || '__________'}
          </div>
          <div>
            <b>Specialization:</b> {form.specialization || '__________'}
          </div>
          <div className="mt-6">
            <div>______________________________</div>
            <div>Signature</div>
          </div>
        </div>
      </div>
    </div>
  );
};
