'use client';

import { useState } from 'react';
import { Button } from '@/components/ui/button';
import {
  Sheet,
  SheetContent,
  SheetHeader,
  SheetTitle,
} from '@/components/ui/sheet';
import { Plus, Edit, X, Users, UserPlus } from 'lucide-react';
import PatientForm from '@/components/forms/patient-form';
import AppointmentForm from '@/components/forms/appointment-form';
import { Table } from '@/components/tables/table';
import { Pagination } from '@/components/pagination';
import { DATA_LIMIT } from '@/utils/settings';
import { format } from 'date-fns';
import { ProfileImage } from '@/components/profile-image';
import { calculateAge } from '@/utils';
import { ViewAction } from '@/components/action-options';
import SearchInput from '@/components/search-input';

const columns = [
  {
    header: 'Patient Name',
    key: 'name',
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
    header: 'Address',
    key: 'address',
    className: 'hidden xl:table-cell',
  },
  {
    header: 'Last Visit',
    key: 'created_at',
    className: 'hidden lg:table-cell',
  },
  // {
  //   header: 'Last Treatment',
  //   key: 'treatment',
  //   className: 'hidden 2xl:table-cell',
  // },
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

export default function PatientListClient({
  data = [],
  doctors = [],
  totalPages = 0,
  totalRecords = 0,
  currentPage = 0,
  isAdmin,
  isReception,
}: PatientListClientProps) {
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

  const renderRow = (item: any) => {
    const lastVisit = item?.appointments[0]?.medical[0] || null;

    const name = item?.first_name + ' ' + item?.last_name;

    return (
      <tr
        key={item?.id}
        className="border-b border-gray-200 even:bg-slate-50 text-sm hover:bg-slate-50"
      >
        <td className="flex items-center gap-4 p-4">
          {/* <ProfileImage
            url={item?.img!}
            name={name}
            bgColor={item?.colorCode!}
            textClassName="text-black"
          /> */}
          <div>
            <h3 className="uppercase">{name}</h3>
            <span className="text-sm capitalize">
              {calculateAge(item?.date_of_birth)}
            </span>
          </div>
        </td>
        <td className="hidden md:table-cell">{item?.gender}</td>
        <td className="hidden md:table-cell">{item?.phone}</td>
        <td className="hidden lg:table-cell">{item?.email}</td>
        <td className="hidden xl:table-cell">{item?.address}</td>
        <td className="hidden xl:table-cell">
          {lastVisit ? (
            format(lastVisit?.created_at, 'yyyy-MM-dd HH:mm:ss')
          ) : (
            <span className="text-gray-400 italic">No last visit</span>
          )}
        </td>
        {/* <td className="hidden md:table-cell">
          {lastVisit ? (
            lastVisit?.treatment_plan
          ) : (
            <span className="text-gray-400 italic">No last treatment</span>
          )}
        </td> */}
        <td>
          <div className="flex items-center gap-2">
            {isReception && (
              <Button
                variant="outline"
                size="sm"
                className="bg-red-400 text-white"
                onClick={() => openAppointmentModal('create', item)}
              >
                <UserPlus size={16} className="mr-1 " /> Book Appointment
              </Button>
            )}
            {isReception && (
              <Button
                variant="outline"
                size="sm"
                onClick={() => openPatientModal('update', item)}
              >
                <Edit size={16} className="mr-1" /> Edit
              </Button>
            )}
            <ViewAction href={`/patient/${item?.id}`} />
          </div>
        </td>
      </tr>
    );
  };

  return (
    <div className="bg-white rounded-lg p-6 space-y-4">
      <div className="flex justify-between items-center">
        <h2 className="text-xl font-semibold">Patients</h2>
      </div>
      <div className="flex items-center justify-between">
        <div className="hidden lg:flex items-center gap-1">
          <Users size={20} className="text-gray-500" />

          <p className="text-2xl font-semibold">{totalRecords}</p>
          <span className="text-gray-600 text-sm xl:text-base">
            total patients
          </span>
        </div>
        <div className="w-full lg:w-fit flex items-center justify-between lg:justify-start gap-2">
          <SearchInput />
          {isReception && (
            <Button onClick={() => openPatientModal('create')}>
              <Plus size={16} className="mr-1" /> Add Patient
            </Button>
          )}
        </div>
      </div>
      <div className="mt-4">
        <Table columns={columns} data={data} renderRow={renderRow} />

        {totalPages > 0 && (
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
                console.log('✅ Form submitted successfully');
              }}
            />
          </div>
        </SheetContent>
      </Sheet>

      {/* Appointment Form Sheet */}
      <Sheet open={openAppointment} onOpenChange={setOpenAppointment}>
        <SheetContent
          className="rounded-xl rounded-r-xl md:h-[90%] md:top-[5%] md:w-[30%] overflow-y-scroll mx-[35%]"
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
    </div>
  );
}
