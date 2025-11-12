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
import ActionDialog from './dialogs/action-dialog';

interface DataProps {
  id: string | number;
  patientId: string | number;
  doctor_id: string | number;
}

export const columns = [
  { header: 'Prescription', key: 'info' },
  { header: 'Drug', key: 'drug', className: 'hidden md:table-cell' },
  { header: 'Quantity', key: 'quantity', className: 'hidden md:table-cell' },
  { header: 'Frequency', key: 'frequency', className: 'hidden lg:table-cell' },
  { header: 'Duration', key: 'duration', className: 'hidden lg:table-cell' },
  { header: 'Status', key: 'status', className: 'hidden xl:table-cell' },
  { header: 'Actions', key: 'action' },
];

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

  const closePrescriptionModal = async () => {
    setOpen(false);
    setSelectedPrescription(null);
    const prescriptions = await getPrescriptionByAppointment(Number(id));
    setData(prescriptions);
  };

  if (loading) return <p className="text-center mt-10">Loading...</p>;

  const renderRow = (item: any) => {
    const drug = item.drugs?.[0]; // assuming one primary drug per row

    return (
      <tr
        key={item.id}
        className="table-style border-b hover:bg-gray-50 transition"
      >
        {/* Prescription Info */}
        <td className="flex flex-col gap-1 p-4">
          <h3 className="font-semibold text-gray-800">
            #{item.id} - {item.patient?.first_name} {item.patient?.last_name}
          </h3>
          <span className="text-sm text-gray-500">Dr. {item.doctor?.name}</span>
          <span className="text-xs text-gray-400">
            {new Date(item.createdAt).toLocaleDateString()}
          </span>
        </td>

        {/* Drug Info */}
        <td className="hidden md:table-cell font-medium">{drug?.drug?.name}</td>
        <td className="hidden md:table-cell">{drug?.quantity}</td>
        <td className="hidden lg:table-cell">{drug?.frequency}</td>
        <td className="hidden lg:table-cell">{drug?.duration}</td>

        {/* Status */}
        <td className="hidden xl:table-cell">
          <span
            className={`px-2 py-1 rounded-full text-xs font-medium ${
              item.status === 'COMPLETED'
                ? 'bg-green-100 text-green-700'
                : item.status === 'CANCELLED'
                ? 'bg-red-100 text-red-700'
                : 'bg-gray-100 text-gray-600'
            }`}
          >
            {item.status}
          </span>
        </td>

        {/* Actions */}
        <td>
          <div className="flex items-center gap-2">
            {item.status !== 'COMPLETED' && (
              <>
                <Button
                  variant="outline"
                  size="sm"
                  onClick={() => openPrescriptionModal('update', item)}
                >
                  <Edit size={16} className="mr-1" /> Edit
                </Button>
                {/* <ActionDialog type="bill" id={item?.id.toString()} /> */}
                <ActionDialog
                  type="bill"
                  id={item?.id.toString()}
                  onActionComplete={async () => {
                    const prescriptions = await getPrescriptionByAppointment(
                      Number(id),
                    );
                    setData(prescriptions);
                  }}
                />
              </>
            )}
          </div>
        </td>
      </tr>
    );
  };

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
          <div className="mt-4">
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
