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
        let response = res?.data;
        let status = response?.status;
        if (userRole === 'doctor' && (status === 'BILLING' || status === 'CANCELLED')) {
          checkAndMaintainConsultation(response?.doctor_id);
        } else if (status === 'ARRIVED') {
          const availableDoctor = await getAvailableDoctorForConsultation();
          if (availableDoctor?.success && availableDoctor?.data?.doctor_id) {
            // Extract doctor ID
            const doctorId = availableDoctor.data.doctor_id;

            // Call your function with valid doctor ID
            await checkAndMaintainConsultation(doctorId);
          } else {
            console.warn('No valid doctor found to maintain consultation.');
            setIsLoading(false);
            router.refresh();
            onSuccess?.();
            toast.success(res.msg);
          }
        } else {
          toast.success(res.msg);
          router.refresh();
          onSuccess?.();
        }
      } else if (res.error) {
        toast.error(res.msg);
      }
    } catch (error) {
      console.log(error);
      toast.error('Something went wrong. Try again later.');
    } finally {
      setIsLoading(false);
    }
  };

  const checkAndMaintainConsultation = async (doctorId: any) => {
    const checkConsultationStatus = await getConsultationStatus(doctorId);
    if (checkConsultationStatus?.is_active) {
      startDoctorConsultations(Number(doctorId));
    } else {
      router.refresh();
      onSuccess?.();
    }
  };

  const startDoctorConsultations = async (doctorId: number) => {
    const res = await startDoctorConsultation(doctorId);
    // 3️⃣ Show result
    if (res?.success) {
      toast.success('Added next consultation.');
      router.refresh();
      onSuccess?.();
    } else {
      toast.error(res?.message);
      router.refresh();
      onSuccess?.();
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
