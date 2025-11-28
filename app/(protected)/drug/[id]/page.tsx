import { auth } from "@/lib/auth";

import { DrugForm } from "@/components/forms/drug-form";
import { Card } from "@/components/ui/card";
import db from "@/lib/db";
import { isAuthenticatedUser } from "@/utils/is-authenticated";

const CreateDrugPage = async (props: {
  params: Promise<{ id: string }>;
}) => {
  await isAuthenticatedUser();

  const { id } = await props.params;
  const { userId } = await auth();


  return (
    <div className="container mx-auto py-4">
      <div className="mb-6">
        <h1 className="text-3xl font-bold">Create Drug</h1>
        <p className="text-sm ">
          Ensure accurate findings are presented and corrected accordingly to
          ensure that they are correct for your application and that they do not
          result in an error.
        </p>
      </div>
      <Card className="p-6">
        {/* <DrugForm data={data} doctorId={userId!} drugs={drugs} /> */}
      </Card>
    </div>
  );
};

export default CreateDrugPage;
