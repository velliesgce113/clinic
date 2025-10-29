import { Navbar } from "@/components/navbar";
import { Sidebar } from "@/components/sidebar";
import React from "react";
import { getRole } from '@/utils/roles';

const ProtectedLayout = async({ children }: { children: React.ReactNode }) => {
    const role = await getRole();
  return (
    <div className="w-full h-screen flex bg-background">
      <div className="w-[14%] md:w-[8%] lg:w-[16%] xl:w-[14%]">
        <Sidebar role={role} />
      </div>
      <main className="w-[86%] md:w-[92%] lg:w-[84%] xl:w-[86%]  flex flex-1 flex-col h-full">
        <Navbar />
        <div className="flex-1 p-4  overflow-auto">{children}</div>
      </main>
    </div>
  );
};

export default ProtectedLayout;
