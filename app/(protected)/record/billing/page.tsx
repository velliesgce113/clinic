import { checkRole, getRole } from '@/utils/roles';
import { getPatientAppointments } from '@/utils/services/appointment';
import { auth } from '@clerk/nextjs/server';
import React from 'react';
import BillingListClient from '@/components/pages/billing-list'; // 👈 client version
import { SearchParamsProps } from '@/types';
import { redirect } from 'next/navigation';
import { DATA_LIMIT } from '@/utils/settings';
import { getPaymentRecords } from '@/utils/services/bills';

export default async function BillingListPage(props: SearchParamsProps) {
  const { userId } = await auth();

  if (!userId) redirect('/sing-in');

  const searchParams = await props.searchParams;
  const page = (searchParams?.p || '1') as string;
  const searchQuery = (searchParams?.q || '') as string;
  const userRole = await getRole();
  const isAdmin = await checkRole('ADMIN');
  const isReception = await checkRole('RECEPTION');

  const { data, totalRecord, totalPages, currentPage } =
    await getPaymentRecords({
      page,
      search: searchQuery,
    });

  return (
    <>
      <BillingListClient
        data={data}
        totalPages={totalPages}
        totalRecords={totalRecord}
        currentPage={currentPage}
        isAdmin={isAdmin}
        isReception={isReception}
        userRole={userRole}
        userId={userId}
      />
    </>
  );
}
