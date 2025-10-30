import { checkRole, getRole } from '@/utils/roles';
import { getPatientAppointments } from '@/utils/services/appointment';
import { auth } from '@clerk/nextjs/server';
import React from 'react';
import DoctorAppointmentListClient from '@/components/pages/doctor-appointment-list';
import AppointmentListClient from '@/components/pages/appointment-list'; // 👈 client version
import { SearchParamsProps } from '@/types';
import { redirect } from 'next/navigation';
import { DATA_LIMIT } from '@/utils/settings';

export default async function AppointmentListPage(props: SearchParamsProps) {
  const { userId } = await auth();

  if (!userId) redirect('/sing-in');

  const searchParams = await props.searchParams;
  const userRole = await getRole();

  const page = (searchParams?.p || '1') as string;
  const searchQuery = (searchParams?.q || '') as string;
  const id = (searchParams?.id || undefined) as string;
  let queryId = undefined;

  if (
    userRole === 'admin' ||
    (userRole === 'doctor' && id) ||
    (userRole === 'nurse' && id)
  ) {
    queryId = id;
  } else if (userRole === 'doctor') {
    queryId = userId;
  } else if (userRole === 'patient') {
    queryId = userId;
  } else if (userRole === 'nurse') {
    queryId = undefined;
  }

  const { data, totalRecord, totalPages, currentPage } =
    await getPatientAppointments({
      page,
      limit: DATA_LIMIT,
      search: searchQuery,
      id: queryId!,
      role: userRole,
    });

  // const { data, totalPages, totalRecord, currentPage }: any =
  //   await getPatientAppointments({
  //     page,
  //     search: searchQuery,
  //     id: queryId!,
  //     role: userRole,
  //   });

  return (
    <>
      {userRole === 'doctor' ? (
        <DoctorAppointmentListClient
          data={data}
          totalPages={totalPages}
          totalRecords={totalRecord}
          currentPage={currentPage}
          userRole={userRole}
          userId={userId}
        />
      ) : (
        <AppointmentListClient
          data={data}
          totalPages={totalPages}
          totalRecords={totalRecord}
          currentPage={currentPage}
          userRole={userRole}
          userId={userId}
        />
      )}
    </>
  );
}
