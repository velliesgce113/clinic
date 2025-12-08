
import { SearchParamsProps } from "@/types";
import { isAuthenticatedUser } from "@/utils/is-authenticated";
import { getPaymentDetails } from "@/utils/services/account";
import PaymentListClient from '@/components/pages/paymet-list';

const Page = async (props: SearchParamsProps) => {
  await isAuthenticatedUser();

  const searchParams = await props.searchParams;
  const page = (searchParams?.p || "1") as string;
  const searchQuery = (searchParams?.q || "") as string;

  const { data, totalPages, currentPage, totalRecord } =
    await getPaymentDetails({
      page: Number(page),
      search: searchQuery,
    });

  if (!data) return null;

    return (
      <PaymentListClient
        data={data}
        totalPages={totalPages}
        totalRecord={totalRecord}
        currentPage={currentPage}
      />
    );
};

export default Page;
