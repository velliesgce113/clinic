import { currentUser } from "@clerk/nextjs/server";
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
import Link from "next/link";
import {
  Card,
  CardContent,
  CardFooter,
  CardHeader,
} from '@/components/ui/card';
import { AvailableDoctors } from "@/components/available-doctors";
import { StatCard } from "@/components/cards/stat-card";
import { AppointmentChart } from "@/components/charts/appointment-chart";
import { StaffChartContainer } from "@/components/charts/stat-chart-container";
import { StatSummary } from "@/components/charts/stat-summary";
import { RecentAppointments } from "@/components/tables/recent-appointment";
import { Button } from "@/components/ui/button";
import { isAuthenticatedUser } from "@/utils/is-authenticated";
import { getDoctorDashboardStatistics } from "@/utils/services/doctor";
import { formatNumber } from '@/utils';
import { cn } from '@/lib/utils';

const CardIcon = ({ icon: Icon }: { icon: LucideIcon }) => {
  return <Icon />;
};
const DoctorDashboard = async () => {
  await isAuthenticatedUser();

  const user = await currentUser();
  const data = await getDoctorDashboardStatistics();

  if (!data) {
    return null;
  }

  const {
    totalPatient,
    appointmentCounts,
    last5Records,
    totalAppointments,
    availableDoctors,
    monthlyData,
    totalNurses,
    encounterCount,
    upcomingToken,
  } = data;

  const cardData = [
    {
      title: "Patients",
      value: totalPatient,
      icon: Users,
      className: "bg-blue-600/15",
      iconClassName: "bg-blue-600/25 text-blue-600",
      note: "Total patients",
      link: "/record/patients",
    },
    {
      title: "Nurses",
      value: totalNurses,
      icon: User,
      className: "bg-rose-600/15",
      iconClassName: "bg-rose-600/25 text-rose-600",
      note: "Total nurses",
      link: "",
    },
    {
      title: "Appointments",
      value: totalAppointments,
      icon: BriefcaseBusiness,
      className: "bg-yellow-600/15",
      iconClassName: "bg-yellow-600/25 text-yellow-600",
      note: "Total appointments",
      link: "/record/appointments",
    },
    {
      title: "Consultation",
      value: appointmentCounts?.COMPLETED,
      icon: BriefcaseMedical,
      className: "bg-emerald-600/15",
      iconClassName: "bg-emerald-600/25 text-emerald-600",
      note: "Total consultation",
      link: "/record/appointments",
    },
  ];

  return (
    <div className="rounded-xl py-6 px-3 flex flex-col xl:flex-row gap-6">
      {/* LEFT */}
      <div className="w-full xl:w-[69%]">
        <div className="bg-background rounded-xl p-4 mb-8">
          <div className="flex items-center justify-between mb-6">
            <h1 className="text-lg xl:text-2xl font-semibold">
              Welcome, Dr. {user?.firstName}
            </h1>
            <div className="space-x-2">
              <Button size="sm" variant="outline" asChild>
                <Link href={`/record/doctors/${user?.id}`}>View Profile</Link>
              </Button>
            </div>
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
            <Card className="w-full md:w-[330px] 2xl:w-[250px] bg-[#f5dce7]">
              <CardHeader className="flex flex-row items-center justify-between py-3 capitalize">
                <h3>Encounter</h3>
                <Button
                  asChild
                  size="sm"
                  variant="outline"
                  className="font-normal text-xs bg-transparent p-2 h-0 hover:underline"
                >
                  <Link href="/record/encounters">See details</Link>
                </Button>
              </CardHeader>

              <CardContent>
                <div className="flex items-center gap-4">
                  <div className="w-10 h-10 rounded-full flex items-center justify-center bg-blue-600/25 text-blue-600">
                    <CardIcon icon={Stethoscope} />
                  </div>

                  <h2 className="text-2xl 2xl:text-3xl font-semibold">
                    {formatNumber(encounterCount?.total || 0)}
                  </h2>
                </div>
              </CardContent>

              <CardFooter className="pb-3">
                {encounterCount?.breakdown &&
                encounterCount.breakdown.length > 0 ? (
                  <div className="flex flex-wrap gap-3 text-sm text-gray-600">
                    {encounterCount.breakdown.map((item) => (
                      <div
                        key={item.status}
                        className="flex items-center gap-1 bg-blue-500/10 px-2 py-1 rounded-full"
                      >
                        <span className="font-medium capitalize">
                          {item.status}
                        </span>
                        <span className="text-blue-600 font-semibold">
                          {item.count}
                        </span>
                      </div>
                    ))}
                  </div>
                ) : (
                  <p className="text-sm text-gray-500">No encounters today</p>
                )}
              </CardFooter>
            </Card>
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
                  <Link href="/queue">See all</Link>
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

        <div className="h-[500px]">
          <AppointmentChart data={monthlyData!} />
        </div>
        <div className="bg-background rounded-xl p-0 mt-8">
          <RecentAppointments data={last5Records as any} />
        </div>
      </div>

      {/* RIGHT */}
      <div className="w-full xl:w-[30%]">
        <div className="w-full h-[450px] mb-8">
          <StatSummary data={appointmentCounts} total={totalAppointments!} />
        </div>

        <StaffChartContainer />

        <AvailableDoctors data={availableDoctors as any} />
      </div>
    </div>
  );
};

export default DoctorDashboard;
