'use client';

import { useRouter, usePathname, useSearchParams } from 'next/navigation';
import { useEffect, useState } from 'react';
import { format } from 'date-fns';
import { cn } from '@/lib/utils';
import { ViewAction } from '@/components/action-options';
import { calculateAge } from '@/utils';
import { getStatusVariant } from '@/components/cards/medical-history-card';
import { Pagination } from '@/components/pagination';
import SearchInput from '@/components/search-input';

import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '@/components/ui/table';

export default function PharmacyAppointmentList({
  serverData,
}: {
  serverData: any;
}) {
  const router = useRouter();
  const pathname = usePathname();
  const params = useSearchParams();

  const [appointments, setAppointments] = useState(serverData.data || []);
  const [totalRecord, setTotalRecord] = useState(serverData.totalRecord);
  const [totalPages, setTotalPages] = useState(serverData.totalPages);

  const page = Number(params.get('p') || '1');
  const search = params.get('q') || '';
  const appointment_date = params.get('appointment_date') || '';

  // Update search URL params
  const setParam = (key: string, value: string) => {
    const newParams = new URLSearchParams(params.toString());
    if (value) newParams.set(key, value);
    else newParams.delete(key);
    router.push(`${pathname}?${newParams.toString()}`);
  };

  // Sync UI to serverData updates
  useEffect(() => {
    setAppointments(serverData.data);
    setTotalRecord(serverData.totalRecord);
    setTotalPages(serverData.totalPages);
  }, [serverData]);

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between pb-2">
        <div className="hidden lg:flex items-center gap-1">
          <div>
            <h1 className="text-3xl font-bold">Appointments</h1>
            <p>
              <strong>{totalRecord}</strong> total prescriptions
            </p>
          </div>
        </div>
        <div className="flex gap-4">
          <input
            type="date"
            value={appointment_date}
            className="border border-gray-300 rounded-md p-2 text-sm"
            onChange={(e) => setParam('appointment_date', e.target.value)}
          />

          <SearchInput />
        </div>
      </div>

      {/* TOTAL COUNT */}

      {/* TABLE */}
      <div className="border rounded-md">
        <Table>
          <TableHeader>
            <TableRow className="uppercase">
              <TableHead>App ID</TableHead>
              <TableHead>Patient Name</TableHead>
              <TableHead>Doctor</TableHead>
              <TableHead>Date</TableHead>
              <TableHead>Status</TableHead>
              <TableHead>Action</TableHead>
            </TableRow>
          </TableHeader>

          <TableBody>
            {appointments.length === 0 ? (
              <TableRow>
                <TableCell
                  colSpan={6}
                  className="text-center text-gray-400 py-4"
                >
                  No appointments found
                </TableCell>
              </TableRow>
            ) : (
              appointments.map((appointment: any) => (
                <TableRow key={appointment.id}>
                  <TableCell>{appointment.id}</TableCell>

                  {/* PATIENT NAME */}
                  <TableCell className="uppercase flex flex-col">
                    <p>
                      {appointment.patient.first_name}{' '}
                      {appointment.patient.last_name}
                    </p>
                    <span className="text-sm lowercase text-gray-600">
                      {calculateAge(appointment.patient.date_of_birth)}
                    </span>
                  </TableCell>

                  {/* DOCTOR */}
                  <TableCell className="uppercase">
                    {appointment.doctor?.name}
                  </TableCell>

                  {/* DATE */}
                  <TableCell>
                    {format(appointment.appointment_date, 'yyyy-MM-dd')}
                  </TableCell>

                  {/* STATUS */}
                  <TableCell>
                    <span
                      className={cn(
                        getStatusVariant(appointment.status.toLowerCase()),
                        'px-2 py-1 rounded-full text-white text-xs',
                      )}
                    >
                      {appointment.status}
                    </span>
                  </TableCell>

                  {/* ACTION */}
                  <TableCell>
                    <ViewAction
                      href={`/pharmacy/appointment/${appointment.id}`}
                      label="View Prescription"
                    />
                  </TableCell>
                </TableRow>
              ))
            )}
          </TableBody>
        </Table>

        {/* PAGINATION */}
        <Pagination
          totalRecords={totalRecord}
          currentPage={page}
          totalPages={totalPages}
          limit={10}
        />
      </div>
    </div>
  );
}
