import { format } from 'date-fns';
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
  ClipboardList,
  CheckCircle2,
  Hourglass,
} from 'lucide-react';
import { StatCard } from '@/components/cards/stat-card';
import { ReceptionStatSummary } from '@/components/charts/reception-stat-summary';
import { AddVitalSigns } from '@/components/dialogs/add-vital-signs';
import { ViewAppointment } from '@/components/dialogs/view-appointment';
import { ProfileImage } from '@/components/profile-image';
import SearchInput from '@/components/search-input';
import { AppointmentStatusIndicator } from '@/components/status';
import { Table } from '@/components/tables/table';
import { Button } from '@/components/ui/button';
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
  CardFooter,
} from '@/components/ui/card';
import Link from 'next/link';
import { SearchParamsProps } from '@/types';
import { isAuthenticatedUser } from '@/utils/is-authenticated';
import { getReceptionDashboardStatistics } from '@/utils/services/reception';

import { formatNumber } from '@/utils';
import { cn } from '@/lib/utils';

import { columns, DataProps } from '../record/appointments/page';

const CardIcon = ({ icon: Icon }: { icon: LucideIcon }) => {
  return <Icon />;
};
const ReceptionPage = async (props: SearchParamsProps) => {
  await isAuthenticatedUser();

  const searchParams = await props.searchParams;
  const searchQuery = (searchParams?.q || '') as string;

  const data = await getReceptionDashboardStatistics(searchQuery);

  if (!data) {
    return null;
  }

  const {
    totalDoctors,
    encounterCount,
    upcomingToken,
  } = data;


const completed =
  encounterCount?.breakdown?.find((b) => b.status === 'COMPLETED')?.count || 0;

const inProgress =
  encounterCount?.breakdown?.find((b) => b.status === 'IN_PROGRESS')?.count ||
  0;

const waiting =
  encounterCount?.breakdown?.find((b) => b.status === 'WAITING')?.count || 0;

const total = encounterCount?.total || 0;

const cardData = [
  {
    title: 'Doctors',
    value: totalDoctors,
    icon: User,
    className: 'bg-rose-600/15',
    iconClassName: 'bg-rose-600/25 text-rose-600',
    note: 'Available doctors',
    link: '#',
  },
  // 👇 New Reception / Encounter Stats
  {
    title: 'Total Tokens',
    value: total,
    icon: ClipboardList,
    className: 'bg-indigo-600/15',
    iconClassName: 'bg-indigo-600/25 text-indigo-600',
    note: 'Total tokens generated today',
    link: '/record/encounters',
  },
  {
    title: 'Completed',
    value: completed,
    icon: CheckCircle2,
    className: 'bg-emerald-600/15',
    iconClassName: 'bg-emerald-600/25 text-emerald-600',
    note: 'Completed encounters',
    link: '/record/encounters?q=COMPLETED',
  },
  {
    title: 'In Progress',
    value: inProgress,
    icon: Clock,
    className: 'bg-yellow-600/15',
    iconClassName: 'bg-yellow-600/25 text-yellow-600',
    note: 'Ongoing encounters',
    link: '/record/encounters?q=IN_PROGRESS',
  },
  {
    title: 'Waiting',
    value: waiting,
    icon: Hourglass,
    className: 'bg-rose-600/15',
    iconClassName: 'bg-rose-600/25 text-rose-600',
    note: 'Patients waiting in queue',
    link: '/record/encounters?q=WAITING',
  },
];


  const receptionStats = {
    total: total,
    breakdown: [
      { status: 'COMPLETED', count: completed },
      { status: 'IN_PROGRESS', count: inProgress },
      { status: 'WAITING', count: waiting },
    ],
  };



  return (
    <div className="">
      <Card className="rounded-xl flex flex-col xl:flex-row gap-6 cursor-pointer">
        {/* LEFT */}
        <div className="w-full xl:w-[69%]">
          <div className="rounded-xl p-4 mb-8">
            <div className="flex items-center justify-between mb-4">
              <h1 className="text-lg font-semibold">Statistics</h1>
              <div className="space-x-2">
                <Button variant="outline">
                  {format(new Date(), 'dd-MMM-yyyy')}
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
        </div>

        <div className="w-[30%] h-[300px] mb-8">
          <ReceptionStatSummary
            data={receptionStats}
            total={receptionStats.total}
          />
        </div>
      </Card>

      <Card className="mt-4">
        <CardHeader>
          <div className="flex items-center justify-between">
            <div>
              <CardTitle>Upcoming Appointments</CardTitle>
              <CardDescription>
                Appointments scheduled for today, {new Date().toDateString()}
              </CardDescription>
            </div>
          </div>
        </CardHeader>

        <CardContent>
          <div className="bg-white rounded-xl mb-8">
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
        </CardContent>
      </Card>
    </div>
  );
};

export default ReceptionPage;
