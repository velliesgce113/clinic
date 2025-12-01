'use client';

import { useEffect, useState } from 'react';
import { zodResolver } from '@hookform/resolvers/zod';
import { Plus } from 'lucide-react';
import { useRouter } from 'next/navigation';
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
import {
  getPrescriptionFromAppointment,
  // issueDrugsFromAppointment,
} from '@/app/actions/pharmacy';

interface DataProps {
  id?: string | number;
  total_bill: number;
  appointment_id?: number | string;
  bills: any[];
}
export const IssueAppointmentDrugs = ({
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

    const [data, setData] = useState<any>();
    const [loading, setLoading] = useState(true);
    const [isSubmitting, setIsSubmitting] = useState(false);

    useEffect(() => {
      fetchData();
    }, []);

    async function fetchData() {
      
      console.log(appointment_id);
      const res = await getPrescriptionFromAppointment(appointment_id);
      
      console.log({res});
      if (res.success) {
        setData(res);
      } else {
        toast.error(res.error);
      }
      setLoading(false);
    }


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

      const stockStatus = await checkDrugStockForAppointment(
        Number(appointment_id),
      );

      if (!stockStatus.ok) {
        const msg = stockStatus.insufficient
          .map((d) => `${d.drugName} (${d.requiredQty}/${d.availableQty})`)
          .join('\n');

        toast.error('Not enough stock', {
          description: msg,
        });
      } else {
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
      }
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
            Issue Drugs
          </Button>
        </DialogTrigger>
        <DialogContent>
          <CardHeader className="px-0">
            <DialogTitle>
              {!unavailableStockStatus
                ? 'Issue Drugs'
                : 'Unavailable Prescription'}
            </DialogTitle>
          </CardHeader>
       
        </DialogContent>
      </Dialog>
    </>
  );
};
