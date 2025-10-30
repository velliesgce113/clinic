import { getDoctors } from '@/utils/services/doctor';
import { checkRole } from '@/utils/roles';
import PatientListClient from '@/components/pages/patient-list'; // 👈 client version
import { SearchParamsProps } from '@/types';
import { isAuthenticatedUser } from '@/utils/is-authenticated';
import { DATA_LIMIT } from '@/utils/settings';
import { getAllPatient } from '@/utils/services/patient';

export default async function ManagePatient(props: SearchParamsProps) {
  await isAuthenticatedUser();

  const searchParams = await props.searchParams;
  const page = (searchParams?.p || '1') as string;
  const searchQuery = (searchParams?.q || '') as string;
  const { data, totalRecord, totalPages, currentPage } = await getAllPatient({
    page,
    limit: DATA_LIMIT,
    search: searchQuery,
  });
  const { data: doctors } = await getDoctors();
  const isAdmin = await checkRole('ADMIN');
  const isNurse = await checkRole('NURSE');
  const isReception = await checkRole('RECEPTION');

  return (
    <PatientListClient
      data={data}
      doctors={doctors}
      totalPages={totalPages}
      totalRecords={totalRecord}
      currentPage={currentPage}
      isAdmin={isAdmin}
      isReception={isReception}
    />
  );
}
