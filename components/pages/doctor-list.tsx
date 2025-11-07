'use client';

import { useState, useCallback } from 'react';
import { Button } from '@/components/ui/button';
import {
  Sheet,
  SheetContent,
  SheetHeader,
  SheetTitle,
} from '@/components/ui/sheet';
import { Plus, Edit, X, Users, UserPlus } from 'lucide-react';
import DoctorForm from '@/components/forms/doctor-form'
import AppointmentForm from '@/components/forms/appointment-form';
import { Table } from '@/components/tables/table';
import { Pagination } from '@/components/pagination';
import { DATA_LIMIT } from '@/utils/settings';
import { format } from 'date-fns';
import { ProfileImage } from '@/components/profile-image';
import { calculateAge } from '@/utils';
import { ViewAction } from '@/components/action-options';
import SearchInput from '@/components/search-input';
import { AppointmentStatusIndicator } from '@/components/appointment-status-indicator';
import { usePathname, useRouter, useSearchParams } from 'next/navigation';
import { ENCOUNTER_STATUS } from '@/utils';
import { formatDate, formatPhoneNumber } from '@/utils';
import { UserStatus } from '@/components/status';
import { formatDateTime } from '@/utils';
import ActionDialog from '@/components/dialogs/action-dialog';

const columns = [
  {
    header: 'Info',
    key: 'name',
  },
  {
    header: 'License #',
    key: 'license',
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
    header: 'Joined Date',
    key: 'created_at',
    className: 'hidden xl:table-cell',
  },
  {
    header: 'Status',
    key: 'status',
    className: 'hidden xl:table-cell',
  },
  {
    header: 'Last Login',
    key: 'last_login',
    className: 'hidden xl:table-cell',
  },
  {
    header: 'Actions',
    key: 'action',
  },
];

interface DoctorListClientProps {
  data: any[] | undefined;
  totalPages?: number;
  totalRecords?: number;
  currentPage?: number;
  isAdmin?: boolean;
  isReception?: boolean;
}

export default function DoctorListClient({
  data = [],
  totalPages = 0,
  totalRecords = 0,
  currentPage = 0,
  isAdmin,
  isReception,
}: DoctorListClientProps) {
  const router = useRouter();
  const searchParams = useSearchParams();
  const pathname = usePathname();
  const [open, setOpen] = useState(false);
  const [type, setType] = useState<'create' | 'update'>('create');
  const [selectedDoctor, setSelectedDoctor] = useState<any>(null);

  const openDoctorModal = (modalType: 'create' | 'update', doctor?: any) => {
    setType(modalType);
    setSelectedDoctor(doctor || null);
    setOpen(true);
  };

  const closeDoctorModal = () => {
    setOpen(false);
    setSelectedDoctor(null);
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
    let specialization = item?.details?.specialization;
    let license_number = item?.details?.license_number;

    return (
      <tr
        key={item.id}
        className="border-b border-gray-200 dark:border-gray-800 even:bg-blue-50  dark:even:bg-transparent text-sm hover:bg-slate-50 dark:hover:bg-gray-900"
      >
        <td className="flex items-center gap-4 p-4">
          <ProfileImage
            url={item?.img!}
            name={item?.name}
            bgColor={item?.colorCode!}
            textClassName="text-black"
          />

          <div>
            <h3 className="font-semibold uppercase">{item?.name}</h3>
            <span className="text-sm capitalize text-gray-500">
              {specialization}
            </span>
          </div>
        </td>
        <td className="hidden md:table-cell">{license_number}</td>
        <td className="hidden md:table-cell">
          {item?.phone ? formatPhoneNumber(item?.phone) : ''}
        </td>
        <td className="hidden lg:table-cell lowercase">{item?.email}</td>
        <td className="hidden xl:table-cell">{formatDate(item?.created_at)}</td>
        <td className="hidden lg:table-cell">
          {' '}
          <UserStatus status={item?.status} />
        </td>
        <td className="hidden xl:table-cell">
          {item?.lastLogin
            ? formatDateTime(new Date(item?.lastLogin).toString())
            : ''}
        </td>
        <td>
          <div className="flex items-center gap-2">
            <ViewAction href={`doctors/${item.id}`} />
            {isAdmin && (
              <Button
                variant="outline"
                size="sm"
                onClick={() => openDoctorModal('update', item)}
              >
                <Edit size={16} className="mr-1" /> Edit
              </Button>
            )}
            {/* {isAdmin && (
              <ActionDialog type="delete" id={item.id} deleteType="doctor" />
            )} */}
          </div>
        </td>
      </tr>
    );
  };

  return (
    <div className="bg-white rounded-lg p-6 space-y-4">
      <div className="flex justify-between items-center">
        <h2 className="text-xl font-semibold">Tokens</h2>
      </div>
      <div className="flex items-center justify-between">
        <div className="hidden lg:flex items-center gap-1">
          <Users size={20} className="text-gray-500" />

          <p className="text-2xl font-semibold">{totalRecords}</p>
          <span className="text-gray-600 text-sm xl:text-base">
            total doctors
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
          {isAdmin && (
            <Button onClick={() => openDoctorModal('create')}>
              <Plus size={16} className="mr-1" /> Add Doctor
            </Button>
          )}
        </div>
      </div>
      <div className="mt-4">
        <Table columns={columns} data={data} renderRow={renderRow} />

        {totalPages && (
          <Pagination
            totalPages={totalPages}
            currentPage={currentPage}
            totalRecords={totalRecords}
            limit={DATA_LIMIT}
          />
        )}
      </div>

      {/* Doctor Form Sheet */}
      <Sheet open={open} onOpenChange={setOpen}>
        <SheetContent
          className="rounded-xl rounded-r-xl md:h-[90%] md:top-[5%] md:w-[50%] overflow-y-scroll mx-[25%]"
          side="top"
          onPointerDownOutside={(e) => e.preventDefault()}
        >
          <div className="flex justify-between mb-4">
            <SheetHeader>
              <SheetTitle>
                {type === 'create' ? 'Add New Doctor' : 'Edit Doctor'}
              </SheetTitle>
            </SheetHeader>
            <div onClick={() => setOpen(false)}>
              <X className="h-4 w-4" />
              <span className="sr-only">Close</span>
            </div>
          </div>

          <div className="mt-4">
            <DoctorForm
              type={type}
              data={selectedDoctor}
              onSuccess={() => {
                closeDoctorModal();
              }}
            />
          </div>
        </SheetContent>
      </Sheet>
    </div>
  );
}
