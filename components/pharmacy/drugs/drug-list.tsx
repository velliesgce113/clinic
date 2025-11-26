import ActionDialog from "@/components/dialogs/action-dialog";
import { EditDrugForm } from "@/components/dialogs/edit-drug";
import { SearchByCategory } from "@/components/search-by-category";
import SearchInput from "@/components/search-input";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { Drug } from "@prisma/client";
import { format } from "date-fns";
import { Edit, Trash2 } from "lucide-react";

export function DrugList({ data }: { data: Drug[] }) {
  return (
    <div className="space-y-4">
      <div className="flex gap-4">
        <SearchInput />
        <SearchByCategory />
      </div>

      <div className="border rounded-md">
        <Table>
          <TableHeader>
            <TableRow className="lg:uppercase">
              <TableHead>Name</TableHead>
              <TableHead>Category</TableHead>
              <TableHead>Stock</TableHead>
              <TableHead>Price/Unit</TableHead>
              <TableHead>Expiry Date</TableHead>
              <TableHead>Status</TableHead>
              <TableHead>Actions</TableHead>
            </TableRow>
          </TableHeader>

          <TableBody>
            {data?.map((el) => (
              <TableRow key={el?.id}>
                <TableCell>{el?.name}</TableCell>
                <TableCell>{el?.category}</TableCell>
                <TableCell>{el?.quantity}</TableCell>
                <TableCell>RM{el?.pricePerUnit?.toFixed(2)}</TableCell>
                <TableCell>{format(el?.expiryDate, 'yyyy-MM-dd')}</TableCell>
                <TableCell>
                  <Badge
                    variant={el?.quantity > 0 ? 'secondary' : 'destructive'}
                  >
                    {el?.quantity > 0 ? 'In' : 'Out'} Stock
                  </Badge>
                </TableCell>
                <TableCell>
                  <div className="flex gap-2 items-center">
                    <EditDrugForm data={el as any} />
                    <ActionDialog type="delete" id={el.id} deleteType="drug" />
                  </div>
                </TableCell>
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
    </div>
  );
}
