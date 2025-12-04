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
import StaffForm from '@/components/forms/staff-form';
import { Table } from '@/components/tables/table';
import { Pagination } from '@/components/pagination';
import { DATA_LIMIT } from '@/utils/settings';
import { ProfileImage } from '@/components/profile-image';
import SearchInput from '@/components/search-input';
import { usePathname, useRouter, useSearchParams } from 'next/navigation';
import { ENCOUNTER_STATUS } from '@/utils';
import { formatDate, formatPhoneNumber } from '@/utils';
import { UserStatus } from '@/components/status';
import { formatDateTime } from '@/utils';
import ActionDialog from '@/components/dialogs/action-dialog';
import { Card } from '@/components/ui/card';

const columns = [
  {
    header: 'Info',
    key: 'name',
  },
  {
    header: 'Role',
    key: 'role',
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

interface StaffListClientProps {
  data: any[] | undefined;
  totalPages?: number;
  totalRecords?: number;
  currentPage?: number;
  isAdmin?: boolean;
  isReception?: boolean;
}

export default function StaffListClient({
  data = [],
  totalPages = 0,
  totalRecords = 0,
  currentPage = 0,
  isAdmin,
  isReception,
}: StaffListClientProps) {
  const router = useRouter();
  const searchParams = useSearchParams();
  const pathname = usePathname();
  const [open, setOpen] = useState(false);
  const [type, setType] = useState<'create' | 'update'>('create');
  const [selectedStaff, setSelectedStaff] = useState<any>(null);

  const openStaffModal = (modalType: 'create' | 'update', staff?: any) => {
    setType(modalType);
    setSelectedStaff(staff || null);
    setOpen(true);
  };

  const closeStaffModal = () => {
    setOpen(false);
    setSelectedStaff(null);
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
    return (
      <tr key={item.id} className="table-style">
        <td className="flex items-center gap-4 p-4">
          <ProfileImage url={item?.img!} name={item.name} />

          <div>
            <h3 className="font-semibold uppercase">{item.name}</h3>
            <span className="text-sm capitalize">{item?.department}</span>
          </div>
        </td>
        <td className="hidden md:table-cell">{item.role}</td>
        <td className="hidden md:table-cell">{item.phone}</td>
        <td className="hidden lg:table-cell">{item.email}</td>
        <td className="hidden xl:table-cell">{formatDate(item?.created_at)}</td>
        <td className="hidden lg:table-cell text-gray-500">
          <UserStatus status={item?.status} />
        </td>
        <td className="hidden xl:table-cell">
          {item?.lastLogin
            ? formatDateTime(new Date(item?.lastLogin).toString())
            : ''}
        </td>
        <td>
          <div className="flex items-center gap-2">
            <ActionDialog type="staff" data={item} />
            {isAdmin && (
              <Button
                variant="outline"
                size="sm"
                onClick={() => openStaffModal('update', item)}
              >
                <Edit size={16} className="mr-1" /> Edit
              </Button>
            )}
            {/* {isAdmin && (
              <ActionDialog type="delete" id={item.id} deleteType="staff" />
            )} */}
          </div>
        </td>
      </tr>
    );
  };

  return (
    <div className="bg-white rounded-lg">
      <div className="flex justify-between items-center">
        <h1 className="text-3xl font-semibold">Staffs</h1>
      </div>
      <div className="flex items-center justify-between">
        <div className="hidden lg:flex items-center gap-1">
          <Users size={20} className="text-gray-500" />

          <p className="text-2xl font-semibold">{totalRecords}</p>
          <span className="text-gray-600 text-sm xl:text-base">
            total staffs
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
            <Button onClick={() => openStaffModal('create')}>
              <Plus size={16} className="mr-1" /> Add Staff
            </Button>
          )}
        </div>
      </div>
      <div className="border rounded-md px-2 mt-4">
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

      {/* Staff Form Sheet */}
      <Sheet open={open} onOpenChange={setOpen}>
        <SheetContent
          className="rounded-xl rounded-r-xl md:h-[90%] md:top-[5%] md:w-[50%] overflow-y-scroll mx-[25%]"
          side="top"
          onPointerDownOutside={(e) => e.preventDefault()}
        >
          <div className="flex justify-between mb-4">
            <SheetHeader>
              <SheetTitle>
                {type === 'create' ? 'Add New Staff' : 'Edit Staff'}
              </SheetTitle>
            </SheetHeader>
            <div onClick={() => setOpen(false)}>
              <X className="h-4 w-4" />
              <span className="sr-only">Close</span>
            </div>
          </div>

          <div className="mt-4">
            <StaffForm
              type={type}
              data={selectedStaff}
              onSuccess={() => {
                closeStaffModal();
              }}
            />
          </div>
        </SheetContent>
      </Sheet>
    </div>
  );
}
