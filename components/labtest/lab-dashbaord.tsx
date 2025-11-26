import { Activity, CheckCircle2, Clock, XCircle } from 'lucide-react';

import { Card } from '@/components/ui/card';
import { getLabDashboardStats } from '@/utils/services/lab';

import { LabTestChart } from '../charts/lab-test-chart';
import { RecentTests } from './recent-test';
import { StatCard } from '@/components/cards/stat-card';

export const LabDashboardContainer = async () => {
  const { pending, completed, cancelled, recentRecords, totalTest, groupData } =
    await getLabDashboardStats();

  const cardData = [
    {
      title: 'Total Tests',
      value: totalTest || 0,
      icon: Activity,
      className: 'bg-indigo-600/15',
      iconClassName: 'bg-indigo-600/25 text-indigo-600',
      note: 'Total Lab Test for this year',
      link: '#',
    },
    {
      title: 'Completed',
      value: completed || 0,
      icon: CheckCircle2,
      className: 'bg-red-600/15',
      iconClassName: 'bg-red-600/25 text-red-600',
      note: 'Total completed Test for this year',
      link: '#',
    },
    {
      title: 'Pending',
      value: pending || 0,
      icon: Clock,
      className: 'bg-emerald-600/15',
      iconClassName: 'bg-emerald-600/25 text-emerald-600',
      note: 'Total pending Test for this year',
      link: '#',
    },
    {
      title: 'Cancelled',
      value: cancelled || 0,
      icon: XCircle,
      className: 'bg-emerald-600/15',
      iconClassName: 'bg-emerald-600/25 text-emerald-600',
      note: 'Total cancelled Test for this year',
      link: '#',
    },
  ];

  return (
    <div className="space-y-8">
      <Card className="flex flex-col xl:flex-row gap-6 cursor-pointer mb-2">
        {/* LEFT */}
        <div className="w-full ">
          <div className="rounded-xl p-4 mb-8">
            <div className="flex items-center justify-between mb-4">
              <h1 className="text-lg font-semibold">Dashboard</h1>
            </div>
            <div className="w-full flex flex-wrap gap-5">
              {cardData?.map((i, id) => (
                <StatCard
                  key={id}
                  title={i.title}
                  value={i.value!}
                  icon={i?.icon}
                  className={i.className}
                  note={i.note}
                  iconClassName={i.iconClassName}
                  link={i.link}
                />
              ))}
            </div>
          </div>
        </div>
      </Card>

      <div className="h-[500px]">
        <LabTestChart data={groupData as any} />
      </div>
      <RecentTests data={recentRecords as any} />
    </div>
  );
};
