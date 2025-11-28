import { isAuthenticatedUser } from "@/utils/is-authenticated";
import { BillsContainer } from '@/components/bill-container';

const IssueDrugsPage = async (props:any) => {
  await isAuthenticatedUser();
  const params = await props.params;
  const { id } = params;

  return (
    <div className="container mx-auto py-6">
      <BillsContainer id={id} />
    </div>
  );
};

export default IssueDrugsPage;
