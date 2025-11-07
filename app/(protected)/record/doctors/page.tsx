import { isAuthenticatedUser } from '@/utils/is-authenticated';
import { checkRole } from '@/utils/roles';
import { getAllDoctors } from '@/utils/services/doctor';
import { DATA_LIMIT } from '@/utils/settings';
import { SearchParamsProps } from '@/types';
import DoctorListClient from '@/components/pages/doctor-list'; // 👈 client version

const ManageDoctor = async (props: SearchParamsProps) => {
  await isAuthenticatedUser();

  const isAdmin = await checkRole('ADMIN');
  const isReception = await checkRole('RECEPTION');
  const searchParams = await props.searchParams;
  const page = (searchParams?.p || '1') as string;
  const searchQuery = (searchParams?.q || '') as string;

  const { data, totalRecord, totalPages, currentPage } = await getAllDoctors({
    page,
    limit: DATA_LIMIT,
    search: searchQuery,
  });

  if (!data) {
    return null;
  }

  return (
    <DoctorListClient
      data={data}
      totalPages={totalPages}
      totalRecords={totalRecord}
      currentPage={currentPage}
      isAdmin={isAdmin}
      isReception={isReception}
    />
  );
};

export default ManageDoctor;
