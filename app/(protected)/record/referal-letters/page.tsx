import { getDoctors } from '@/utils/services/doctor';
import { checkRole } from '@/utils/roles';
import { SearchParamsProps } from '@/types';
import { isAuthenticatedUser } from '@/utils/is-authenticated';
import { DATA_LIMIT } from '@/utils/settings';
import { getReferralLetters } from '@/utils/services/certificates';
import ReferralListClient from '@/components/pages/referal-list';

export default async function ManageReferral(props: SearchParamsProps) {
  await isAuthenticatedUser();

  const searchParams = await props.searchParams;
  const page = (searchParams?.p || '1') as string;
  const searchQuery = (searchParams?.q || '') as string;

  const { data, totalRecords, totalPages, currentPage } =
    await getReferralLetters({
      page,
      limit: DATA_LIMIT,
      search: searchQuery,
    });

  const { data: doctors } = await getDoctors();
  const isAdmin = await checkRole('ADMIN');
  const isNurse = await checkRole('NURSE');
  const isReception = await checkRole('RECEPTION');

  return (
    <ReferralListClient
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
