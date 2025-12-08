'use client';

import { useState } from 'react';
import { Button } from '@/components/ui/button';
import { X, FileText } from 'lucide-react';
import { Table } from '@/components/tables/table';
import { Pagination } from '@/components/pagination';
import SearchInput from '@/components/search-input';
import { DATA_LIMIT } from '@/utils/settings';
import { format } from 'date-fns';
import { PDFViewer } from "@react-pdf/renderer";
import ReferralLetterPDF from "@/components/pdf/ReferralLetterPDF";
import {
  Sheet,
  SheetContent,
  SheetHeader,
  SheetTitle,
} from '@/components/ui/sheet';

const columns = [
  { header: 'Patient', key: 'patient' },
  { header: 'Doctor', key: 'doctor', className: 'hidden md:table-cell' },
  {
    header: 'To Doctor',
    key: 'to_doctor_name',
    className: 'hidden md:table-cell',
  },
  {
    header: 'Speciality',
    key: 'speciality',
    className: 'hidden lg:table-cell',
  },
  { header: 'Created', key: 'created_at', className: 'hidden lg:table-cell' },
  {
    header: "Actions",
    key: "actions",
  }
];

export default function ReferralListClient({
  data = [],
  doctors = [],
  totalPages = 0,
  totalRecords = 0,
  currentPage = 1,
  isAdmin = false,
}: any) {
  const [open, setOpen] = useState(false);
  const [type, setType] = useState('view');
  const [previewData, setPreviewData] = useState<any>(null);

  const openReferalModal = (mode: 'view', item?: any) => {
    setType(mode);
    
    console.log({ item });
    let pdfData = {
      patient: item?.patient,
      diagnosisHistory: item?.diagnoses,
      fromDoctor: item?.fromDoctor,
      referralResponse: {
        detailed_description: item?.detailed_description || "",
        hospital_address: item?.hospital_address || "",
        hospital_name: item?.hospital_name || "",
        hospital_phone: item?.hospital_phone || "",
        notes: item?.notes || "",
        speciality: item?.speciality || "",
        to_doctor_name: item?.to_doctor_name || "",
        created_at: item.created_at,
      },
      vitalsHistory: item?.vitals
    }
    setPreviewData(pdfData);
    setOpen(true);
  };



  const renderRow = (item: any) => {
    return (
      <tr
        key={item.id}
        className="border-b border-gray-200 even:bg-slate-50 py-3 [&>td]:px-2"
      >
        <td className=" py-3">
          {item.patient?.first_name} {item.patient?.last_name}
        </td>

        <td className="hidden md:table-cell py-3">{item.fromDoctor?.name}</td>
        <td className="hidden md:table-cell py-3">{item.to_doctor_name}</td>

        <td className="hidden lg:table-cell max-w-[150px] truncate py-3">
          {item.speciality}
        </td>

        <td className="hidden lg:table-cell py-3">
          {format(new Date(item.created_at), 'dd MMM yyyy')}
        </td>
        <td >
          <Button size="sm" variant="outline"
            onClick={() => openReferalModal('view', item)}
          >
            View
          </Button>
        </td>
      </tr>
    );
  };

  return (
    <div className="bg-white rounded-lg">
      <div className="flex justify-between items-center">
        <h1 className="text-3xl font-semibold">Referral Letters</h1>
      </div>
      <div className="flex items-center justify-between">
        <div className="hidden md:flex items-center gap-2">
          <FileText size={20} className="text-gray-500" />
          <p className="text-2xl font-semibold">{totalRecords}</p>
          <span className="text-gray-600 text-sm">Total Referrals</span>
        </div>

        <div className="flex w-full md:w-fit justify-between md:justify-end gap-2">
          <SearchInput />
        </div>
      </div>
      <div className="border rounded-md px-2 mt-4">
        <Table columns={columns} data={data} renderRow={renderRow} />
        {totalPages > 0 && (
          <Pagination
            totalPages={totalPages}
            currentPage={currentPage}
            totalRecords={totalRecords}
            limit={DATA_LIMIT}
          />
        )}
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
                Referal Letter
              </SheetTitle>
            </SheetHeader>
            <div onClick={() => setOpen(false)}>
              <X className="h-4 w-4" />
              <span className="sr-only">Close</span>
            </div>
          </div>

          <div className="flex-1 mt-4 overflow-hidden">
            <PDFViewer width="100%" height="100%" showToolbar>
              <ReferralLetterPDF data={previewData} />
            </PDFViewer>
          </div>
        </SheetContent>
      </Sheet>
    </div>
  );
}
