'use client';

import { useState, useCallback, useEffect } from 'react';
import { Button } from '@/components/ui/button';
import {
  Sheet,
  SheetContent,
  SheetHeader,
  SheetTitle,
} from '@/components/ui/sheet';
import { Plus, X, Users, UserPlus, CircleStop, Play } from 'lucide-react';
import { Table } from '@/components/tables/table';
import { format } from 'date-fns';
import { ProfileImage } from '@/components/profile-image';
import ViewAppointment from '@/components/view-appointment';
import { AppointmentStatusIndicator } from '@/components/appointment-status-indicator';
import { User } from 'lucide-react';
import Link from 'next/link';
import {
  getConsultationStatus,
  startDoctorConsultation,
  startConsultation,
  stopConsultation,
} from '@/app/actions/appointment';
import { toast } from 'sonner';
import { usePathname, useRouter, useSearchParams } from 'next/navigation';
import { Card } from '@/components/ui/card';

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
  userRole?: string | undefined;
  userId?: any;
}

export default function DoctorAppointmentListClient({
  data = [],
  totalPages = 0,
  totalRecords = 0,
  currentPage = 0,
  userRole,
  userId,
}: AppointmentListClientProps) {
  const router = useRouter();
  const [openAppointment, setOpenAppointment] = useState(false);
  const [type, setType] = useState<'view'>('view');
  const [selectedPatient, setSelectedPatient] = useState<any>(null);
  const [isActive, setIsActive] = useState(false);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    fetchConsultationStatus();
  }, []);

  const viewAppointmentModal = (modalType: 'view', appointment?: any) => {
    setType(modalType);
    setSelectedPatient(appointment || null);
    setOpenAppointment(true);
  };

  const closeAppointmentModal = () => {
    setOpenAppointment(false);
    setSelectedPatient(null);
  };

  const fetchConsultationStatus = async () => {
    setLoading(true);
    const res = await getConsultationStatus(userId);

    // console.log({ res });
    if (res.success) {
      setIsActive(res.is_active);
      setLoading(false);
    } else {
      setLoading(false);
      toast.error(res.message || 'Error checking consultation');
    }
  };

  // const startStopConsultation = async () => {
  //   try {
  //     const res = await startDoctorConsultation(userId);

  //     if (res?.success) {
  //       toast.success(res.message || 'Consultation started successfully');
  //       router.refresh();
  //     } else {
  //       toast.error(res?.message || 'Failed to start consultation');
  //     }
  //   } catch (error) {
  //     toast.error('Something went wrong while starting consultation');
  //     console.error('❌ Unexpected Error:', error);
  //   }
  // };

  const startStopConsultation = async () => {
    setLoading(true);
    const res = isActive
      ? await stopConsultation(userId)
      : await startConsultation(userId);

    if (res.success) {
      let isActive: boolean = res?.data?.is_active ? true : false;
      setIsActive(isActive);
      setLoading(false);
      if (isActive) {
        startDoctorConsultations()
      }else if(!isActive){
         toast.success(
           res.message ||
             (isActive
               ? 'Consultation stopped successfully'
               : 'Consultation started successfully'),
         );
      }
    } else {
      setLoading(false);
      toast.error(res.message || 'Error checking consultation');
    }
  };

  const startDoctorConsultations = async () => {
    const res = await startDoctorConsultation(userId);
    // 3️⃣ Show result
    if (res?.success) {
      toast.success(
        res.message ||
          (isActive
            ? 'Consultation stopped successfully'
            : 'Consultation started successfully'),
      );
      fetchConsultationStatus();
      router.refresh();
    } else {
      fetchConsultationStatus();
      toast.error(
        res?.message ||
          (isActive
            ? 'Failed to stop consultation'
            : 'Failed to start consultation'),
      );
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
              onClick={() => {
                viewAppointmentModal('view', item?.id.toString());
              }}
            >
              <UserPlus size={16} className="mr-1 " /> View
            </Button>

            <Link href={`appointments/${item.id}`}>
              <Button variant="outline" size="sm">
                <User size={16} /> View Full Details
              </Button>
            </Link>
          </div>
        </td>
      </tr>
    );
  };

  return (
    <Card className="bg-white rounded-lg p-6 space-y-4">
      <div className="flex items-center justify-between">
        <div className="hidden lg:flex items-center gap-1">
          <h2 className="text-xl font-semibold">Consultation</h2>
        </div>
        <div className="w-full lg:w-fit flex items-center justify-between lg:justify-start gap-2">
          {userRole === 'doctor' && (
            <>
              {/* <Button
                className="bg-blue-600"
                onClick={() => {
                  startConsultation();
                }}
              >
                <Plus size={16} className="mr-1" /> Start Consultation
              </Button> */}
              <Button
                disabled={loading}
                onClick={() => {
                  startStopConsultation();
                }}
                className={
                  isActive
                    ? 'bg-red-600 hover:bg-red-700'
                    : 'bg-green-600 hover:bg-green-700'
                }
              >
                {loading ? (
                  'Processing...'
                ) : isActive ? (
                  <>
                    <CircleStop size={16} className="mr-1" /> Stop Consultation
                  </>
                ) : (
                  <>
                    <Play size={16} className="mr-1" /> Start Consultation
                  </>
                )}
              </Button>
            </>
          )}
        </div>
      </div>
      <div className="mt-4">
        <Table columns={columns} data={data} renderRow={renderRow} />
      </div>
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
              userId={userId}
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
