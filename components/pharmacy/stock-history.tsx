import { Badge } from "@/components/ui/badge";
import {
  Table,
  TableBody,
  TableCell,
  TableFooter,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import db from "@/lib/db";
import { format } from "date-fns";

export const StockHistory = async () => {
  const data = await db.stockUpdate.findMany({
    take: 10,
    orderBy: { updatedAt: "desc" },
    include: {
      drug: { select: { name: true } },
      updatedBy: { select: { name: true } },
    },
  });

  if (!data) return null;

  return (
    <div className="rounded-md border">
      <Table>
        <TableHeader>
          <TableRow className="lg:uppercase">
            <TableHead>Date</TableHead>
            <TableHead>Drug</TableHead>
            <TableHead>Type</TableHead>
            <TableHead>Previous Qty</TableHead>
            <TableHead>New Qty</TableHead>
            <TableHead>Updated By</TableHead>
            <TableHead>Notes</TableHead>
          </TableRow>
        </TableHeader>
        <TableBody>
          {data?.map((el) => (
            <TableRow key={el?.id}>
              <TableCell>{format(el?.updatedAt, 'yyyy-MM-dd h:m a')}</TableCell>
              <TableCell>{el?.drug?.name}</TableCell>
              <TableCell>
                <Badge
                  variant={el?.type === 'RESTOCK' ? 'secondary' : 'default'}
                >
                  {el?.type}
                </Badge>
              </TableCell>
              <TableCell>{el?.previousQuantity}</TableCell>
              <TableCell>{el?.newQuantity}</TableCell>
              <TableCell>{el?.updatedBy?.name}</TableCell>
              <TableCell>{el?.notes}</TableCell>
            </TableRow>
          ))}
          {data?.length < 1 && (
            <tr className="">
              <td className="text-gray-400 text-base py-4 pl-2">
                No Data found
              </td>
            </tr>
          )}
        </TableBody>
      </Table>
    </div>
  );
};
