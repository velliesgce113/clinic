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
import { DATA_LIMIT } from '@/utils/seetings';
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
import { APPOINTMENT_STATUS } from '@/lib';
// import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Card, CardHeader, CardTitle, CardContent } from '@/components/ui/card';
import {
  Loader2,
  Calendar,
  Clock,
  Heart,
  Stethoscope,
  FileText,
  Activity,
} from 'lucide-react';
// import { Badge } from '@/components/ui/badge';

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

  const consultationData = data[0];
  const patient = data[0].patient;
  const doctor = data[0].doctor;
  const encounter = data[0].doctor;
  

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
              onClick={() => {
                viewAppointmentModal('view', item?.id.toString());
              }}
            >
              <UserPlus size={16} className="mr-1 " /> View
            </Button>
            <Popover>
              <PopoverTrigger asChild>
                <Button
                  variant="outline"
                  className="flex items-center justify-center rounded-full p-1"
                >
                  <EllipsisVertical
                    size={16}
                    className="text-sm text-gray-500"
                  />
                </Button>
              </PopoverTrigger>

              <PopoverContent className="w-56 p-3">
                <div className="space-y-3 flex flex-col items-start">
                  <span className="text-gray-400 text-xs">Perform Actions</span>
                  <Button
                    size="sm"
                    variant="ghost"
                    className="w-full justify-start"
                    asChild
                  >
                    <Link href={`appointments/${item.id}`}>
                      <User size={16} /> View Full Details
                    </Link>
                  </Button>
                </div>
              </PopoverContent>
            </Popover>
          </div>
        </td>
      </tr>
    );
  };

console.log({ consultationData });
   return (
     <div className="max-w-5xl mx-auto p-6 space-y-8">
       {/* 🔹 Page Title */}
       {/* <div>
         <h1 className="text-2xl font-semibold text-gray-900">
           Consultation Details
         </h1>
       </div> */}

       <div className="flex items-center justify-between">
         <div className="hidden lg:flex items-center gap-1">
           {/* <h2 className="text-xl font-semibold">Appointments</h2> */}
           <h1 className="text-2xl font-semibold text-gray-900">
             Consultation Details
           </h1>
         </div>
         <div className="w-full lg:w-fit flex items-center justify-between lg:justify-start gap-2">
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

       {/* 🔹 Appointment Summary */}
       <Card className="border shadow-sm rounded-2xl">
         <CardHeader className="pb-2">
           <CardTitle className="flex items-center gap-2 text-lg font-semibold">
             {/* <CalendarDays className="w-5 h-5 text-blue-500" /> */}
             Appointment Summary
           </CardTitle>
         </CardHeader>
         {/* <Separator /> */}
         <CardContent className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4 text-sm pt-4">
           {/* <p>
             <span className="font-medium text-gray-900">Type:</span> {type}
           </p> */}
           <p>
             <span className="font-medium text-gray-900">Date:</span>{' '}
             {format(
               new Date(consultationData?.appointment_date),
               'dd MMM yyyy',
             )}
           </p>
           <p>
             <span className="font-medium text-gray-900">Time:</span>{' '}
           </p>
           <p>
             <span className="font-medium text-gray-900">Status:</span>{' '}
             <span
               className={`px-2 py-0.5 rounded-full text-xs font-medium ${
                 status === 'SCHEDULED'
                   ? 'bg-blue-100 text-blue-700'
                   : status === 'COMPLETED'
                   ? 'bg-green-100 text-green-700'
                   : 'bg-gray-100 text-gray-700'
               }`}
             >
               <AppointmentStatusIndicator status={consultationData?.status!} />{' '}
               {/* {consultationData?.status} */}
             </span>
           </p>
         </CardContent>
       </Card>

       {/* 🔹 Patient Info */}
       <Card className="border shadow-sm rounded-2xl">
         <CardHeader className="pb-2">
           <CardTitle className="flex items-center gap-2 text-lg font-semibold">
             <User className="w-5 h-5 text-blue-500" />
             Patient Information
           </CardTitle>
         </CardHeader>
         {/* <Separator /> */}
         <CardContent className="flex flex-col md:flex-row items-start md:items-center gap-6 pt-4">
           {/* Patient Image */}
           <div className="w-24 h-24 rounded-full bg-gray-100 flex items-center justify-center overflow-hidden border">
             {patient?.img ? (
               <img
                 src={patient.img}
                 alt={`${patient.first_name} ${patient.last_name}`}
                 className="w-full h-full object-cover"
               />
             ) : (
               <User className="w-10 h-10 text-gray-400" />
             )}
           </div>

           {/* Patient Details */}
           <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-y-3 gap-x-6 text-sm text-gray-700 w-full">
             <p>
               <span className="font-medium text-gray-900">Name:</span>{' '}
               {patient?.first_name} {patient?.last_name}
             </p>
             <p>
               <span className="font-medium text-gray-900">Gender:</span>{' '}
               {patient?.gender || '-'}
             </p>
             <p>
               <span className="font-medium text-gray-900">DOB:</span>{' '}
               {patient?.date_of_birth
                 ? format(new Date(patient.date_of_birth), 'dd MMM yyyy')
                 : '-'}
             </p>
             <p>
               <span className="font-medium text-gray-900">Phone:</span>{' '}
               {patient?.phone || '-'}
             </p>
             <p>
               <span className="font-medium text-gray-900">Blood Group:</span>{' '}
               {patient?.blood_group || '-'}
             </p>
           </div>
         </CardContent>
       </Card>

       {/* 🔹 Doctor Info */}
       <Card className="border shadow-sm rounded-2xl">
         <CardHeader className="pb-2">
           <CardTitle className="flex items-center gap-2 text-lg font-semibold">
             <Stethoscope className="w-5 h-5 text-green-500" />
             Doctor Information
           </CardTitle>
         </CardHeader>
         {/* <Separator /> */}
         <CardContent className="flex flex-col md:flex-row items-start md:items-center gap-6 pt-4">
           {/* Doctor Image */}
           <div className="w-24 h-24 rounded-full bg-gray-100 flex items-center justify-center overflow-hidden border">
             {doctor?.img ? (
               <img
                 src={doctor.img}
                 alt={doctor.name}
                 className="w-full h-full object-cover"
               />
             ) : (
               <Stethoscope className="w-10 h-10 text-gray-400" />
             )}
           </div>

           {/* Doctor Details */}
           <div className="grid grid-cols-1 sm:grid-cols-2 gap-y-3 gap-x-6 text-sm text-gray-700 w-full">
             <p>
               <span className="font-medium text-gray-900">Name:</span>{' '}
               {doctor?.name}
             </p>
             <p>
               <span className="font-medium text-gray-900">
                 Specialization:
               </span>{' '}
               {doctor?.specialization}
             </p>
             <p>
               <span className="font-medium text-gray-900">Doctor ID:</span>{' '}
               {doctor?.id}
             </p>
           </div>
         </CardContent>
       </Card>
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

  return (
    <>
      <div className="bg-white rounded-lg p-6 space-y-4">
        {/* <div className="flex items-center justify-between">
          <div className="hidden lg:flex items-center gap-1">
            <h2 className="text-xl font-semibold">Appointments</h2>
          </div>
          <div className="w-full lg:w-fit flex items-center justify-between lg:justify-start gap-2">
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
        </div> */}
        <div className="mt-4">
          <Table columns={columns} data={data} renderRow={renderRow} />
          {/* {console.log({ consultationData })} */}
          <div className="flex justify-between items-center">
            <h1 className="text-2xl font-bold flex items-center gap-2">
              <Stethoscope className="w-6 h-6 text-blue-500" />
              Consultation Details
            </h1>

            <div className="flex gap-2">
              <Button>Start Consultation</Button>
            </div>
          </div>
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <User className="w-5 h-5 text-blue-500" />
                Patient Information
              </CardTitle>
            </CardHeader>
            <CardContent className="grid grid-cols-2 md:grid-cols-3 gap-4 text-sm">
              <p>
                <strong>Name:</strong> {patient?.first_name}{' '}
                {patient?.last_name}
              </p>
              <p>
                <strong>Gender:</strong> {patient?.gender}
              </p>
              <p>
                <strong>DOB:</strong>{' '}
                {/* {format(new Date(patient?.date_of_birth), 'dd MMM yyyy')} */}
              </p>
              <p>
                <strong>Blood Group:</strong> {patient?.blood_group || '-'}
              </p>
              <p>
                <strong>Contact:</strong> {patient?.phone_number}
              </p>
              <p>
                <strong>Address:</strong> {patient?.address || '-'}
              </p>
            </CardContent>
          </Card>
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Activity className="w-5 h-5 text-purple-500" />
                Encounter Details
              </CardTitle>
            </CardHeader>
            <CardContent className="grid grid-cols-2 md:grid-cols-3 gap-4 text-sm">
              <p>
                <strong>Encounter Status:</strong> {encounter?.status}
              </p>
              <p>
                <strong>Diagnosis:</strong> {encounter?.diagnosis || '-'}
              </p>
              <p>
                <strong>Notes:</strong> {encounter?.notes || '-'}
              </p>
              <p>
                <strong>Vitals:</strong> {encounter?.vitals || '-'}
              </p>
            </CardContent>
          </Card>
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
    </>
  );
}
