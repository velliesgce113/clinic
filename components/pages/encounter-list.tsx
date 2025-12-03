'use client';

import { useState, useCallback } from 'react';
import { Button } from '@/components/ui/button';
import {
  Sheet,
  SheetContent,
  SheetHeader,
  SheetTitle,
} from '@/components/ui/sheet';
import { X, Users, User  } from 'lucide-react';
import PatientForm from '@/components/forms/patient-form';
import AppointmentForm from '@/components/forms/appointment-form';
import { Table } from '@/components/tables/table';
import { Pagination } from '@/components/pagination';
import { DATA_LIMIT } from '@/utils/settings';
import { ProfileImage } from '@/components/profile-image';
import SearchInput from '@/components/search-input';
import { AppointmentStatusIndicator } from '@/components/appointment-status-indicator';
import { usePathname, useRouter, useSearchParams } from 'next/navigation';
import { ENCOUNTER_STATUS } from '@/utils';
import { Card } from '@/components/ui/card';
import Link from 'next/link';

const columns = [
  {
    header: 'Patient Name',
    key: 'name',
  },
  {
    header: 'Token',
    key: 'token_number',
  },
  {
    header: 'Doctor',
    key: 'doctor',
  },
  {
    header: 'Status',
    key: 'status',
  },
  {
    header: 'Gender',
    key: 'gender',
    className: 'hidden md:table-cell',
  },
  {
    header: 'Phone',
    key: 'contact',
    className: 'hidden md:table-cell',
  },
  {
    header: 'Email',
    key: 'email',
    className: 'hidden lg:table-cell',
  },

  {
    header: 'Actions',
    key: 'action',
  },
];

interface PatientListClientProps {
  data: any[] | undefined;
  doctors: any[] | undefined;
  totalPages?: number;
  totalRecords?: number;
  currentPage?: number;
  isAdmin?: boolean;
  isReception?: boolean;
}

export default function EncounterListClient({
  data = [],
  doctors = [],
  totalPages = 0,
  totalRecords = 0,
  currentPage = 0,
  isAdmin,
  isReception,
}: PatientListClientProps) {
  const router = useRouter();
  const searchParams = useSearchParams();
  const pathname = usePathname();
  const [open, setOpen] = useState(false);
  const [openAppointment, setOpenAppointment] = useState(false);
  const [type, setType] = useState<'create' | 'update'>('create');
  const [selectedPatient, setSelectedPatient] = useState<any>(null);

  const openPatientModal = (modalType: 'create' | 'update', patient?: any) => {
    setType(modalType);
    setSelectedPatient(patient || null);
    setOpen(true);
  };

  const openAppointmentModal = (
    modalType: 'create' | 'update',
    appointment?: any,
  ) => {
    setType(modalType);
    setSelectedPatient(appointment || null);
    setOpenAppointment(true);
  };

  const closePatientModal = () => {
    setOpen(false);
    setSelectedPatient(null);
  };

  const closeAppointmentModal = () => {
    setOpenAppointment(false);
    setSelectedPatient(null);
  };

  const createQueryString = useCallback(
    (name: string, value: string) => {
      const params = new URLSearchParams(searchParams.toString());
      params.set(name, value);

      return params.toString();
    },
    [searchParams],
  );

  const renderRow = (item: any) => {

    console.log({item});
    let patient = item?.patient || {};
    let doctor = item?.doctor || {};
    const name = patient?.first_name + ' ' + patient?.last_name;

    return (
      <tr
        key={item?.id}
        className="border-b border-gray-200 even:bg-slate-50 text-sm hover:bg-slate-50"
      >
        <td className="flex items-center gap-4 p-4">
          <ProfileImage
            url={item?.img!}
            name={name}
            bgColor={item?.colorCode!}
            textClassName="text-black"
          />{' '}
          <div>
            <h3 className="uppercase">{name}</h3>
          </div>
        </td>
        <td className="hidden md:table-cell">{item?.token_number}</td>
        <td className="hidden  items-center py-2  md:table-cell">
          <div className="flex items-center  gap-2 md:gap-4">
            <ProfileImage
              url={item.doctor?.img!}
              name={item.doctor?.name}
              bgColor={item?.doctor?.colorCode!}
              textClassName="text-black"
            />

            <div>
              <h3 className="font-semibold uppercase">{item.doctor?.name}</h3>
              <span className="text-xs md:text-sm capitalize">
                {item.doctor?.specialization}
              </span>
            </div>
          </div>
        </td>
        <td className="hidden md:table-cell">
          <AppointmentStatusIndicator status={item.status!} />
        </td>
        <td className="hidden md:table-cell">{patient?.gender}</td>
        <td className="hidden md:table-cell">{patient?.phone}</td>
        <td className="hidden lg:table-cell">{patient?.email}</td>
        <td className="hidden lg:table-cell">
          {isReception && (
            <Link href={`appointments/${item.appointment_id}`}>
              <Button size="sm" variant="outline">
                <User size={16} /> View Full Details
              </Button>
            </Link>
          )}
        </td>
      </tr>
    );
  };

  return (
    <Card className="bg-white rounded-lg p-6 space-y-4">
      <div className="flex justify-between items-center">
        <h2 className="text-xl font-semibold">Encounters</h2>
      </div>
      <div className="flex items-center justify-between">
        <div className="hidden lg:flex items-center gap-1">
          <Users size={20} className="text-gray-500" />

          <p className="text-2xl font-semibold">{totalRecords}</p>
          <span className="text-gray-600 text-sm xl:text-base">
            total patients
          </span>
        </div>
        <select
          className="w-64 border border-gray-300 rounded-md p-2 text-sm focus:ring-2 focus:ring-blue-500 focus:outline-none"
          onChange={(e) => {
            router.push(
              pathname + '?' + createQueryString('q', e.target.value),
            );
          }}
        >
          <option value="" disabled={true} defaultValue="">
            Filter by Status
          </option>
          {ENCOUNTER_STATUS.map((status: any) => (
            <option key={status.value} value={status.value}>
              {status.label}
            </option>
          ))}
        </select>
        <div className="w-full lg:w-fit flex items-center justify-between lg:justify-start gap-2">
          <SearchInput />
        </div>
      </div>
      <div className="mt-4">
        <Table columns={columns} data={data} renderRow={renderRow} />

        {totalPages>0 && (
          <Pagination
            totalPages={totalPages}
            currentPage={currentPage}
            totalRecords={totalRecords}
            limit={DATA_LIMIT}
          />
        )}
      </div>

      {/* Patient Form Sheet */}
      <Sheet open={open} onOpenChange={setOpen}>
        <SheetContent
          className="rounded-xl rounded-r-xl md:h-[90%] md:top-[5%] md:w-[50%] overflow-y-scroll mx-[25%]"
          side="top"
          onPointerDownOutside={(e) => e.preventDefault()}
        >
          <div className="flex justify-between mb-4">
            <SheetHeader>
              <SheetTitle>
                {type === 'create' ? 'Add New Patient' : 'Edit Patient'}
              </SheetTitle>
            </SheetHeader>
            <div onClick={() => setOpen(false)}>
              <X className="h-4 w-4" />
              <span className="sr-only">Close</span>
            </div>
          </div>

          <div className="mt-4">
            <PatientForm
              type={type}
              data={selectedPatient}
              onSuccess={() => {
                closePatientModal();
              }}
            />
          </div>
        </SheetContent>
      </Sheet>

      {/* Appointment Form Sheet */}
      <Sheet open={openAppointment} onOpenChange={setOpenAppointment}>
        <SheetContent
          className="rounded-xl rounded-r-xl md:h-[90%] md:top-[5%] md:w-[50%] overflow-y-scroll mx-[25%]"
          side="top"
          onPointerDownOutside={(e) => e.preventDefault()}
        >
          <div className="flex justify-between mb-4">
            <SheetHeader>
              <SheetTitle>
                {type === 'create' ? 'Book Appointment' : 'Edit Appointment'}
              </SheetTitle>
            </SheetHeader>
            <div onClick={() => setOpenAppointment(false)}>
              <X className="h-4 w-4" />
              <span className="sr-only">Close</span>
            </div>
          </div>

          <div className="mt-4">
            <AppointmentForm
              type={type}
              data={selectedPatient}
              doctors={doctors}
              onSuccess={() => {
                closeAppointmentModal();
              }}
            />
          </div>
        </SheetContent>
      </Sheet>
    </Card>
  );
}
