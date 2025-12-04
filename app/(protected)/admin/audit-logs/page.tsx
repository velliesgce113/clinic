import { BriefcaseBusiness } from "lucide-react";
import Link from "next/link";

import ActionDialog from "@/components/dialogs/action-dialog";
import { Pagination } from "@/components/pagination";
import SearchInput from "@/components/search-input";
import { Table } from "@/components/tables/table";
import { Card } from "@/components/ui/card";
import { getFormatTime } from "@/utils";
import { isAuthenticatedUser } from "@/utils/is-authenticated";
import { checkRole } from "@/utils/roles";
import { getAuditLogs } from "@/utils/services/audit-logs";
import { DATA_LIMIT } from "@/utils/settings";
import { AuditLog } from "@prisma/client";

const columns = [
  {
    header: "User ID",
    key: "user_id",
    className: "hidden md:table-cell",
  },
  {
    header: "Action",
    key: "action",
    className: "hidden md:table-cell",
  },
  {
    header: "Timestamp",
    key: "timestamp",
    className: "hidden md:table-cell",
  },
  {
    header: "details",
    key: "details",
    className: "hidden xl:table-cell",
  },
];

const AuditLogPage = async (props: {
  searchParams: Promise<{ [key: string]: string | string[] | undefined }>;
}) => {
  await isAuthenticatedUser();

  const searchParams = await props.searchParams;
  const page = (searchParams?.p || "1") as string;
  const isAdmin = await checkRole("ADMIN");

  const { data, totalRecord, currentPage, totalPages } = await getAuditLogs({
    page,
    limit: DATA_LIMIT,
  });

  const renderRow = (item: AuditLog) => (
    <tr
      key={item?.id}
      className="border-b border-gray-200 dark:border-gray-800 even:bg-blue-50  dark:even:bg-transparent text-sm hover:bg-slate-50 dark:hover:bg-gray-900 cursor-pointer"
    >
      <td className="flex items-center gap-2 md:gap-4 py-2 xl:py-4">
        {item?.user?.name}
      </td>

      <td className="hidden md:table-cell">{item?.action}</td>
      <td className="hidden md:table-cell capitalize">
        {getFormatTime(item?.created_at)}
      </td>

      <td className="hidden xl:table-cell w-[50%]">
        <p className="line-clamp-1">{item?.details!}</p>
      </td>
    </tr>
  );

  return (
    <div className="bg-white rounded-lg">
      <div className="flex justify-between items-center">
        <h1 className="text-3xl font-semibold">Logs</h1>
      </div>
    <div className="rounded-xl ">
      <div className="flex items-center justify-between">
        <div className="hidden lg:flex items-center gap-1">
          <BriefcaseBusiness size={20} className="text-gray-500" />
          <p className="text-2xl font-semibold">{totalRecord}</p>
          <span className="text-gray-600 text-sm xl:text-base">
            total logs
          </span>
        </div>
      </div>

        <div className="border rounded-md px-2 mt-4">
        <Table columns={columns} renderRow={renderRow} data={data!} />
        <Pagination
          totalRecords={totalRecord!}
          currentPage={currentPage!}
          totalPages={totalPages!}
          limit={DATA_LIMIT}
        />
        </div>
      </div>
    </div>
  );
};

export default AuditLogPage;
