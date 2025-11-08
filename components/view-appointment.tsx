'use client';

import React, { useEffect, useState } from 'react';
import { getAppointmentById } from '@/app/actions/appointment';
import { ProfileImage } from './profile-image';
import { Calendar, Phone } from 'lucide-react';
import { AppointmentStatusIndicator } from './appointment-status-indicator';
import { AppointmentAction } from './appointment-action';
import { calculateAge, formatDateTime } from '@/utils';
import { format } from 'date-fns';
  
export default function ViewAppointment({
  id,
  userRole,
  userId,
  onSuccess,
}: {
  id: string | undefined;
  userRole: string | undefined;
  userId: string | undefined;
  onSuccess?: () => void;
}) {
  const [data, setData] = useState<any>(null);

  useEffect(() => {
    const fetchData = async () => {
      if (!id) return;
      getAppointmentByIdData(id);
    };

    fetchData();
  }, []);

  const getAppointmentByIdData = async (id: any) => {
    const res = await getAppointmentById(Number(id));

    setData(res.data);
  };

  if (!data) return null;

  return (
    <div>
      <div>
        <div className="max-w-[425px] max-h-[95%] md:max-w-2xl 2xl:max-w-3xl p-2 overflow-y-auto">
          <div>
            <h2>Patient Appointment</h2>
            <div>
              This appointment was booked on the{' '}
              {formatDateTime(data?.created_at?.toString())}
            </div>
          </div>

          {data?.status === 'CANCELLED' && (
            <div className="bg-yellow-100 p-4 mt-4 rounded-md">
              <span className="font-semibold text-sm">
                This appointment has been cancelled
              </span>
              <p className="text-sm">
                <strong>Reason</strong>: {data?.reason}
              </p>
            </div>
          )}

          <div className="grid gap-4 py-4">
            <p className="w-fit bg-blue-100 text-blue-600 py-1 rounded text-xs md:text-sm px-2">
              Personal Information
            </p>

            <div className="flex flex-col md:flex-row gap-6 mb-4">
              <div className="flex gap-1 w-full md:w-1/2">
                <ProfileImage
                  url={data?.patient?.img}
                  name={`${data?.patient?.first_name} ${data?.patient?.last_name}`}
                  className="size-20 bg-blue-500"
                  textClassName="text-2xl"
                />

                <div className="space-y-0.5">
                  <h2 className="text-lg md:text-xl font-semibold uppercase">
                    {data?.patient?.first_name} {data?.patient?.last_name}
                  </h2>

                  <p className="flex items-center gap-2 text-gray-600">
                    <Calendar size={20} className="text-gray-500" />
                    {calculateAge(data?.patient?.date_of_birth)}
                  </p>

                  <span className="flex items-center text-sm gap-2">
                    <Phone size={16} className="text-gray-500" />
                    {data?.patient?.phone}
                  </span>
                </div>
              </div>

              <div>
                <span className="text-sm text-gray-500">Address</span>
                <p className="text-gray-600 capitalize">
                  {data?.patient?.address}
                </p>
              </div>
            </div>

            <p className="w-fit bg-blue-100 text-blue-600 py-1 rounded text-xs md:text-sm px-2">
              Appointment Information
            </p>

            <div className="grid grid-cols-3 gap-10">
              <div>
                <span className="text-sm text-gray-500">Date</span>
                <p className="text-sm text-gray-600">
                  {format(data?.appointment_date, 'MMM dd, yyyy')}
                </p>
              </div>
              <div>
                <span className="text-sm text-gray-500">Time</span>
                <p>{data?.time}</p>
              </div>
              <div>
                <span className="text-sm text-gray-500">Status</span>
                <AppointmentStatusIndicator status={data?.status} />
              </div>
            </div>

            {data?.note && (
              <div>
                <span className="text-sm text-gray-500">Note from Patient</span>
                <p>{data?.note}</p>
              </div>
            )}

            {data?.doctor?.name && (
              <>
                <p className="w-fit bg-blue-100 text-blue-600 py-1 px-2 rounded text-xs md:text-sm mb-4">
                  Physician Information
                </p>
                <div className="w-full flex flex-col md:flex-row gap-8 mb-4">
                  <div className="flex gap-3">
                    <ProfileImage
                      url={data?.doctor?.img}
                      name={data?.doctor?.name}
                      className="xl:size-20 bg-emerald-600"
                      textClassName="xl:text-2xl"
                    />
                    <div>
                      <h2 className="text-lg uppercase font-medium">
                        {data?.doctor?.name}
                      </h2>
                      <p className="flex items-center gap-2 text-gray-600 capitalize">
                        {data?.doctor?.specialization}
                      </p>
                    </div>
                  </div>
                </div>
              </>
            )}
            {(data?.doctor_id === userId ||
              userRole === 'reception' ||
              userRole === 'doctor') && (
              <>
                <p className="w-fit bg-blue-100 text-blue-600 py-1 px-2 rounded text-xs md:text-sm mt-4">
                  Perform Action
                </p>
                <AppointmentAction
                  id={data.id}
                  status={data?.status}
                  userRole={userRole}
                  onSuccess={() => {
                    onSuccess?.();
                  }}
                />
              </>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};
