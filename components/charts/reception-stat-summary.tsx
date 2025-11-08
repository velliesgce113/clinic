'use client';

import { Users } from 'lucide-react';
import { useTheme } from 'next-themes';
import { RadialBar, RadialBarChart, ResponsiveContainer } from 'recharts';

import { formatNumber } from '@/utils';
import { Button } from '../ui/button';
import { Card, CardContent, CardFooter, CardHeader } from '../ui/card';
import Link from 'next/link';

export const ReceptionStatSummary = ({
  data,
  total,
}: {
  data: {
    total: number;
    breakdown: { status: string; count: number }[];
  };
  total: number;
}) => {
  const { theme } = useTheme();

  // extract counts safely
  const completed =
    data?.breakdown?.find((b) => b.status === 'COMPLETED')?.count || 0;
  const inProgress =
    data?.breakdown?.find((b) => b.status === 'IN_PROGRESS')?.count || 0;
  const waiting =
    data?.breakdown?.find((b) => b.status === 'WAITING')?.count || 0;

  const dataInfo = [
    {
      name: 'Total',
      count: total,
      fill: 'white',
    },
    {
      name: 'Waiting',
      count: waiting,
      fill: theme !== 'light' ? '#fbbf24' : '#000000', // yellow for waiting
    },
    {
      name: 'In Progress',
      count: inProgress,
      fill: '#3b82f6', // blue
    },
    {
      name: 'Completed',
      count: completed,
      fill: '#22c55e', // green
    },
  ];

  const totalActive = waiting + inProgress + completed;

  return (
    <Card className="w-full max-h-[320px] md:max-h-[300px] h-full">
      {/* TITLE */}
      <CardHeader className="flex flex-row justify-between items-center px-3 md:px-6">
        <h1 className="text-lg font-semibold">Reception Summary</h1>
        <Button
          asChild
          size="sm"
          variant="outline"
          className="font-normal text-xs"
        >
          <Link href="/record/encounters">See details</Link>
        </Button>
      </CardHeader>

      {/* CHART */}
      <CardContent className="h-full py-2">
        <div className="relative w-full h-[65%] -mt-12">
          <ResponsiveContainer>
            <RadialBarChart
              cx="50%"
              cy="50%"
              innerRadius="40%"
              outerRadius="100%"
              barSize={32}
              data={dataInfo}
            >
              <RadialBar dataKey="count" />
            </RadialBarChart>
          </ResponsiveContainer>

          <Users
            size={30}
            className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 text-gray-400"
          />
        </div>

        {/* FOOTER SUMMARY */}
        <CardFooter className="flex justify-center gap-8 md:gap-16 px-0 md:px-6">
          <div className="flex flex-col gap-1 items-center">
            <div className="flex items-center gap-2">
              <div className="w-4 h-4 bg-[#fbbf24] rounded-full" />
              <h1 className="font-bold">{formatNumber(waiting)}</h1>
            </div>
            <h2 className="text-xs text-gray-400">Waiting</h2>
          </div>

          <div className="flex flex-col gap-1 items-center">
            <div className="flex items-center gap-2">
              <div className="w-4 h-4 bg-[#3b82f6] rounded-full" />
              <h1 className="font-bold">{formatNumber(inProgress)}</h1>
            </div>
            <h2 className="text-xs text-gray-400 whitespace-nowrap">
              In Progress
            </h2>
          </div>

          <div className="flex flex-col gap-1 items-center">
            <div className="flex items-center gap-2">
              <div className="w-4 h-4 bg-[#22c55e] rounded-full" />
              <h1 className="font-bold">{formatNumber(completed)}</h1>
            </div>
            <h2 className="text-xs text-gray-400">Completed</h2>
          </div>
        </CardFooter>
      </CardContent>
    </Card>
  );
};
