'use client';

import { useState } from 'react';
import { Button } from '@/components/ui/button';
import { X, FileText } from 'lucide-react';
import { Pagination } from '@/components/pagination';
import SearchInput from '@/components/search-input';
import { format } from 'date-fns';
import { PDFViewer } from "@react-pdf/renderer";
import PaymentReceiptPDF from "@/components/pdf/PaymentReceiptPDF";
import {
  Sheet,
  SheetContent,
  SheetHeader,
  SheetTitle,
} from '@/components/ui/sheet';

import { BriefcaseBusiness } from "lucide-react";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { formatNumberToCurrency } from "@/utils";
import { DATA_LIMIT } from "@/utils/settings";



export default function PaymentListClient({
  data = [],
  totalPages = 0,
  totalRecord = 0,
  currentPage = 1,
}: any) {
  const [open, setOpen] = useState(false);
  const [type, setType] = useState('view');
  const [previewData, setPreviewData] = useState<any>(null);

  const openPaymentModal = (mode: 'view', item?: any) => {
    setType(mode);
    // let pdfData = {
    //   patient: item?.patient,
    //   diagnosisHistory: item?.diagnoses,
    //   fromDoctor: item?.fromDoctor,
    //   referralResponse: {
    //     detailed_description: item?.detailed_description || "",
    //     hospital_address: item?.hospital_address || "",
    //     hospital_name: item?.hospital_name || "",
    //     hospital_phone: item?.hospital_phone || "",
    //     notes: item?.notes || "",
    //     speciality: item?.speciality || "",
    //     to_doctor_name: item?.to_doctor_name || "",
    //   },
    //   vitalsHistory: item?.vitals
    // }
    setPreviewData(item);
    setOpen(true);
  };




  return (
    <div className="bg-white rounded-lg">
      <div className="flex justify-between items-center">
        <h1 className="text-3xl font-semibold">Payments</h1>
      </div>
      <div className="flex items-center justify-between p-4">
        <div className="hidden lg:flex items-center gap-1">
          <BriefcaseBusiness size={20} className="text-gray-500" />
          <p className="text-2xl font-semibold">{totalRecord}</p>
          <span className="text-gray-600 text-sm xl:text-base">
            total payments
          </span>
        </div>
        <div className="flex gap-4">
          <SearchInput />
        </div>
      </div>

      <div className="rounded-md border">
        <Table>
          <TableHeader>
            <TableRow className="lg:uppercase">
              <TableHead>ID</TableHead>
              <TableHead>Date/Time</TableHead>
              <TableHead>Patient</TableHead>
              <TableHead>Amount</TableHead>
              <TableHead>Mode</TableHead>
              <TableHead>Aciton</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {data?.length < 1 && (
              <tr className="">
                <td className="text-gray-400 text-base py-4 pl-2">
                  No Data found
                </td>
              </tr>
            )}
            {data?.map((el: any, index: any) => (
              <TableRow key={el.id}>
                <TableCell>{el?.id}</TableCell>
                <TableCell>
                  {format(el?.created_at, "yyyy-MM-dd h:m a")}
                </TableCell>
                <TableCell>
                  {el?.payment?.patient?.first_name +
                    " " +
                    el?.payment?.patient?.last_name}
                </TableCell>
                <TableCell>{formatNumberToCurrency(el.amount)}</TableCell>
                <TableCell>{el?.method}</TableCell>
                <TableCell>
                  <Button size="sm" variant="outline"
                    onClick={() => openPaymentModal('view', el)}
                  >
                    View Receipt
                  </Button>
                </TableCell>
              </TableRow>
            ))}
          </TableBody>
        </Table>
      </div>

      <div>
        <Pagination
          totalRecords={totalRecord!}
          currentPage={currentPage!}
          totalPages={totalPages!}
          limit={DATA_LIMIT}
        />
      </div>
      <Sheet open={open} onOpenChange={setOpen}>
        <SheetContent
          className="rounded-xl rounded-r-xl md:h-[90%] md:top-[5%] md:w-[50%] overflow-y-hidden mx-[25%] flex flex-col"
          side="top"
          onPointerDownOutside={(e) => e.preventDefault()}
        >
          <div className="flex justify-between mb-4">
            <SheetHeader>
              <SheetTitle>
                Payment Receipt
              </SheetTitle>
            </SheetHeader>
            <div onClick={() => setOpen(false)}>
              <X className="h-4 w-4" />
              <span className="sr-only">Close</span>
            </div>
          </div>

          <div className="flex-1 mt-4 overflow-hidden">
            <PDFViewer width="100%" height="100%" showToolbar>
              <PaymentReceiptPDF data={previewData} />
            </PDFViewer>
          </div>
        </SheetContent>
      </Sheet>
    </div>


  );
}
