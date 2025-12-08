'use client';

import { useEffect, useState } from 'react';
import { Plus, X, Edit, Trash2 } from 'lucide-react';
import { NoDataFound } from './no-data-found';
import { Button } from './ui/button';
import {
  getPrescriptionByAppointment,
  getAvailableDrugs,
  getAppointmentById,
} from '@/app/actions/prescription';
import {
  Sheet,
  SheetContent,
  SheetHeader,
  SheetTitle,
} from '@/components/ui/sheet';
import { DrugForm } from '@/components/forms/drug-form';
import { auth } from '@/lib/auth';
import { Table } from '@/components/tables/table';

interface DataProps {
  id: string | number;
  patientId: string | number;
  doctor_id: string | number;
  userRole: string;
}

export const columns = [
  { header: 'Drug', key: 'drug', className: 'md:px-2 pb-2 md:min-w-[120px] md:table-cell' },
  { header: 'Quantity', key: 'quantity', className: 'md:px-2 pb-2 md:table-cell' },
  { header: 'Frequency', key: 'frequency', className: 'md:px-2 pb-2 lg:table-cell' },
  { header: 'Duration', key: 'duration', className: 'md:px-2 pb-2 lg:table-cell' },
  { header: 'Instructions', key: 'instructions', className: 'hidden md:px-2 pb-2 lg:table-cell' },
];

export const DrugContainer = ({ id, patientId, doctor_id, userRole }: DataProps) => {
  const [data, setData] = useState<any[]>([]);
  const [prescriptionData, setPrescriptionData] = useState<any>({});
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

      setPrescriptionData(prescriptions[0])
      setData(prescriptions[0]?.drugs || []);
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

  const closePrescriptionModal = async () => {
    setOpen(false);
    setSelectedPrescription(null);
    const prescriptions = await getPrescriptionByAppointment(Number(id));

    setPrescriptionData(prescriptions[0])
    setData(prescriptions[0]?.drugs || []);
  };

  if (loading) return <p className="text-center mt-10">Loading...</p>;

  const renderRow = (item: any) => {
    const drug = item;

    return (
      <tr
        key={item.id}
        className="table-style border-b border-t hover:bg-gray-50 transition"
      >
        <td className="md:px-2 md:table-cell font-medium py-4">{drug?.drug?.name}</td>
        <td className="md:px-2 md:table-cell">{drug?.quantity}</td>
        <td className="md:px-2 lg:table-cell">{drug?.frequency}</td>
        <td className="md:px-2 lg:table-cell">{drug?.duration} {drug?.durationUnit}</td>
        <td className="md:px-2 hidden lg:table-cell py-1">{drug?.instructions}</td>

      </tr>
    );
  };

  return (
    <div className="mt-2 space-y-4">
      {/* ✅ If no data found */}
      {!data || data.length === 0 ? (
        <div className="flex flex-col items-center justify-center mt-20">
          <NoDataFound note="No Drug found for this appointment" />
          {doctor_id === userId && (
            <Button
              size="lg"
              className="text-white text-sm md:text-base mt-4"
              onClick={() => openPrescriptionModal('create')}
            >
              <Plus size={22} className="text-white" />
              Add Prescription
              <span className="ml-2 text-xs md:text-sm font-medium text-gray-300">
                (New)
              </span>
            </Button>
          )}
        </div>
      ) : (
        <>
          <div className="flex justify-between mb-4">
            <h1 className="font-semibold text-2xl">Prescription</h1>
            {
              userRole === "DOCTOR" ?
                <> {
                  !data ? <Button onClick={() => openPrescriptionModal('create')}>
                    <Plus size={18} className="mr-2" />
                    Add Prescription
                  </Button> : <Button onClick={() => openPrescriptionModal('update', prescriptionData)}>
                    <Edit size={18} className="mr-2" />
                    Edit Prescription
                  </Button>
                }
                </>
                : <></>
            }
          </div>
          <div className="mt-4 rounded-md border px-2">
            <Table columns={columns} data={data} renderRow={renderRow} />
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
                  ? 'Add New Prescription'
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
                doctorId: userId,
                appointment: appointmentData,
              }}
              doctorId={userId}
              drugs={drugs}
              prescription={selectedPrescription}
              onSuccess={() => {
                closePrescriptionModal();
              }}
            />
          )}
        </SheetContent>
      </Sheet>
    </div>
  );
};
