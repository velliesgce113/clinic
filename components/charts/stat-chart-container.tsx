import db from "@/lib/db";
import { StaffStats } from "./staff-stats";

const colors = ["#24414d", "#e76e50", "#2a9d90", "#f4a462", "#e8c468"];

export const StaffChartContainer = async () => {
  const [data, patient, staff] = await Promise.all([
    db.user.groupBy({
      by: ['role'],
      where: { role: { not: 'ADMIN' } },
      _count: { role: true },
    }),
    db.patient.count(),
    db.user.count({ where: { role: { not: 'ADMIN' } } }),
  ]);

  if (!data) return null;

  const result = data?.map((st, index) => ({
    label: st.role,
    count: st._count.role,
    fill: colors[index],
  }));
console.log(result, patient, staff);
  return <StaffStats data={result} patient={patient} staff={staff} />;
};
