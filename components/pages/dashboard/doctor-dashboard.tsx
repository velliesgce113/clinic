'use client';

import { useState, useEffect } from 'react';
import { Button } from '@/components/ui/button';
import { StatCard } from '@/components/cards/stat-card';
import {
  BriefcaseBusiness,
  BriefcaseMedical,
  ListOrdered,
  Hash,
  CalendarDays,
  LucideIcon,
  CircleStop,
  Play,
} from 'lucide-react';
import Link from 'next/link';
import {
  Card,
  CardContent,
  CardFooter,
  CardHeader,
} from '@/components/ui/card';
import { cn } from '@/lib/utils';
import {
  getConsultationStatus,
  startDoctorConsultation,
  startConsultation,
  stopConsultation,
} from '@/app/actions/appointment';
import { toast } from 'sonner';
import { useRouter } from 'next/navigation';

const CardIcon = ({ icon: Icon }: { icon: LucideIcon }) => <Icon />;

export default function DoctorDashboardClient({
  user,
  userRole,
  stats,
  userId,
}: any) {
  const {
    appointmentCounts,
    encounterCount,
    upcomingToken,
    todayAppointmentCount,
    totalEncounterPendingCount,
    ongoingEncounterPendingCount,
  } = stats || {};

  const router = useRouter();
  const [loading, setLoading] = useState(false);
  const [isActive, setIsActive] = useState(false);

  const waitingCount =
    encounterCount?.breakdown?.find((i: any) => i.status === 'WAITING')
      ?.count || 0;

  const totalCompletedOrBilling = Number(appointmentCounts?.COMPLETED) || 0;

  const cardData = [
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
      value: appointmentCounts?.PENDING ?? 0,
      icon: BriefcaseMedical,
      className: 'bg-red-600/15',
      iconClassName: 'bg-red-600/25 text-red-600',
      note: 'Pending appointments',
      link: '#',
    },
    {
      title: 'Completed Appointments',
      value: totalCompletedOrBilling,
      icon: BriefcaseMedical,
      className: 'bg-emerald-600/15',
      iconClassName: 'bg-emerald-600/25 text-emerald-600',
      note: 'Completed Appointments',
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

  useEffect(() => {
    fetchConsultationStatus();
  }, []);

  const fetchConsultationStatus = async () => {
    setLoading(true);
    const res = await getConsultationStatus(userId);

    if (res.success) {
      setIsActive(res.is_active);
      setLoading(false);
    } else {
      setLoading(false);
      toast.error(res.message || 'Error checking consultation');
    }
  };

  const startStopConsultation = async () => {
    setLoading(true);
    const res = isActive
      ? await stopConsultation(userId)
      : await startConsultation(userId);

    if (res.success) {
      let isActive: boolean = res?.data?.is_active ? true : false;
      setIsActive(isActive);
      setLoading(false);
      if (isActive) {
        startDoctorConsultations();
      } else if (!isActive) {
        toast.success(
          res.message ||
          (isActive
            ? 'Consultation stopped successfully'
            : 'Consultation started successfully'),
        );
      }
    } else {
      setLoading(false);
      toast.error(res.message || 'Error checking consultation');
    }
  };

  const startDoctorConsultations = async () => {
    const res = await startDoctorConsultation(userId);
    // 3️⃣ Show result
    if (res?.success) {
      toast.success(
        res.message ||
        (isActive
          ? 'Consultation stopped successfully'
          : 'Consultation started successfully'),
      );
      fetchConsultationStatus();
      router.refresh();
    } else {
      fetchConsultationStatus();
      toast.error(
        res?.message ||
        (isActive
          ? 'Failed to stop consultation'
          : 'Failed to start consultation'),
      );
    }
  };

  return (
    <div className="rounded-xl py-6 px-3 flex flex-col xl:flex-row gap-6">
      <div className="w-full">
        <div className="bg-background rounded-xl p-4 mb-8">
          <div className="flex items-center justify-between mb-4">
            <div className="hidden lg:flex items-center gap-1">
              <h2 className="text-xl xl:text-2xl font-semibold">
                {' '}
                Welcome, Dr. {user?.name}
              </h2>
            </div>
            <div className="w-full lg:w-fit flex items-center justify-between lg:justify-start gap-2">
              {userRole === 'doctor' && (
                <>
                  <Button
                    disabled={loading}
                    onClick={() => {
                      startStopConsultation();
                    }}
                    className={
                      isActive
                        ? 'bg-red-600 hover:bg-red-700'
                        : 'bg-green-600 hover:bg-green-700'
                    }
                  >
                    {loading ? (
                      'Processing...'
                    ) : isActive ? (
                      <>
                        <CircleStop size={16} className="mr-1" /> Stop
                        Consultation
                      </>
                    ) : (
                      <>
                        <Play size={16} className="mr-1" /> Start Consultation
                      </>
                    )}
                  </Button>
                </>
              )}
            </div>
          </div>

          <div className="w-full flex flex-wrap gap-5">
            {cardData?.map((i, id) => (
              <StatCard
                key={id}
                title={i.title}
                value={i.value}
                icon={i.icon}
                className={i.className}
                note={i.note}
                iconClassName={i.iconClassName}
                link={i?.link}
              />
            ))}
          </div>
        </div>

        {/* NEXT TOKEN CARD */}
        <div className="bg-white rounded-xl p-4 mb-8">
          <h2 className="text-lg xl:text-2xl font-semibold mb-4">
            Encounter Details
          </h2>

          <Card
            className={cn('w-full md:w-[330px] 2xl:w-[250px] bg-[#dcf5f2]')}
          >

            <CardHeader className="flex flex-row items-center justify-between py-3 capitalize">
              <h3>Next Token</h3>
              <Button
                asChild
                size="sm"
                variant="outline"
                className="text-xs p-2 bg-transparent hover:underline"
              >
                <Link href="/record/encounters">See all</Link>
              </Button>
            </CardHeader>

            <CardContent className="space-y-4">
              {
                upcomingToken ? <>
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
                        {upcomingToken?.patient?.gender}
                      </p>
                    </div>
                  </div>

                  <div className="grid grid-cols-2 gap-2 text-sm">
                    <div className="flex items-center gap-2">
                      <Hash className="w-4 h-4 text-green-600" />
                      <span>Token: {upcomingToken?.token_number || "-"}</span>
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
                </> : <p className="text-lg text-gray-500 capitalize">
                  No Tokens
                </p>
              }

            </CardContent>
            {
              upcomingToken && <CardFooter className="pb-3 flex items-center justify-between text-sm text-gray-500">
                <p>
                  Status:{' '}
                  <span className="font-semibold text-green-600">
                    {upcomingToken?.status}
                  </span>
                </p>
                <p>{upcomingToken?.appointment?.type}</p>
              </CardFooter>
            }

          </Card>
        </div>
      </div>
    </div>
  );
}
