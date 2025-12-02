"use client";

import { zodResolver } from '@hookform/resolvers/zod';
import { Plus } from 'lucide-react';
import { useRouter } from 'next/navigation';
import { useState, useEffect } from 'react';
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

  const form = useForm<z.infer<typeof PaymentSchema>>({
    resolver: zodResolver(PaymentSchema),
    defaultValues: {
      id: id?.toString(),
      bill_date: new Date().toISOString().slice(0, 10),
      discount: '0',
      total_amount: total_bill.toString(),
    },
  });

  // 🔥 FIX — re-run whenever backend values change
  useEffect(() => {
    if (id) {
      form.reset({
        id: id?.toString(),
        bill_date: new Date().toISOString().slice(0, 10),
        discount: '0',
        total_amount: total_bill.toString(),
      });
    }
  }, [id, total_bill]); // ⭐ required to refresh dialog input values

  const handleOnSubmit = async (values: z.infer<typeof PaymentSchema>) => {
    try {
      setIsLoading(true);

      const stock = bills
        .filter((b) => b.drug)
        .map((b) => ({
          drug_id: b.drug_id,
          name: b.drug.name,
          quantity: b.quantity,
        }));

        
      const res = await generateBill(
        { ...values, total_amount: total_bill.toString() },
        appointment_id, stock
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
    } catch (error) {
      console.log(error);
      toast.error('Something went wrong.');
    } finally {
      setIsLoading(false);
    }
  };

  const handleOpen = () => {
    const insufficient = bills
      .filter((b) => b.drug)
      .filter((b) => b.quantity > b.drug.quantity)
      .map((b) => ({
        name: b.drug.name,
        required: b.quantity,
        available: b.drug.quantity,
      }));

    if (insufficient.length > 0) {
      setUnavailableStockStatus(true);
      setUnavailableStock(insufficient);
      return;
    }

    setUnavailableStockStatus(false);
    setOpen(true);
  };

  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogTrigger asChild>
        <Button
          variant="outline"
          size="sm"
          className="text-sm font-normal"
          onClick={handleOpen}
        >
          <Plus size={22} className="text-gray-400" />
          Generate Final Bill
        </Button>
      </DialogTrigger>

      <DialogContent>
        <CardHeader className="px-0">
          <DialogTitle>
            {!unavailableStockStatus ? 'Generate Final Bill' : 'Unavailable Prescription'}
          </DialogTitle>
        </CardHeader>

        {!unavailableStockStatus ? (
          <Form {...form}>
            <form onSubmit={form.handleSubmit(handleOnSubmit)} className="space-y-8">
              <div className="">
                <span>Total Bill</span>
                <p className="text-3xl font-semibold">{total_bill?.toFixed(2)}</p>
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
          <table className="w-full text-sm mt-4 border rounded-lg overflow-hidden">
            <thead className="bg-gray-100 text-gray-700">
              <tr>
                <th className="p-2">Drug</th>
                <th className="p-2">Required</th>
                <th className="p-2">Available</th>
              </tr>
            </thead>
            <tbody>
              {unavailableStock.map((i, idx) => (
                <tr key={idx} className="text-center border-t">
                  <td className="p-2">{i.name}</td>
                  <td className="p-2 text-red-600">{i.required}</td>
                  <td className="p-2 text-green-600">{i.available}</td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </DialogContent>
    </Dialog>
  );
};
