'use client';

import { useEffect, useState } from 'react';
import { useParams } from 'next/navigation';
import Link from 'next/link';
import ReviewForm from './dialogs/rating-review-form';
import { Card, CardContent, CardHeader, CardTitle } from './ui/card';
import { checkRole, getRole } from '@/utils/roles';
import {
  Sheet,
  SheetContent,
  SheetHeader,
  SheetTitle,
} from '@/components/ui/sheet';
import { X } from 'lucide-react';
import ViewAppointment from '@/components/view-appointment';
import { Button } from '@/components/ui/button';
import { useRouter } from 'next/navigation';

export const AppointmentQuickLinks = ({
  staffId,
}: {
  staffId?: string | any;
}) => {
  const router = useRouter();
  const params = useParams();
  const appointmentId = params?.id;
  const [userRole, setUserRole] = useState<string | null>(null);
  const [isPatient, setIsPatient] = useState<boolean>(false);
  const [openAppointment, setOpenAppointment] = useState(false);
  const [type, setType] = useState<'view'>('view');
  const [selectedPatient, setSelectedPatient] = useState<any>(null);

  useEffect(() => {
    const fetchRole = async () => {
      const role = await getRole();
      const patientCheck = await checkRole('PATIENT');
      setUserRole(role);
      setIsPatient(patientCheck);
    };
    fetchRole();
  }, []);

  const viewAppointmentModal = (modalType: 'view', appointment?: any) => {
    setType(modalType);
    setSelectedPatient(appointment || null);
    setOpenAppointment(true);
  };

  const closeAppointmentModal = () => {
    setOpenAppointment(false);
    setSelectedPatient(null);
    router.push('/record/appointments');
    // redirect('/record/appointments');
  };

  if (!userRole) return null; // wait until role is fetched

  return (
    <Card className="w-full rounded-xl shadow-none">
      <CardHeader>
        <CardTitle className="text-lg text-gray-500">Quick Links</CardTitle>
      </CardHeader>

      <CardContent className="text-xs md:text-sm font-normal flex flex-wrap gap-4 p-2 md:p-6">
        <Link
          href="?cat=charts"
          className="px-2 md:px-4 py-2 rounded-lg bg-gray-600/10 text-gray-600 dark:text-gray-400"
        >
          Charts
        </Link>

        {userRole.toUpperCase() === 'NURSE' && (
          <Link
            href="?cat=appointment"
            className="px-2 md:px-4 py-2 rounded-lg bg-violet-600/10 text-violet-600"
          >
            Appointment
          </Link>
        )}

        {userRole.toUpperCase() === 'DOCTOR' && (
          // <Link
          //   href="?cat=appointment"
          //   className="px-2 md:px-4 py-2 rounded-lg bg-violet-600/10 text-violet-600"
          // >
          //   Complete Appointment
          // </Link>
          <Button
            variant="outline"
            size="sm"
            onClick={() => {
              viewAppointmentModal('view', appointmentId?.toString());
            }}
            className="bg-green-200"
          >
            Complete Appointment
          </Button>
        )}

        <Link
          href="?cat=medical-history"
          className="px-2 md:px-4 py-2 rounded-lg bg-rose-600/10 text-rose-600"
        >
          Medical History
        </Link>

        <Link
          href="?cat=lab-test"
          className="px-2 md:px-4 py-2 rounded-lg bg-yellow-600/10 text-yellow-600"
        >
          Lab Tests
        </Link>
        <Link
          href="?cat=appointment#vital-signs"
          className="px-2 md:px-4 py-2 rounded-lg bg-green-600/10 text-green-600"
        >
          Vital Signs
        </Link>
        <Link
          href="?cat=diagnosis"
          className="px-2 md:px-4 py-2 rounded-lg bg-blue-600/10 text-blue-600"
        >
          Diagnosis
        </Link>
        <Link
          href="?cat=drug"
          className="px-2 md:px-4 py-2 rounded-lg bg-gray-600/10 text-gray-600"
        >
          Drug
        </Link>
        {userRole.toUpperCase() === 'DOCTOR' && (
          <>
            <Link
              href="?cat=refer"
              className="px-2 md:px-4 py-2 rounded-lg bg-yellow-600/10 text-yellow-600"
            >
              Referal
            </Link>
            <Link
              href="?cat=medical-certificate"
              className="px-2 md:px-4 py-2 rounded-lg bg-blue-600/10 text-blue-600"
            >
              Medical Certificate
            </Link>
          </>
        )}
        {(userRole.toUpperCase() === 'NURSE' ||
          userRole.toUpperCase() === 'RECEPTION') && (
          <>
            {/* <Link
              href="?cat=appointment#vital-signs"
              className="px-2 md:px-4 py-2 rounded-lg bg-green-600/10 text-green-600"
            >
              Vital Signs
            </Link> */}

            <Link
              href="?cat=bills"
              className="px-2 md:px-4 py-2 rounded-lg bg-sky-600/10 text-sky-600"
            >
              Medical Bills
            </Link>

            <Link
              href="?cat=payments"
              className="px-2 md:px-4 py-2 rounded-lg bg-pink-600/10 text-pink-600"
            >
              Payments
            </Link>
          </>
        )}

        {isPatient && <ReviewForm staffId={staffId!} />}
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
              {selectedPatient ? (
                <ViewAppointment
                  id={selectedPatient}
                  userRole={userRole}
                  userId={staffId}
                  onSuccess={() => {
                    closeAppointmentModal();
                  }}
                />
              ) : (
                'Loading...'
              )}
            </div>
          </SheetContent>
        </Sheet>
      </CardContent>
    </Card>
  );
};
