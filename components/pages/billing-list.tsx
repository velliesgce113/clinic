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
import PaymentForm from '@/components/forms/payment-form';
import { Table } from '@/components/tables/table';
import { Pagination } from '@/components/pagination';
import { DATA_LIMIT } from '@/utils/settings';
import { format } from 'date-fns';
import { ProfileImage } from '@/components/profile-image';
import { calculateAge } from '@/utils';
import { ViewAction } from '@/components/action-options';
import SearchInput from '@/components/search-input';

import { auth } from '@clerk/nextjs/server';
import { ReceiptText } from 'lucide-react';
import { redirect } from 'next/navigation';

import ActionDialog from '@/components/dialogs/action-dialog';
import { ViewPaymentDetails } from '@/components/dialogs/view-payment-details';
import { Card } from '@/components/ui/card';
import { cn } from '@/lib/utils';
import { SearchParamsProps } from '@/types';
import { formatDate, formatNumberToCurrency, formatPhoneNumber } from '@/utils';
import { checkRole, getRole } from '@/utils/roles';
import { getPaymentRecords } from '@/utils/services/bills';
import { Payment, PaymentDetails } from '@prisma/client';

const columns = [
  {
    header: "RNO",
    key: "id",
  },
  {
    header: "Patient",
    key: "info",
    className: "",
  },
  {
    header: "Contact",
    key: "phone",
    className: "hidden md:table-cell",
  },
  {
    header: "Bill Date",
    key: "bill_date",
    className: "hidden md:table-cell",
  },
  {
    header: "Total",
    key: "total",
    className: "hidden xl:table-cell",
  },
  {
    header: "Discount",
    key: "discount",
    className: "hidden xl:table-cell",
  },
  {
    header: "Payable",
    key: "payable",
    className: "hidden xl:table-cell",
  },
  {
    header: "Paid",
    key: "paid",
    className: "hidden xl:table-cell",
  },
  {
    header: "Status",
    key: "status",
    className: "hidden xl:table-cell",
  },
  {
    header: "Actions",
    key: "action",
  },
];

interface ExtendedPayment  {
  data: any[] | undefined;
  totalPages?: number;
  totalRecords?: number;
  currentPage?: number;
  isAdmin?: boolean;
  isReception?: boolean;
  userRole?: string;
  userId?: any;
}

export default function BillingListClient({
  data = [],
  totalPages = 0,
  totalRecords = 0,
  currentPage = 0,
  isAdmin,
  isReception,
  userRole,
  userId,
}: ExtendedPayment) {
  const [open, setOpen] = useState(false);
  const [openAppointment, setOpenAppointment] = useState(false);
  const [type, setType] = useState<'create' | 'update'>('create');
  const [selectedPatient, setSelectedPatient] = useState<any>(null);

  const openPaymentModal = (modalType: 'create' | 'update', patient?: any) => {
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
    const name = item?.patient?.first_name + ' ' + item?.patient?.last_name;

    return (
      <tr key={item?.id + name} className="table-style">
        <td className="">#{item?.id}</td>

        <td className="flex items-center gap-2 2xl:gap-4 py-2 xl:py-4">
          <ProfileImage
            url={item?.patient?.img!}
            name={name}
            className="hidden md:flex"
          />
          <div>
            <h3 className="font-medium">{name.toUpperCase()}</h3>
            <span className="text-xs capitalize hidden md:flex">
              {item?.patient?.gender.toLowerCase()}
            </span>
          </div>
        </td>

        <td className="hidden md:table-cell lowercase">
          {formatPhoneNumber(item?.patient?.phone)}
        </td>
        <td className="hidden  items-center py-2  md:table-cell">
          {formatDate(item?.bill_date)}
        </td>
        <td className="hidden xl:table-cell">
          {formatNumberToCurrency(item?.total_amount)}
        </td>
        <td className="hidden xl:table-cell text-yellow-600">
          {formatNumberToCurrency(item?.discount)}
        </td>
        <td className="hidden xl:table-cell">
          {formatNumberToCurrency(item?.total_amount - item?.discount)}
        </td>
        <td className="hidden xl:table-cell text-emerald-600">
          <ViewPaymentDetails
            label={formatNumberToCurrency(item?.amount_paid)}
            data={item?.payments}
          />
        </td>

        <td className="hidden xl:table-cell">
          <span
            className={cn(
              item?.status === 'UNPAID'
                ? 'text-red-600'
                : item?.status === 'PAID'
                ? 'text-emerald-600'
                : '',
            )}
          >
            {item?.status}
          </span>
        </td>

        <td className="">
          <div className="flex items-center">
            <ViewAction
              href={`appointments/${item?.appointment_id}?cat=bills`}
              disabled={
                userRole === 'admin' ? false : userId !== item?.patient_id
              }
            />
            <Button
              // disabled={item?.patient_id !== userId || userRole !== 'cashier'}
              variant="ghost"
              className="flex items-center gap-2 justify-start  text-gray-600 text-sm font-light"
            >
              Pay
            </Button>
            {(isReception || isAdmin) && (
              <Button
                variant="outline"
                size="sm"
                className="bg-green-500 text-white"
                onClick={() => openPaymentModal('create', item)}
              >
                <UserPlus size={16} className="mr-1 " /> Pay
              </Button>
            )}

            {isAdmin && (
              <ActionDialog
                type="delete"
                deleteType="payment"
                id={item?.id.toString()}
              />
            )}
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

      {/* Patient Form Sheet */}
      <Sheet open={open} onOpenChange={setOpen}>
        <SheetContent
          className="rounded-xl rounded-r-xl md:h-[90%] md:top-[5%] md:w-[30%] overflow-y-scroll mx-[35%]"
          side="top"
          onPointerDownOutside={(e) => e.preventDefault()}
        >
          <div className="flex justify-between mb-4">
            <SheetHeader>
              <SheetTitle>
                Pay
              </SheetTitle>
            </SheetHeader>
            <div onClick={() => setOpen(false)}>
              <X className="h-4 w-4" />
              <span className="sr-only">Close</span>
            </div>
          </div>

          <div className="mt-4">
            <PaymentForm
              type={type}
              data={selectedPatient}
              onSuccess={() => {
                closePatientModal();
              }}
            />
          </div>
        </SheetContent>
      </Sheet>
    </div>
  );
}
