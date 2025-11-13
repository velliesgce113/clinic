import { currentUser } from '@/lib/auth';
import {
  BriefcaseBusiness,
  BriefcaseMedical,
  User,
  Users,
  ListOrdered,
  LucideIcon,
  Clock,
  CalendarDays,
  Hash,
  Stethoscope,
} from 'lucide-react';
import Link from 'next/link';
import {
  Card,
  CardContent,
  CardFooter,
  CardHeader,
} from '@/components/ui/card';
import { AvailableDoctors } from '@/components/available-doctors';
import { StatCard } from '@/components/cards/stat-card';
import { AppointmentChart } from '@/components/charts/appointment-chart';
import { StaffChartContainer } from '@/components/charts/stat-chart-container';
import { StatSummary } from '@/components/charts/stat-summary';
import { RecentAppointments } from '@/components/tables/recent-appointment';
import { Button } from '@/components/ui/button';
import { isAuthenticatedUser } from '@/utils/is-authenticated';
import { getDoctorDashboardStatistics } from '@/utils/services/doctor';
import { formatNumber } from '@/utils';
import { cn } from '@/lib/utils';

const CardIcon = ({ icon: Icon }: { icon: LucideIcon }) => {
  return <Icon />;
};
const DoctorDashboard = async () => {
  await isAuthenticatedUser();

  const user: any = await currentUser();
  const data = await getDoctorDashboardStatistics();

  if (!data) {
    return null;
  }

  const {
    appointments,
    totalPatient,
    appointmentCounts,
    last5Records,
    totalAppointments,
    availableDoctors,
    monthlyData,
    totalNurses,
    encounterCount,
    upcomingToken,
    // todayAppointments,
    todayAppointmentCount,
    totalEncounterPendingCount,
    ongoingEncounterPendingCount,
  } = data;

// console.log({ encounterCount });
  const waitingCount =
    encounterCount?.breakdown?.find((item) => item.status === 'WAITING')
      ?.count || 0;

  const totalCompletedOrBilling =
    (Number(appointmentCounts?.COMPLETED) || 0)

  // let appointmentdata = {
  //   pending: appointmentCounts?.ARRIVED,
  //   complected: totalCompletedOrBilling,
  // };
  const cardData = [
    // {
    //   title: 'Patients',
    //   value: totalPatient,
    //   icon: Users,
    //   className: 'bg-blue-600/15',
    //   iconClassName: 'bg-blue-600/25 text-blue-600',
    //   note: 'Total patients',
    //   link: '/record/patients',
    // },
    // {
    //   title: 'Nurses',
    //   value: totalNurses,
    //   icon: User,
    //   className: 'bg-rose-600/15',
    //   iconClassName: 'bg-rose-600/25 text-rose-600',
    //   note: 'Total nurses',
    //   link: '',
    // },
    {
      title: 'Appointments',
      value: todayAppointmentCount,
      icon: BriefcaseBusiness,
      className: 'bg-indigo-600/15',
      iconClassName: 'bg-indigo-600/25 text-indigo-600',
      note: 'Total appointments',
      link: '#',
    },
    {
      title: 'Pending Appointments',
      value: appointmentCounts?.PENDING,
      icon: BriefcaseMedical,
      className: 'bg-red-600/15',
      iconClassName: 'bg-red-600/25 text-red-600',
      note: 'Pending appointments',
      link: '#',
    },
    {
      title: 'Complected Appointments',
      value: totalCompletedOrBilling,
      icon: BriefcaseMedical,
      className: 'bg-emerald-600/15',
      iconClassName: 'bg-emerald-600/25 text-emerald-600',
      note: 'Complected Appointments',
      link: '#',
    },
    {
      title: 'Pending Encounters',
      value: totalEncounterPendingCount,
      icon: BriefcaseMedical,
      className: 'bg-amber-600/15',
      iconClassName: 'bg-amber-600/25 text-amber-600',
      note: 'Pending Encounter',
      link: '#',
    },
    {
      title: 'Ongoing Encounters',
      value: ongoingEncounterPendingCount,
      icon: BriefcaseMedical,
      className: 'bg-amber-600/15',
      iconClassName: 'bg-amber-600/25 text-amber-600',
      note: 'Ongoing Encounter',
      link: '#',
    },
    {
      title: 'Pending Encounter for you',
      value: waitingCount,
      icon: BriefcaseMedical,
      className: 'bg-orange-600/15',
      iconClassName: 'bg-orange-600/25 text-orange-600',
      note: 'Pending Encounter',
      link: '/record/encounters',
    },
  ];

  // console.log({
  //   appointments,
  //   // totalPatient,
  //   appointmentCounts,
  //   // last5Records,
  //   totalAppointments,
  //   availableDoctors,
  //   // monthlyData,
  //   // totalNurses,
  //   encounterCount,
  //   upcomingToken,
  //   todayAppointmentCount,
  // });
  return (
    <div className="rounded-xl py-6 px-3 flex flex-col xl:flex-row gap-6">
      {/* LEFT */}
      <div className="w-full">
        <div className="bg-background rounded-xl p-4 mb-8">
          <div className="flex items-center justify-between mb-6">
            <h1 className="text-lg xl:text-2xl font-semibold">
              Welcome, Dr. {user?.name}
            </h1>
            {/* <div className="space-x-2">
              <Button size="sm" variant="outline" asChild>
                <Link href={`/record/doctors/${user?.id}`}>View Profile</Link>
              </Button>
            </div> */}
          </div>
          <div className="w-full flex flex-wrap gap-5">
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
        </div>
        <div className="flex items-center justify-between mb-6">
          <h1 className="text-lg xl:text-2xl font-semibold">
            Encounter Details
          </h1>
        </div>
        <div className="bg-white rounded-xl p-4 mb-8">
          <div className="w-full flex flex-wrap gap-2">
            <Card
              className={cn('w-full md:w-[330px] 2xl:w-[250px] bg-[#dcf5f2]')}
            >
              <CardHeader className="flex flex-row items-center justify-between py-3 capitalize">
                <h3>Next Token</h3>
                <Button
                  asChild
                  size="sm"
                  variant="outline"
                  className="font-normal text-xs bg-transparent p-2 h-0 hover:underline"
                >
                  <Link href="/record/encounters">See all</Link>
                </Button>
              </CardHeader>

              <CardContent className="space-y-4">
                <div className="flex items-center gap-3">
                  <div className="w-12 h-12 rounded-full bg-green-600/25 flex items-center justify-center text-green-600">
                    <CardIcon icon={ListOrdered} />
                  </div>

                  <div>
                    <p className="font-semibold">
                      {upcomingToken?.patient?.first_name}{' '}
                      {upcomingToken?.patient?.last_name}
                    </p>
                    <p className="text-xs text-gray-500 capitalize">
                      {upcomingToken?.patient?.gender?.toLowerCase()}
                    </p>
                  </div>
                </div>

                <div className="grid grid-cols-2 gap-2 text-sm">
                  <div className="flex items-center gap-2">
                    <Hash className="w-4 h-4 text-green-600" />
                    <span>Token: {upcomingToken?.token_number}</span>
                  </div>

                  <div className="flex items-center gap-2 col-span-2">
                    <CalendarDays className="w-4 h-4 text-green-600" />
                    <span>
                      {new Date(
                        upcomingToken?.appointment?.appointment_date ?? '',
                      ).toLocaleDateString('en-IN', {
                        day: '2-digit',
                        month: 'short',
                        year: 'numeric',
                      })}
                    </span>
                  </div>
                </div>
              </CardContent>

              <CardFooter className="pb-3 flex items-center justify-between text-sm text-gray-500">
                <p>
                  Status:{' '}
                  <span className="font-semibold text-green-600">
                    {upcomingToken?.status}
                  </span>
                </p>
                <p>{upcomingToken?.appointment?.type}</p>
              </CardFooter>
            </Card>
          </div>
        </div>

        {/* <div className="h-[500px]">
          <AppointmentChart data={monthlyData!} />
        </div> */}
        <div className="bg-background rounded-xl p-0 mt-8">
          <RecentAppointments data={last5Records as any} />
        </div>
      </div>

      {/* RIGHT */}
      {/* <div className="w-full xl:w-[30%]">
        <div className="w-full h-[450px] mb-8">
          <StatSummary data={appointmentdata} total={todayAppointmentCount!} />
        </div>

        <StaffChartContainer />

        <AvailableDoctors data={availableDoctors as any} />
      </div> */}
    </div>
  );
};

export default DoctorDashboard;
