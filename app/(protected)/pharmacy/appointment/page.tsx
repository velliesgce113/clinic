// app/pharmacy/appointments/page.tsx
import { isAuthenticatedUser } from '@/utils/is-authenticated';
import { getPrescriptionAppointments } from '@/utils/services/appointment';
import PharmacyAppointmentList from '@/components/pages/pharmacy-appintment-list';

export default async function PharmacyAppointmentsServerPage(props: any) {
  await isAuthenticatedUser();

  const searchParams = await props.searchParams;

  const page = Number(searchParams?.p || 1);
  const search = searchParams?.q || '';
  const appointment_date = searchParams?.appointment_date || '';

  const data = await getPrescriptionAppointments({
    page,
    limit: 10,
    search,
    appointment_date,
  });

console.log({data});
  return <PharmacyAppointmentList serverData={data} />;
}
