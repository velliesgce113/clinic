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
import { Table } from '@/components/tables/table';
import { Pagination } from '@/components/pagination';
import { DATA_LIMIT } from '@/utils/settings';
import { format } from 'date-fns';
import { ProfileImage } from '@/components/profile-image';
import SearchInput from '@/components/search-input';
import { ViewAppointment } from '@/components/view-appointment';
import { AppointmentStatusIndicator } from '@/components/appointment-status-indicator';
import { AppointmentActionOptions } from '@/components/appointment-actions';
import { EllipsisVertical, User } from 'lucide-react';
import Link from 'next/link';
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from '@/components/ui/popover';
import { startDoctorConsultation } from '@/app/actions/appointment';
import { toast } from 'sonner';
import { usePathname, useRouter, useSearchParams } from 'next/navigation';
import { APPOINTMENT_STATUS } from '@/utils';

const columns = [
  {
    header: 'Info',
    key: 'name',
  },
  {
    header: 'Date',
    key: 'appointment_date',
    className: 'hidden md:table-cell',
  },
  {
    header: 'Time',
    key: 'time',
    className: 'hidden md:table-cell',
  },
  {
    header: 'Doctor',
    key: 'doctor',
    className: 'hidden md:table-cell',
  },
  {
    header: 'Status',
    key: 'status',
    className: 'hidden xl:table-cell',
  },
  {
    header: 'Actions',
    key: 'action',
  },
];

interface AppointmentListClientProps {
  data: any[] | undefined;
  totalPages?: number;
  totalRecords?: number;
  currentPage?: number;
  userRole?: string;
  userId?: any;
}

export default function AppointmentListClient({
  data = [],
  totalPages = 0,
  totalRecords = 0,
  currentPage = 0,
  userRole,
  userId,
}: AppointmentListClientProps) {
  const router = useRouter();
  const searchParams = useSearchParams();
  const pathname = usePathname();
  const [open, setOpen] = useState(false);
  const [openAppointment, setOpenAppointment] = useState(false);
  const [type, setType] = useState<'view'>('view');
  const [selectedPatient, setSelectedPatient] = useState<any>(null);

  const openPatientModal = (modalType: 'view', patient?: any) => {
    setType(modalType);
    setSelectedPatient(patient || null);
    setOpen(true);
  };

  const viewAppointmentModal = (modalType: 'view', appointment?: any) => {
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

  const startConsultation = async () => {
    try {
      const res = await startDoctorConsultation(userId);

      if (res?.success) {
        toast.success(res.message || 'Consultation started successfully');
        router.refresh();
      } else {
        toast.error(res?.message || 'Failed to start consultation');
      }
    } catch (error) {
      toast.error('Something went wrong while starting consultation');
      console.error('❌ Unexpected Error:', error);
    }
  };

  const renderRow = (item: any) => {
    const patient_name = `${item?.patient?.first_name} ${item?.patient?.last_name}`;

    return (
      <tr
        key={item?.id}
        className="border-b border-gray-200 even:bg-slate-50 text-sm hover:bg-slate-50"
      >
        <td className="flex items-center gap-2 md:gap-4 py-2 xl:py-4">
          <ProfileImage
            url={item?.patient?.img!}
            name={patient_name}
            bgColor={item?.patient?.colorCode!}
          />
          <div>
            <h3 className="font-semibold uppercase">{patient_name}</h3>
            <span className="text-xs md:text-sm capitalize">
              {item?.patient?.gender.toLowerCase()}
            </span>
          </div>
        </td>

        <td className="hidden md:table-cell">
          {format(item?.appointment_date, 'yyyy-MM-dd')}
        </td>
        <td className="hidden md:table-cell">{item.time}</td>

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

        <td className="hidden xl:table-cell">
          <AppointmentStatusIndicator status={item.status!} />
        </td>
        <td>
          <div className="flex items-center gap-2">
            <Button
              variant="outline"
              size="sm"
              // className="text-white"
              onClick={() => {
                viewAppointmentModal('view', item?.id.toString());
              }}
            >
              <UserPlus size={16} className="mr-1 " /> View
            </Button>
            
            <Link href={`appointments/${item.id}`}>
              <Button
                size="sm"
                variant="outline"
                // className="w-full justify-start"
                // asChild
              >
                <User size={16} /> View Full Details
              </Button>
            </Link>
         
          </div>
        </td>
      </tr>
    );
  };

  return (
    <div className="bg-white rounded-lg p-6 space-y-4">
      <div className="flex justify-between items-center">
        <h2 className="text-xl font-semibold">Appointments</h2>
      </div>
      <div className="flex items-center justify-between">
        <div className="hidden lg:flex items-center gap-1">
          <Users size={20} className="text-gray-500" />

          <p className="text-2xl font-semibold">{totalRecords}</p>
          <span className="text-gray-600 text-sm xl:text-base">
            total appointments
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
          <option value="" disabled={true} selected defaultValue="">
            Filter by Status
          </option>
          {APPOINTMENT_STATUS.map((status: any) => (
            <option key={status.value} value={status.value}>
              {status.label}
            </option>
          ))}
        </select>

        <div className="w-full lg:w-fit flex items-center justify-between lg:justify-start gap-2">
          <SearchInput />
          {userRole === 'doctor' && (
            <Button
              onClick={() => {
                startConsultation();
              }}
            >
              <Plus size={16} className="mr-1" /> Start Appointment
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
      <Sheet open={open} onOpenChange={setOpen}>
        <SheetContent
          className="rounded-xl rounded-r-xl md:h-[90%] md:top-[5%] md:w-[50%] overflow-y-scroll mx-[25%]"
          side="top"
          onPointerDownOutside={(e) => e.preventDefault()}
        >
          <div className="flex justify-between mb-4">
            <SheetHeader>
              <SheetTitle>View Appointment</SheetTitle>
            </SheetHeader>
            <div onClick={() => setOpenAppointment(false)}>
              <X className="h-4 w-4" />
              <span className="sr-only">Close</span>
            </div>
          </div>

          <div className="mt-4">
            <ViewAppointment
              id={selectedPatient}
              userRole={userRole}
              onSuccess={() => {
                closeAppointmentModal();
              }}
            />
          </div>
        </SheetContent>
      </Sheet>
      <Sheet open={openAppointment} onOpenChange={setOpenAppointment}>
        <SheetContent
          className="rounded-xl rounded-r-xl md:h-[90%] md:top-[5%] md:w-[50%] overflow-y-scroll mx-[25%]"
          side="top"
          onPointerDownOutside={(e) => e.preventDefault()}
        >
          <div className="flex justify-between mb-4">
            <SheetHeader>
              <SheetTitle>View Appointment</SheetTitle>
            </SheetHeader>
            <div onClick={() => setOpenAppointment(false)}>
              <X className="h-4 w-4" />
              <span className="sr-only">Close</span>
            </div>
          </div>

          <div className="mt-4">
            <ViewAppointment
              id={selectedPatient}
              userRole={userRole}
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
