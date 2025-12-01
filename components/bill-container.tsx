import db from '@/lib/db';
import { calculateDiscount, formatDate, formatNumberToCurrency } from '@/utils';
import { checkRole } from '@/utils/roles';
import { PatientBills } from '@prisma/client';
import { ReceiptText } from 'lucide-react';
import { AddBills } from './dialogs/add-bills';
import { GenerateFinalBills } from './dialogs/generate-final-bill';
import { Table } from './tables/table';
import { SelectSeparator } from './ui/select';
import { Button } from '@/components/ui/button';
import { ViewPrescription } from './dialogs/view-prescription';
import { Trash2 } from 'lucide-react';
import ActionDialog from '@/components/dialogs/action-dialog';
import { IssueAppointmentDrugs } from './dialogs/issue-appointment-drugs';
import Link from 'next/link';
const columns = [
  {
    header: 'No',
    key: 'no',
    className: 'hidden md:table-cell',
  },
  { header: 'Service / Drug', key: 'service' },
  {
    header: 'Date',
    key: 'date',
    className: '',
  },
  { header: 'Available', key: 'available', className: 'hidden md:table-cell' },
  {
    header: 'Quantity',
    key: 'qnty',
    className: 'hidden md:table-cell',
  },
  {
    header: 'Unit Price',
    key: 'price',
    className: 'hidden md:table-cell',
  },
  {
    header: 'Total Cost',
    key: 'total',
    className: '',
  },
  {
    header: 'Action',
    key: 'action',
    className: '',
  },
];

interface BillProps {
  id: number | string;
}

export const BillsContainer = async ({ id }: BillProps) => {
  const data: any = await db.payment.findFirst({
    where: {
      appointment_id: Number(id),
    },
    include: {
      bills: {
        orderBy: { service_date: 'asc' },
        include: {
          drug: true, // ⭐ include drug details if drug_id exists
        },
      },
    },
  });

  console.log({ data });

  const prescriptionData = await db.prescription.findMany({
    where: {
      appointment_id: Number(id),
    },
    include: {
      drugs: {
        orderBy: { id: 'desc' },
        include: {
          drug: true, // ⭐ this gives full drug details
        },
      },
    },
  });

  console.log({ prescriptionData });

  const appointment = await db.appointment.findUnique({
    where: { id: Number(id) },
    include: {
      doctor: true,
      patient: true,
    },
  });

  console.log({ appointment });

  const servicesData = await db.services.findMany({
    select: { name: true, id: true, price: true },
  });
  let totalBill = 0;

  console.log('data', data);
  const billData = data?.bills || [];

  if (billData) {
    totalBill = billData.reduce((a: any, b: any) => a + b.total_cost, 0);
  }
  const discount = data
    ? calculateDiscount({
        amount: data?.total_amount || totalBill,
        discount: data?.discount,
      })
    : null;

  const renderRow = (item: any) => {
    const isDrug = item?.drug_id && item.drug;

    const serviceDisplay = isDrug
      ? `${item?.drug?.name}` // Show drug name only
      : item?.service_name; // Normal service

    const availableQty = isDrug ? item?.drug?.quantity : '-';
    // background color
    const qtyBgClass = isDrug
      ? availableQty < item?.quantity
        ? 'bg-red-100 text-red-700 font-semibold px-2 py-1 rounded'
        : 'bg-green-100 text-green-700 font-semibold px-2 py-1 rounded'
      : '';

    return (
      <tr key={item.id} className="table-style">
        <td className="hidden md:table-cell py-2 xl:py-6"># {item?.id}</td>

        <td className="items-center py-2">
          {' '}
          {serviceDisplay}
          {isDrug && <p className="text-xs text-gray-500">(Drug)</p>}
        </td>

        <td className="">{formatDate(item?.service_date)}</td>

        <td className="hidden md:table-cell">
          {isDrug ? <span className={qtyBgClass}>{availableQty}</span> : '-'}
        </td>
        <td className="hidden items-center py-2  md:table-cell">
          {item?.quantity}
        </td>
        <td className="hidden lg:table-cell">
          {formatNumberToCurrency(item?.unit_cost)}
        </td>
        <td>{formatNumberToCurrency(item?.total_cost)}</td>
        {/* Action Column */}
        <td className="text-center">
          <ActionDialog
            type="delete"
            id={String(item?.id)}
            deleteType="patientBills"
          />
          {/* <form
          action={async () => {
            'use server';
            await deleteBill(item.id, id);
          }}
        >
          <button type="submit" className="text-red-600 hover:text-red-800 p-2">
            <Trash2 size={18} />
          </button>
        </form> */}
        </td>
      </tr>
    );
  };

console.log("KK",{ data });
console.log({ appointment });
  return (
    <>
      <div className="bg-background rounded-xl p-2 2xl:p-4">
        <div className="w-full flex flex-col md:flex-row md:items-center justify-between mb-6">
          <div className="">
            <h1 className="font-semibold text-xl">Patient Bills</h1>
            <div className="hidden lg:flex items-center gap-1">
              <ReceiptText size={20} className="text-gray-500" />
              <p className="text-2xl font-semibold">{billData?.length}</p>
              <span className="text-gray-600 text-sm xl:text-base">
                total records
              </span>
            </div>
          </div>

          {((await checkRole('ADMIN')) ||
            (await checkRole('NURSE')) ||
            (await checkRole('PHARMACY')) ||
            (await checkRole('RECEPTION'))) && (
            <div className="flex items-center mt-5 justify-end gap-4">
              <ViewPrescription
                prescriptionData={prescriptionData}
                appointment={appointment}
              />
              {appointment?.status !== 'COMPLETED' && (
                <AddBills
                  id={data?.id}
                  appId={id}
                  servicesData={servicesData as any}
                />
              )}
              {appointment?.status !== 'COMPLETED' &&
                (data?.id ? (
                  <Link href={`/pharmacy/appointment/issue-drugs/${id}`}>
                    <Button variant="outline" size="sm">
                      Issue Drugs
                    </Button>
                  </Link>
                ) : (
                  <Button disabled size="sm" variant="outline">
                    Issue Drugs
                  </Button>
                ))}
              {appointment?.status !== 'COMPLETED' &&
                (data?.id ? (
                  <GenerateFinalBills
                    id={data.id}
                    total_bill={totalBill}
                    appointment_id={id}
                    bills={billData}
                  />
                ) : (
                  <Button disabled size="sm" variant="outline">
                    Waiting for Bill...
                  </Button>
                ))}

              
            </div>
          )}
        </div>

        <Table columns={columns} renderRow={renderRow} data={billData!} />

        <SelectSeparator className="mt-16" />
        <div className="flex flex-wrap lg:flex-nowrap items-start justify-between gap-6 py-2 text-center">
          {[
            {
              label: 'Total Bill',
              value: formatNumberToCurrency(data?.total_amount || totalBill),
              color: 'text-gray-900',
            },
            {
              label: 'Discount',
              value: `${(data?.discount || 0.0).toFixed(2)} `,
              extra: `(${discount?.discountPercentage || '0.0'}%)`,
              color: 'text-yellow-600',
            },
            {
              label: 'Payable',
              value: formatNumberToCurrency(discount?.finalAmount || 0.0),
              color: 'text-gray-900',
            },
            {
              label: 'Paid',
              value: formatNumberToCurrency(data?.amount_paid || 0.0),
              color: 'text-emerald-600',
            },
            {
              label: 'Unpaid',
              value: formatNumberToCurrency(
                (discount?.finalAmount || 0.0) - (data?.amount_paid || 0.0),
              ),
              color: 'text-red-600',
            },
          ].map((item, i) => (
            <div key={i} className="flex flex-col w-[140px] text-center">
              <span className="text-gray-500 text-sm">{item.label}</span>
              <p className={`text-xl font-semibold ${item.color}`}>
                {item.value}
                {item.extra && (
                  <span className="text-sm text-gray-600 ml-1">
                    {item.extra}
                  </span>
                )}
              </p>
            </div>
          ))}
        </div>
      </div>
    </>
  );
};
