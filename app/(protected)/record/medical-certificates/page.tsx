import { getDoctors } from '@/utils/services/doctor';
import { checkRole } from '@/utils/roles';
import MedicalCertificateListClient from '@/components/pages/medical-certificate-list'; // 👈 client version
import { SearchParamsProps } from '@/types';
import { isAuthenticatedUser } from '@/utils/is-authenticated';
import { DATA_LIMIT } from '@/utils/settings';
import { getMedicalCertificates } from '@/utils/services/certificates';

export default async function ManagePatient(props: SearchParamsProps) {
  await isAuthenticatedUser();

  const searchParams = await props.searchParams;
  const page = (searchParams?.p || '1') as string;
  const searchQuery = (searchParams?.q || '') as string;
  const { data, totalRecords, totalPages, currentPage } =
    await getMedicalCertificates({
      page,
      limit: DATA_LIMIT,
      search: searchQuery,
    });
  const { data: doctors } = await getDoctors();
  const isAdmin = await checkRole('ADMIN');
  const isNurse = await checkRole('NURSE');
  const isReception = await checkRole('RECEPTION');

  return (
    <MedicalCertificateListClient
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
