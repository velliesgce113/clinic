import { SearchParamsProps } from "@/types";
import { isAuthenticatedUser } from "@/utils/is-authenticated";
import { checkRole } from "@/utils/roles";
import { getAllStaffs } from "@/utils/services/staffs";
import { DATA_LIMIT } from "@/utils/settings";
import StaffListClient from '@/components/pages/staff-list'; 


const ManageStaffs = async (props: SearchParamsProps) => {
  await isAuthenticatedUser();

  const searchParams = await props.searchParams;
  const page = (searchParams?.p || "1") as string;
  const searchQuery = (searchParams?.q || "") as string;
  const isAdmin = await checkRole("ADMIN");
  const isReception = await checkRole('RECEPTION');

  const { data, totalRecord, totalPages, currentPage } = await getAllStaffs({
    page,
    limit: DATA_LIMIT,
    search: searchQuery,
  });

  if (!data) {
    return null;
  }

  return (
      <StaffListClient
         data={data}
         totalPages={totalPages}
         totalRecords={totalRecord}
         currentPage={currentPage}
         isAdmin={isAdmin}
         isReception={isReception}
       />
  );
};

export default ManageStaffs;
