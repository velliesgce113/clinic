import { BriefcaseBusiness, BriefcaseMedical, User, Users } from 'lucide-react';

import { AvailableDoctors } from '@/components/available-doctors';
import { StatCard } from '@/components/cards/stat-card';
import { StatCardToday } from '@/components/cards/stat-card-today';
import { AppointmentChart } from '@/components/charts/appointment-chart';
import { StaffChartContainer } from '@/components/charts/stat-chart-container';
import { StatSummary } from '@/components/charts/stat-summary';
import { RecentAppointments } from '@/components/tables/recent-appointment';
import { Button } from '@/components/ui/button';
import { Card } from '@/components/ui/card';
import { isAuthenticatedUser } from '@/utils/is-authenticated';
import { getAdminDashboardStatistics } from '@/utils/services/admin';

const AdminPage = async () => {
  await isAuthenticatedUser();

  const data = await getAdminDashboardStatistics();

  if (!data) {
    return null;
  }

  const {
    totalPatient,
    appointmentCounts,
    totalAppointments,
    monthlyData,
    totalDoctors,
    totalStaffs,
    todayCounts,
  } = data;


  let appointmentCount =
    (appointmentCounts?.ARRIVED ?? 0) +
    (appointmentCounts?.SCHEDULED ?? 0) +
    (appointmentCounts?.BILLING ?? 0);

  let todayAppointmentCount: any =
    (todayCounts?.ARRIVED ?? 0) +
    (todayCounts?.SCHEDULED ?? 0) +
    (todayCounts?.BILLING ?? 0);

  let totalTodayAppointmentCount: any =
    (todayCounts?.ARRIVED ?? 0) +
    (todayCounts?.CANCELLED ?? 0) +
    (todayCounts?.COMPLETED ?? 0) +
    (todayCounts?.SCHEDULED ?? 0) +
    (todayCounts?.PENDING ?? 0) +
    (todayCounts?.BILLING ?? 0);

  const cardData = [
    {
      title: 'Patients',
      value: totalPatient,
      icon: Users,
      className: 'bg-blue-600/15',
      iconClassName: 'bg-blue-600/25 text-blue-600',
      note: 'Total patients',
      link: '/manage-patients',
    },
    {
      title: 'Doctors',
      value: totalDoctors,
      icon: User,
      className: 'bg-stone-600/15',
      iconClassName: 'bg-stone-600/25 text-stone-600',
      note: 'Total doctors',
      link: '/manage-doctors',
    },
    {
      title: 'Staffs',
      value: totalStaffs,
      icon: User,
      className: 'bg-cyan-600/15',
      iconClassName: 'bg-cyan-600/25 text-cyan-600',
      note: 'Total staffs',
      link: '/staffs',
    },
    {
      title: 'Total Appointments',
      value: (totalAppointments ?? 0) - (appointmentCounts?.PENDING ?? 0),
      icon: BriefcaseBusiness,
      className: 'bg-yellow-600/15',
      iconClassName: 'bg-yellow-600/25 text-yellow-600',
      note: 'Total appointments',
      link: '/manage-appointments',
    },
    {
      title: 'Complected',
      value: appointmentCounts?.COMPLETED,
      icon: BriefcaseMedical,
      className: 'bg-emerald-600/15',
      iconClassName: 'bg-emerald-600/25 text-emerald-600',
      note: 'Total consultation',
      link: '/manage-appointments',
    },
    {
      title: 'In-Progress',
      value: appointmentCount,
      icon: BriefcaseMedical,
      className: 'bg-lime-600/15',
      iconClassName: 'bg-lime-600/25 text-lime-600',
      note: 'Total consultation',
      link: '/manage-appointments',
    },
    {
      title: 'Cancelled',
      value: appointmentCounts?.CANCELLED,
      icon: BriefcaseMedical,
      className: 'bg-red-600/15',
      iconClassName: 'bg-red-600/25 text-red-600',
      note: 'Total consultation',
      link: '/manage-appointments',
    },
  ];

  const todayCardData = [
    {
      title: 'Today Appointments',
      value: totalTodayAppointmentCount,
      icon: BriefcaseBusiness,
      className: 'bg-yellow-600/15',
      iconClassName: 'bg-yellow-600/25 text-yellow-600',
      note: 'Today appointments',
      link: '/manage-appointments',
    },
    {
      title: 'Today Complected',
      value: todayCounts?.COMPLETED,
      icon: BriefcaseMedical,
      className: 'bg-emerald-600/15',
      iconClassName: 'bg-emerald-600/25 text-emerald-600',
      note: 'Today consultation',
      link: '/manage-appointments',
    },
    {
      title: 'Today In-Progress',
      value: todayAppointmentCount,
      icon: BriefcaseMedical,
      className: 'bg-lime-600/15',
      iconClassName: 'bg-lime-600/25 text-lime-600',
      note: 'Today consultation',
      link: '/manage-appointments',
    },
    {
      title: 'Today Cancelled',
      value: todayCounts?.CANCELLED,
      icon: BriefcaseMedical,
      className: 'bg-red-600/15',
      iconClassName: 'bg-red-600/25 text-red-600',
      note: 'Today consultation',
      link: '/manage-appointments',
    },
  ];

  return (
    <Card>
      <div className="rounded-xl flex flex-col xl:flex-row gap-6">
        {/* LEFT */}
        <div className="w-full ">
          <div className="bg-background rounded-xl p-4 mb-8">
            <div className="flex items-center justify-between mb-4">
              <h1 className="text-lg font-semibold">Dashboard</h1>
            </div>
            <div className="w-full flex flex-wrap gap-5 mb-4">
              {cardData?.map((i, id) => (
                <StatCard
                  key={id}
                  title={i.title}
                  value={i.value!}
                  icon={i.icon}
                  className={i.className}
                  note={i.note}
                  iconClassName={i.iconClassName}
                  link={i.link}
                />
              ))}
            </div>
            <hr />
            <div className="w-full flex flex-wrap gap-5">
              {todayCardData?.map((i, id) => (
                <StatCardToday
                  key={id}
                  title={i.title}
                  value={i.value!}
                  icon={i.icon}
                  className={i.className}
                  note={i.note}
                  iconClassName={i.iconClassName}
                  link={i.link}
                />
              ))}
            </div>
          </div>

          <hr />
          <div className="h-[500px]">
            <AppointmentChart data={monthlyData!} />
          </div>
          {/* <div className="bg-background rounded-xl p-4 mt-8">
            <RecentAppointments data={last5Records as any} />
          </div> */}
        </div>

        {/* RIGHT */}
        {/* <div className="w-full xl:w-[30%] mt-4">
          <div className="w-full h-[300px] mb-8">
            <StatSummary data={appointmentCounts} total={totalAppointments!} />
          </div>

          <StaffChartContainer />

          <AvailableDoctors data={availableDoctors as any} />
        </div> */}
      </div>
    </Card>
  );
};

export default AdminPage;
