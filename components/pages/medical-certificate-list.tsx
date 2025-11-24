'use client';

import { useState } from 'react';
import { Button } from '@/components/ui/button';
import { Plus,FileText } from 'lucide-react';
import { Table } from '@/components/tables/table';
import { Pagination } from '@/components/pagination';
import SearchInput from '@/components/search-input';
import { DATA_LIMIT } from '@/utils/settings';
import { format } from 'date-fns';
import { Card } from '@/components/ui/card';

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
  const [type, setType] = useState<'create' | 'update'>('create');
  const [selected, setSelected] = useState<any>(null);

  const openForm = (mode: 'create' | 'update', item?: any) => {
    setType(mode);
    setSelected(item || null);
    setOpen(true);
  };

  const closeForm = () => {
    setOpen(false);
    setSelected(null);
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
      </tr>
    );
  };

  return (
    <Card className="bg-white rounded-lg p-6 space-y-4">
      <div className="flex justify-between items-center">
        <h2 className="text-xl font-semibold">Medical Certificates</h2>
      </div>

      <div className="flex items-center justify-between">
        <div className="hidden md:flex items-center gap-2">
          <FileText size={20} className="text-gray-500" />
          <p className="text-2xl font-semibold">{totalRecords}</p>
          <span className="text-gray-600 text-sm">Total Certificates</span>
        </div>

        <div className="flex w-full md:w-fit justify-between md:justify-end gap-2">
          <SearchInput />

          {/* {isAdmin && (
            <Button onClick={() => openForm('create')}>
              <Plus size={16} className="mr-1" /> New Certificate
            </Button>
          )} */}
        </div>
      </div>

      <Table columns={columns} data={data} renderRow={renderRow} />

      {totalPages > 0 && (
        <Pagination
          totalPages={totalPages}
          currentPage={currentPage}
          totalRecords={totalRecords}
          limit={DATA_LIMIT}
        />
      )}

    </Card>
  );
}
