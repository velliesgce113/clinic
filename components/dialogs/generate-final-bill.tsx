'use client';

import { zodResolver } from '@hookform/resolvers/zod';
import { Plus } from 'lucide-react';
import { useRouter } from 'next/navigation';
import { useState } from 'react';
import { useForm } from 'react-hook-form';
import { toast } from 'sonner';

import { generateBill } from '@/app/actions/medical';
import { PaymentSchema } from '@/lib/schema';
import { z } from 'zod';
import { CustomInput } from '../custom-inputs';
import { Button } from '../ui/button';
import { CardHeader } from '../ui/card';
import { checkRole } from '@/utils/roles';
import {
  Dialog,
  DialogContent,
  DialogTitle,
  DialogTrigger,
} from '../ui/dialog';
import { Form } from '../ui/form';
import { checkDrugStockForAppointment } from '@/app/actions/pharmacy';

interface DataProps {
  id?: string | number;
  total_bill: number;
  appointment_id?: number | string;
  bills: any[];
}
export const GenerateFinalBills = ({
  id,
  total_bill,
  appointment_id,
  bills,
}: DataProps) => {
  const [isLoading, setIsLoading] = useState(false);
  const router = useRouter();
  const [open, setOpen] = useState(false);
  const [unavailableStockStatus, setUnavailableStockStatus] = useState(false);
  const [unavailableStock, setUnavailableStock] = useState<any[]>([]);

  let discountInfo = null;

  const form = useForm<z.infer<typeof PaymentSchema>>({
    resolver: zodResolver(PaymentSchema),
    defaultValues: {
      id: id?.toString(),
      bill_date: new Date().toISOString().slice(0, 10),
      discount: '0',
      total_amount: total_bill.toString(),
    },
  });

  const handleOnSubmit = async (values: z.infer<typeof PaymentSchema>) => {
    try {
      setIsLoading(true);

      console.log({ appointment_id });
      console.log(
        'SSS',
        { ...values, total_amount: total_bill.toString() },
        appointment_id,
      );

      // const stockStatus = await checkDrugStockForAppointment(
      //   Number(appointment_id),
      // );

      // if (!stockStatus.ok) {
      //   const msg = stockStatus.insufficient
      //     .map((d) => `${d.drugName} (${d.requiredQty}/${d.availableQty})`)
      //     .join('\n');

      //   toast.error('Not enough stock', {
      //     description: msg,
      //   });
      // } else {
        const res = await generateBill(
          { ...values, total_amount: total_bill.toString() },
          appointment_id,
        );
        if (res.success) {
          toast.success('Patient bill generated successfully!');
          setOpen(false);
          router.refresh();
          form.reset();
          if (await checkRole('PHARMACY')) {
            router.push('/pharmacy/appointment');
          } else {
            router.push('/record/appointments');
          }
        } else if (res.error) {
          toast.error(res.msg);
        }
      // }
    } catch (error) {
      console.log(error);
      toast.error('Something went wrong. Please try again.');
    } finally {
      setIsLoading(false);
    }
  };

  const handleOpen = () => {
    // ⭐ Check drug stock from billData before opening modal
    const insufficient = bills
      .filter((b) => b.drug) // only drugs
      .filter((b) => b.quantity > b.drug.quantity)
      .map((b) => ({
        name: b.drug.name,
        required: b.quantity,
        available: b.drug.quantity,
      }));

    if (insufficient.length > 0) {
      // const msg = insufficient
      //   .map(
      //     (d) =>
      //       `${d.name} (Required: ${d.required}, Available: ${d.available})`,
      //   )
      //   .join('\n');

      // toast.error('Not enough stock', {
      //   description: msg,
      // });
      setUnavailableStockStatus(true);
      setUnavailableStock(insufficient);

      return; // ❌ Don't open modal
    }

    setOpen(true); // ✔ stock ok → open modal
  };

  return (
    <>
      <Dialog open={open} onOpenChange={setOpen}>
        <DialogTrigger asChild>
          <Button
            variant="outline"
            size="sm"
            className="text-sm font-normal"
            // onClick={() => {
            //   setOpen(true);
            // }}
            onClick={() => handleOpen()}
          >
            <Plus size={22} className="text-gray-400" />
            Generate Final Bill
          </Button>
        </DialogTrigger>
        <DialogContent>
          <CardHeader className="px-0">
            <DialogTitle>
              {!unavailableStockStatus
                ? 'Generate Final Bill'
                : 'Unavailable Prescription'}
            </DialogTitle>
          </CardHeader>
          {!unavailableStockStatus ? (
            <Form {...form}>
              <form
                onSubmit={form.handleSubmit(handleOnSubmit)}
                className="space-y-8"
              >
                <div className="flex items-center gap-2">
                  <div className="">
                    <span>Total Bill</span>
                    <p className="text-3xl font-semibold">
                      {total_bill?.toFixed(2)}
                    </p>
                  </div>
                </div>

                <CustomInput
                  type="input"
                  control={form.control}
                  name="discount"
                  placeholder="eg.: 5"
                  label="Discount (%)"
                />

                <CustomInput
                  type="input"
                  control={form.control}
                  name="bill_date"
                  label="Bill Date"
                  placeholder=""
                  inputType="date"
                />

                <Button type="submit" disabled={isLoading} className="w-full">
                  Generate Bill
                </Button>
              </form>
            </Form>
          ) : (
            <div className="mt-4 border rounded-lg overflow-hidden">
              <table className="w-full text-sm">
                <thead className="bg-gray-100 text-gray-700">
                  <tr>
                    <th className="p-2 text-left">Drug</th>
                    <th className="p-2 text-center">Required</th>
                    <th className="p-2 text-center">Available</th>
                  </tr>
                </thead>
                <tbody>
                  {unavailableStock.map((d, i) => (
                    <tr key={i} className="border-t">
                      <td className="p-2">{d.name}</td>
                      <td className="p-2 text-center">{d.required}</td>
                      <td className="p-2 text-center">{d.available}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </DialogContent>
      </Dialog>
    </>
  );
};
