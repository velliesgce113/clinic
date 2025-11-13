import { getVitalSignsData } from "@/utils/services/medical-records";

import { Tabs, TabsContent, TabsList, TabsTrigger } from "../ui/tabs";
import { BloodPressureChart } from "./blood-sugar-cgart";
import { HeartRateChart } from "./heart-rate-chart";
import { HeartRateChart2 } from "./heart-ratechart";

export const BloodChartContainer = async ({ id }: { id: number }) => {
  const { data, average, heartRateData, averageHeartRate } =
    await getVitalSignsData(id);

console.log({ data, average, heartRateData, averageHeartRate });
  return (
    <>
      {/* Blood Pressure chart */}
      <BloodPressureChart data={data} average={average} />

      {/* Heart Rate Card */}
      <Tabs defaultValue="area-chart">
        <TabsList>
          <TabsTrigger value="area-chart" className="text-xs md:text-sm">
            Area Chart
          </TabsTrigger>
          <TabsTrigger value="line-chart" className="text-xs md:text-sm">
            Line Chart
          </TabsTrigger>
        </TabsList>

        <TabsContent value="area-chart">
          <HeartRateChart2 data={heartRateData!} average={averageHeartRate} />
        </TabsContent>
        <TabsContent value="line-chart">
          <HeartRateChart data={heartRateData!} average={averageHeartRate} />
        </TabsContent>
      </Tabs>
    </>
  );
};
