import { getPrescriptionFromAppointment } from '@/app/actions/pharmacy';
import IssueAppointmentDrugsClient from '@/components/pages/IssueAppointmentDrugsClient';

export default async function IssueAppointmentDrugsPage({
  params,
}: {
  params: { appointment_id: string };
}) {
  const appointment_id = Number(params.appointment_id);

  // 🔥 Server-side data fetching
  const res = await getPrescriptionFromAppointment(appointment_id);

  console.log({ res });
  return (
    <div className="container mx-auto py-6">
      <h1 className="text-3xl font-bold mb-6">Issue Drugs</h1>
      {res?.data?.length == 0 ? (
        <p>No drugs added</p>
      ) : (
        <IssueAppointmentDrugsClient
          appointment_id={appointment_id}
          initialData={res}
        />
      )}
    </div>
  );
}
