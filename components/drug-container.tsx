'use client';

import { useEffect, useState } from 'react';
import { Plus, X } from 'lucide-react';
import { NoDataFound } from './no-data-found';
import { Button } from './ui/button';
import {
  getPrescriptionByAppointment,
  getAvailableDrugs,
  getAppointmentById
} from '@/app/actions/prescription';
import {
  Sheet,
  SheetContent,
  SheetHeader,
  SheetTitle,
} from '@/components/ui/sheet';
import { DrugForm } from '@/components/forms/drug-form';
import { auth } from '@/lib/auth';

interface DataProps {
  id: string | number;
  patientId: string | number;
  doctor_id: string | number;
}

export const DrugContainer = ({ id, patientId, doctor_id }: DataProps) => {
  const [data, setData] = useState<any[]>([]);
  const [appointmentData, setAppointmentData] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [open, setOpen] = useState(false);
  const [type, setType] = useState<'create' | 'update'>('create');
  const [selectedPrescription, setSelectedPrescription] = useState<any>(null);
  const [drugs, setDrugs] = useState<any[]>([]);
  const [userId, setUserId] = useState<string | null>(null);

  useEffect(() => {
    const fetchAll = async () => {
      setLoading(true);
      const session = await auth();
      setUserId(session?.userId || null);

      const prescriptions = await getPrescriptionByAppointment(Number(id));
      const appointment = await getAppointmentById(Number(id));
      
      
      setData(prescriptions);
      setAppointmentData(appointment);

      const availableDrugs = await getAvailableDrugs();
      setDrugs(availableDrugs);

      setLoading(false);
    };

    fetchAll();
  }, [id]);

  const openPrescriptionModal = (
    modalType: 'create' | 'update',
    prescription?: any,
  ) => {
    setType(modalType);
    setSelectedPrescription(prescription || null);
    setOpen(true);
  };

  if (loading) return <p className="text-center mt-10">Loading...</p>;

  return (
    <div className="mt-6 space-y-4">
      {/* ✅ If no data found */}
      {!data || data.length === 0 ? (
        <div className="flex flex-col items-center justify-center mt-20">
          <NoDataFound note="No Drug found for this appointment" />
          <Button
            size="lg"
            className="text-white text-sm md:text-base mt-4"
            onClick={() => openPrescriptionModal('create')}
          >
            <Plus size={22} className="text-white" />
            Add Drug
            <span className="ml-2 text-xs md:text-sm font-medium text-gray-300">
              (New)
            </span>
          </Button>
        </div>
      ) : (
        <>
          {/* ✅ If data exists */}
          <div className="flex justify-end mb-4">
            <Button onClick={() => openPrescriptionModal('create')}>
              <Plus size={18} className="mr-2" />
              Add Drug
            </Button>
          </div>

          <div className="space-y-3">
            {data.map((pres) => (
              <div
                key={pres.id}
                className="border p-4 rounded-lg hover:shadow-sm transition"
              >
                <h3 className="font-semibold text-lg">
                  Prescription #{pres.id}
                </h3>
                <p className="text-sm text-gray-600">
                  Doctor: {pres.doctor?.name} | Patient:{' '}
                  {pres.patient?.first_name} {pres.patient?.last_name}
                </p>

                <div className="mt-3">
                  <h4 className="font-medium text-sm text-gray-800">Drugs:</h4>
                  <ul className="list-disc list-inside text-sm text-gray-700">
                    {pres.drugs.map((d: any) => (
                      <li key={d.id}>{d.drug.name}</li>
                    ))}
                  </ul>
                </div>

                <div className="mt-3 flex justify-end">
                  <Button
                    variant="outline"
                    size="sm"
                    onClick={() => openPrescriptionModal('update', pres)}
                  >
                    Edit
                  </Button>
                </div>
              </div>
            ))}
          </div>
        </>
      )}

      {/* ✅ Shared modal (always rendered, reused for create/update) */}
      <Sheet open={open} onOpenChange={setOpen}>
        <SheetContent
          className="rounded-xl md:h-[90%] md:top-[5%] md:w-[70%] overflow-y-scroll mx-auto"
          side="top"
          onPointerDownOutside={(e) => e.preventDefault()}
        >
          <div className="flex justify-between mb-4 items-center">
            <SheetHeader>
              <SheetTitle>
                {type === 'create'
                  ? 'Add New Drug Prescription'
                  : 'Edit Prescription'}
              </SheetTitle>
            </SheetHeader>
            <div
              onClick={() => setOpen(false)}
              className="cursor-pointer p-1 hover:bg-gray-100 rounded-full"
            >
              <X className="h-4 w-4" />
              <span className="sr-only">Close</span>
            </div>
          </div>

          {userId && (
            <DrugForm
              data={{
                id: Number(id),
                // patient: Number(patientId),
                doctorId: userId,
                appointment: appointmentData,
              }}
              doctorId={userId}
              drugs={drugs}
            />
          )}
        </SheetContent>
      </Sheet>
    </div>
  );
};
