import { format } from "date-fns";
import { BriefcaseBusiness, BriefcaseMedical, User, Users } from "lucide-react";

import { StatCard } from "@/components/cards/stat-card";
import { StatSummary } from "@/components/charts/stat-summary";
import { Button } from "@/components/ui/button";
import {
  Card,
} from "@/components/ui/card";
import { SearchParamsProps } from "@/types";
import { isAuthenticatedUser } from "@/utils/is-authenticated";
import { getNursesDashboardStatistics } from "@/utils/services/nurses";


const NursePage = async (props: SearchParamsProps) => {
  await isAuthenticatedUser();

  const searchParams = await props.searchParams;
  const searchQuery = (searchParams?.q || "") as string;

  const data = await getNursesDashboardStatistics(searchQuery);

  if (!data) {
    return null;
  }

  const {
    appointmentCounts,
    totalAppointments,
    appointments,
    monthlyData,
    totalDoctors,
  } = data;

  const cardData = [
    {
      title: "Appointments",
      value: totalAppointments,
      icon: Users,
      className: "bg-blue-600/15",
      iconClassName: "bg-blue-600/25 text-blue-600",
      note: "Today's appointment",
      link: "/manage-patients",
    },
    {
      title: "Doctors",
      value: totalDoctors,
      icon: User,
      className: "bg-rose-600/15",
      iconClassName: "bg-rose-600/25 text-rose-600",
      note: "Available doctors",
      link: "/manage-doctors",
    },
    {
      title: "Appointments",
      value: appointmentCounts?.PENDING,
      icon: BriefcaseBusiness,
      className: "bg-yellow-600/15",
      iconClassName: "bg-yellow-600/25 text-yellow-600",
      note: "Pending appointments",
      link: "/manage-appointments",
    },
    {
      title: "Consultation",
      value: appointmentCounts?.COMPLETED,
      icon: BriefcaseMedical,
      className: "bg-emerald-600/15",
      iconClassName: "bg-emerald-600/25 text-emerald-600",
      note: "Completed appointments",
      link: "/manage-appointments",
    },
  ];

  return (
    <div className="">
      <Card className="rounded-xl flex flex-col xl:flex-row gap-6 cursor-pointer p-4">
        {/* LEFT */}
        <div className="w-full xl:w-[69%]">
          <div className="rounded-xl p-4 mb-8">
            <div className="flex items-center justify-between mb-4">
              <h1 className="text-lg font-semibold">Statistics</h1>
              <div className="space-x-2">
                <Button variant="outline">
                  {format(new Date(), "dd-MMM-yyyy")}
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
          <StatSummary data={appointmentCounts} total={totalAppointments!} />
        </div>
      </Card>
    </div>
  );
};

export default NursePage;
