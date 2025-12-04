'use client';

import { useState } from 'react';
import { Button } from '@/components/ui/button';
import { X, FileText } from 'lucide-react';
import { Table } from '@/components/tables/table';
import { Pagination } from '@/components/pagination';
import SearchInput from '@/components/search-input';
import { DATA_LIMIT } from '@/utils/settings';
import { format } from 'date-fns';
import {
  Sheet,
  SheetContent,
  SheetHeader,
  SheetTitle,
} from '@/components/ui/sheet';
import { PDFViewer } from "@react-pdf/renderer";
import MedicalCertificatePDF from "@/components/pdf/MedicalCertificatePDF";

const columns = [
  { header: 'Patient', key: 'patient' },
  { header: 'Doctor', key: 'doctor', className: 'hidden md:table-cell' },
  { header: 'Sickness', key: 'sickness', className: 'hidden lg:table-cell' },
  { header: 'Date', key: 'date', className: 'hidden lg:table-cell' },
  {
    header: 'Created Date',
    key: 'created_at',
    className: 'hidden lg:table-cell',
  },
  {
    header: "Actions",
    key: "actions",
    className: "text-right",
  }
];

export default function MedicalCertificateListClient({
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

  const openMedicatlCertificateModal = (mode: 'view', item?: any) => {
    setType(mode);

    let patient = item?.patient
    const totalRestDays =
      item?.rest_from && item?.rest_to
        ? Math.ceil(
          (new Date(item?.rest_to).getTime() -
            new Date(item?.rest_from).getTime()) /
          (1000 * 60 * 60 * 24),
        ) + 1
        : 0;
    const icNo = String(patient?.id).padStart(10, '0');
    let pdfData = {
      patient_name: patient?.first_name + " " + patient?.last_name || '',
      icNo: icNo || '',
      sickness: item?.sickness || '',
      totalRestDays: totalRestDays || '',
      rest_from: format(item?.rest_from, 'yyyy-MM-dd') || '',
      rest_to:
        format(item?.rest_to, 'yyyy-MM-dd') || '',
      description: item?.description || '',
      issued_date: format(item?.created_at, 'yyyy-MM-dd') || '',
      doctorDetails: item?.doctor
    }
    setPreviewData(pdfData);
    setOpen(true);
  };


  const renderRow = (item: any) => {

    return (
      <tr key={item.id} className="border-b border-gray-200 even:bg-slate-50">
        <td className="py-3">
          {item.patient?.first_name} {item.patient?.last_name}
        </td>
        <td className="hidden md:table-cell py-3">{item.doctor?.name}</td>
        <td className="hidden lg:table-cell  max-w-[20px] truncate py-3">
          {item.sickness}
        </td>{' '}
        <td className="hidden lg:table-cell py-3">
          {format(new Date(item.rest_from), 'dd MMM yyyy') || ''} -{' '}
          {format(new Date(item.rest_to), 'dd MMM yyyy')}
        </td>{' '}
        <td className="hidden lg:table-cell py-3">
          {format(new Date(item.created_at), 'dd MMM yyyy')}
        </td>
        <td className="py-3 text-right">
          <Button size="sm" variant="outline"
            onClick={() => openMedicatlCertificateModal('view', item)}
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
        <h1 className="text-3xl font-semibold">Medical Certificates</h1>
      </div>
      <div className="flex items-center justify-between">
        <div className="hidden md:flex items-center gap-2">
          <FileText size={20} className="text-gray-500" />
          <p className="text-2xl font-semibold">{totalRecords}</p>
          <span className="text-gray-600 text-sm">Total Certificates</span>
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
                Medrical Certificate
              </SheetTitle>
            </SheetHeader>
            <div onClick={() => setOpen(false)}>
              <X className="h-4 w-4" />
              <span className="sr-only">Close</span>
            </div>
          </div>

          <div className="flex-1 mt-4 overflow-hidden">
            <PDFViewer width="100%" height="100%" showToolbar>
              <MedicalCertificatePDF data={previewData} />
            </PDFViewer>
          </div>
        </SheetContent>
      </Sheet>
    </div>
  );
}
