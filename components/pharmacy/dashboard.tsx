import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert";
import { Card } from "@/components/ui/card";
import { Drug } from "@prisma/client";
import { AlertCircle, Calendar, Package, TrendingDown } from "lucide-react";
import Link from "next/link";
import { Button } from "../ui/button";
import { StatCard } from '@/components/cards/stat-card';
import {
  User,
  ListOrdered,
  LucideIcon,
  Clock,
  CalendarDays,
  Hash,
  ClipboardList,
  CheckCircle2,
  Hourglass,
  BriefcaseMedical,
  BriefcaseBusiness,
} from 'lucide-react';

export const PharmacyDashboard = ({
  totalDrugs,
  totalLowStockList,
  expiringSoonDrugs,
  totalIssuedDrugs,
  expiringDrugList,
}: {
  totalDrugs: number;
  totalLowStockList: any;
  expiringSoonDrugs: number;
  totalIssuedDrugs: number;
  expiringDrugList: Drug[];
}) => {
  const cardData = [
    {
      title: 'Total Drugs',
      value: totalDrugs || 0,
      icon: Package,
      className: 'bg-indigo-600/15',
      iconClassName: 'bg-indigo-600/25 text-indigo-600',
      note: 'Total Drugs',
      link: '#',
    },
    {
      title: 'Low Stock',
      value: totalLowStockList?.length || 0,
      icon: TrendingDown,
      className: 'bg-red-600/15',
      iconClassName: 'bg-red-600/25 text-red-600',
      note: 'Low Stock',
      link: '#',
    },
    {
      title: 'Expiring Soon',
      value: expiringSoonDrugs || 0,
      icon: Calendar,
      className: 'bg-emerald-600/15',
      iconClassName: 'bg-emerald-600/25 text-emerald-600',
      note: 'Expiring Soon',
      link: '#',
    },
  ];
  return (
    <>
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
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
        {totalLowStockList.length > 0 && (
          <div className="col-span-full">
            <Alert variant="destructive">
              <AlertCircle className="h-4 w-4" />
              <AlertTitle>Low Stock Alert</AlertTitle>
              <AlertDescription className="flex gap-1">
                The following drugs are running low on stock:
                {totalLowStockList?.map((drug: any, id: any) => (
                  <ul key={drug.id} className="font-semibold">
                    {drug.name} ({drug.quantity} units)
                    {id < expiringDrugList.length - 1 && ', '}
                  </ul>
                ))}
                {totalLowStockList > 5
                  ? ` and ${totalLowStockList - 5} more`
                  : ''}
              </AlertDescription>
              <div className="mt-4">
                <Button variant="ghost" className="hover:underline">
                  <Link href="/pharmacy/drugs/low-stock">View Details</Link>
                </Button>
              </div>
            </Alert>
          </div>
        )}

        {expiringSoonDrugs > 0 && (
          <div className="col-span-full">
            <Alert variant="destructive">
              <AlertCircle className="h-4 w-4" />
              <AlertTitle>Expiry Soon Alert</AlertTitle>
              <AlertDescription className="flex gap-1">
                The following drugs are running low on stock:
                {expiringDrugList?.map((drug, id) => (
                  <ul key={drug.id} className="font-semibold">
                    {drug.name} ({drug.quantity} units)
                    {id < expiringDrugList.length - 1 && ', '}
                  </ul>
                ))}
                {expiringSoonDrugs > 5
                  ? ` and ${expiringSoonDrugs - 5} more`
                  : ''}
              </AlertDescription>
              <div className="mt-4">
                <Button variant="ghost" className="hover:underline">
                  <Link href="/pharmacy/drugs/expire">View Details</Link>
                </Button>
              </div>
            </Alert>
          </div>
        )}
      </div>
    </>
  );
};
