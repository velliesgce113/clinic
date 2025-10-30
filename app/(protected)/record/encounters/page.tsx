import { getAllPatients } from '@/utils/services/patient';
import { getAllQueueTokens } from '@/utils/services/queue';
import { getDoctors } from '@/utils/services/doctor';
import { checkRole } from '@/utils/roles';
import EncounterListClient from '@/components/pages/encounter-list'; // 👈 client version
import { SearchParamsProps } from '@/types';
import { getRole } from '@/utils/roles';
import { auth } from '@clerk/nextjs/server';

export default async function PatientListPage(props: SearchParamsProps) {
  const searchParams = await props.searchParams;
  const page = (searchParams?.p || '1') as string;
  const searchQuery = (searchParams?.q || '') as string;
  const role = await getRole();
  const { userId } = await auth();

  const { data, totalPages, totalRecords, currentPage } =
    await getAllQueueTokens({
      page,
      search: searchQuery,
      role,
      userId,
    });

  const { data: doctors } = await getDoctors();
  const isAdmin = await checkRole('ADMIN');
  const isReception = await checkRole('RECEPTION');

  return (
    <EncounterListClient
      data={data}
      doctors={doctors}
      totalPages={totalPages}
      totalRecords={totalRecords}
      currentPage={currentPage}
      isAdmin={isAdmin}
      isReception={isReception}
    />
  );
}
