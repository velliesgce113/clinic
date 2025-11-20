'use client';

import { AppointmentStatus } from '@prisma/client';
import { useState } from 'react';
import { toast } from 'sonner';
import { Button } from './ui/button';
import { Textarea } from './ui/textarea';
import { useRouter } from 'next/navigation';
import { appointmentAction } from '@/app/actions/appointment';
import {
  getConsultationStatus,
  startDoctorConsultation,
  getAvailableDoctorForConsultation,
} from '@/app/actions/appointment';

interface ActionProps {
  id: string | number;
  status: string;
  userRole: string | undefined;
  onSuccess?: () => void;
}
export const AppointmentAction = ({
  id,
  status,
  userRole,
  onSuccess,
}: ActionProps) => {
  const [isLoading, setIsLoading] = useState(false);
  const [selected, setSelected] = useState('');
  const [reason, setReason] = useState('');
  const router = useRouter();

  const handleAction = async () => {
    try {
      setIsLoading(true);
      const newReason =
        reason ||
        `Appointment has ben ${selected.toLowerCase()} on ${new Date()}`;

      const res = await appointmentAction(
        id,
        selected as AppointmentStatus,
        newReason,
      );

      if (res.success) {
        // console.log(1);
        // console.log('DOCTOR ACTION: ', { res });
        // console.log(2);
        let response = res?.data;
        // console.log(3);
        let status = response?.status;
        // console.log(4);
        if (userRole === 'doctor' && status === 'BILLING') {
          checkAndMaintainConsultation(response?.doctor_id);
        } else if (status === 'ARRIVED') {
          const availableDoctor = await getAvailableDoctorForConsultation();

          console.log({ availableDoctor });
          if (availableDoctor?.success && availableDoctor?.data?.doctor_id) {
            // Extract doctor ID
            const doctorId = availableDoctor.data.doctor_id;

            // console.log({ doctorId });
            // Call your function with valid doctor ID
            await checkAndMaintainConsultation(doctorId);
          } else {
            console.warn('No valid doctor found to maintain consultation.');
            //  console.log(14);
            setIsLoading(false);
            router.refresh();
            onSuccess?.();
            toast.error(res.msg);
          }
        } else {
          // console.log(11);
          toast.success(res.msg);
          router.refresh();
          onSuccess?.();
        }
      } else if (res.error) {
        // console.log(12);
        toast.error(res.msg);
      }
    } catch (error) {
      // console.log(13);
      console.log(error);
      toast.error('Something went wrong. Try again later.');
    } finally {
      // console.log(14);
      setIsLoading(false);
    }
  };

  const checkAndMaintainConsultation = async (doctorId: any) => {
    // console.log(5);
    // let doctorId: any = data?.doctor_id;
    // console.log(6);
    const checkConsultationStatus = await getConsultationStatus(doctorId);
    // console.log(7);
    if (checkConsultationStatus?.is_active) {
      // console.log(8);
      startDoctorConsultations(Number(doctorId));
    } else {
      // console.log(9);
      router.refresh();
      onSuccess?.();
      // console.log(10);
    }
  };

  const startDoctorConsultations = async (doctorId: number) => {
    // console.log(15);
    const res = await startDoctorConsultation(doctorId);
    // console.log(16);
    // 3️⃣ Show result
    if (res?.success) {
      // console.log(17);
      toast.success('Added next consultation.');
      router.refresh();
      onSuccess?.();
      // console.log(18);
    } else {
      // console.log(19);
      toast.error(res?.message);
      router.refresh();
      onSuccess?.();
      // console.log(20);
    }
  };

  return (
    <div>
      <div className="flex items-center space-x-3">
        {userRole === 'reception' ? (
          <>
            <Button
              variant="outline"
              disabled={
                status === 'PENDING' ||
                isLoading ||
                status === 'COMPLETED' ||
                status === 'BILLING' ||
                status === 'SCHEDULED'
              }
              className="bg-yellow-200 text-black"
              onClick={() => setSelected('PENDING')}
            >
              Pending
            </Button>
            <Button
              variant="outline"
              disabled={
                status === 'ARRIVED' ||
                isLoading ||
                status === 'COMPLETED' ||
                status === 'BILLING' ||
                status === 'SCHEDULED'
              }
              className="bg-blue-200 text-black"
              onClick={() => setSelected('ARRIVED')}
            >
              Arrived
            </Button>
            {/* <Button
              variant="outline"
              disabled={
                status === 'COMPLETED' || isLoading || status === 'COMPLETED'
              }
              className="bg-emerald-200 text-black"
              onClick={() => setSelected('COMPLETED')}
            >
              Completed
            </Button> */}
            <Button
              variant="outline"
              disabled={
                status === 'CANCELLED' ||
                isLoading ||
                status === 'COMPLETED' ||
                status === 'BILLING' ||
                status === 'SCHEDULED'
              }
              className="bg-red-200 text-black"
              onClick={() => setSelected('CANCELLED')}
            >
              Cancel
            </Button>
          </>
        ) : (
          <></>
        )}
        {userRole === 'doctor' ? (
          <>
            <Button
              variant="outline"
              disabled={status === 'BILLING' || isLoading}
              className="bg-emerald-200 text-black"
              onClick={() => setSelected('BILLING')}
            >
              Completed
            </Button>
            <Button
              variant="outline"
              disabled={
                status === 'CANCELLED' || isLoading || status === 'COMPLETED'
              }
              className="bg-red-200 text-black"
              onClick={() => setSelected('CANCELLED')}
            >
              Cancel
            </Button>
          </>
        ) : (
          <></>
        )}
        {userRole === 'nurse' ? (
          <>
            <Button
              variant="outline"
              disabled={
                status === 'PENDING' || isLoading || status === 'COMPLETED'
              }
              className="bg-yellow-200 text-black"
              onClick={() => setSelected('PENDING')}
            >
              Pending
            </Button>
            <Button
              variant="outline"
              disabled={
                status === 'ARRIVED' || isLoading || status === 'COMPLETED'
              }
              className="bg-blue-200 text-black"
              onClick={() => setSelected('ARRIVED')}
            >
              Arrived
            </Button>
            {/* <Button
              variant="outline"
              disabled={
                status === 'COMPLETED' || isLoading || status === 'COMPLETED'
              }
              className="bg-emerald-200 text-black"
              onClick={() => setSelected('COMPLETED')}
            >
              Completed
            </Button> */}
            <Button
              variant="outline"
              disabled={
                status === 'CANCELLED' || isLoading || status === 'COMPLETED'
              }
              className="bg-red-200 text-black"
              onClick={() => setSelected('CANCELLED')}
            >
              Cancel
            </Button>
          </>
        ) : (
          <></>
        )}
      </div>
      {selected === 'CANCELLED' && (
        <>
          <Textarea
            disabled={isLoading}
            className="mt-4"
            placeholder="Enter reason...."
            onChange={(e) => setReason(e.target.value)}
          ></Textarea>
        </>
      )}

      {selected && (
        <div className="flex items-center justify-between mt-6 bg-red-100 p-4 rounded">
          <p className="">Are you sure you want to perform this action?</p>
          <Button disabled={isLoading} type="button" onClick={handleAction}>
            Yes
          </Button>
        </div>
      )}
    </div>
  );
};
