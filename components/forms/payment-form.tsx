'use client';

import { zodResolver } from '@hookform/resolvers/zod';
import { useRouter } from 'next/navigation';
import React, { useState, useEffect } from 'react';
import { z } from 'zod';
import { Button } from '../ui/button';
import { Form } from '../ui/form';
import { CustomInput } from '../custom-inputs';
import { toast } from 'sonner';
import { useForm } from 'react-hook-form';
import { PaymentFormSchema } from '@/lib/schema';
import { createPaymentAndDetails } from '@/app/actions/payment';

const TYPES = [
  { label: 'Cash', value: 'CASH' },
  { label: 'GPay', value: 'GPAY' },
  { label: 'Insurance', value: 'INSURANCE' },
];

export default function PaymentForm({
  type,
  data,
  onSuccess,
}: {
  type: 'create' | 'update';
  data?: any;
  onSuccess?: () => void;
}) {
  const router = useRouter();
  const [isLoading, setIsLoading] = useState(false);
  const form = useForm<z.infer<typeof PaymentFormSchema>>({
    resolver: zodResolver(PaymentFormSchema),
    defaultValues: {
      payment_id: data?.id?.toString(),
      patient_id: data?.patient_id?.toString() || '',
      appointment_id: data?.appointment_id?.toString() || '',
      total_amount: data?.total_amount?.toString() || '',
      discount: data?.discount?.toString() || '0',
      amount_paid: '',
      payment_method: data?.payment_method || 'CASH',
      remarks: data?.remarks || '',
    },
  });

  const paymentMethod = form.watch('payment_method');

  useEffect(() => {
    if (paymentMethod === 'INSURANCE') {
      form.setValue('amount_paid', '0');
    }
  }, [paymentMethod, form]);

  const onSubmit = async (values: z.infer<typeof PaymentFormSchema>) => {
    try {
      const totalAmount = Number(values.total_amount);
      const amountPaid = Number(values.amount_paid);

      // 🧠 Manual validation
      if (paymentMethod != 'INSURANCE' && amountPaid <= 0) {
        toast.error('Amount paid must be greater than 0');
        return;
      }

      if (
        paymentMethod != 'INSURANCE' &&
        amountPaid + Number(data?.amount_paid) > totalAmount
      ) {
        toast.error('Amount paid cannot exceed total amount');
        return;
      }

      setIsLoading(true);

      const res = await createPaymentAndDetails(values);
      if (res.success) {
        toast.success(res?.msg || 'Payment saved successfully');
        form.reset();
        onSuccess?.();
        router.refresh();
      } else {
        toast.error(res?.msg || 'Failed to save payment');
      }
    } catch (error) {
      console.error(error);
      toast.error('Something went wrong');
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div>
      <Form {...form}>
        <form
          onSubmit={form.handleSubmit(onSubmit)}
          className="space-y-8 mt-5 2xl:mt-10"
        >
          <>
            <div className="flex items-center gap-2">
              <CustomInput
                type="input"
                control={form.control}
                name="patient_id"
                placeholder="pat_001"
                label="Patient ID"
                disabled
              />

              <CustomInput
                type="input"
                control={form.control}
                name="appointment_id"
                placeholder="101"
                label="Appointment ID"
                disabled
              />
            </div>

            <div className="flex items-center gap-2">
              <CustomInput
                type="input"
                control={form.control}
                name="total_amount"
                placeholder="1500"
                label="Total Amount"
                disabled
              />

              <CustomInput
                type="input"
                control={form.control}
                name="discount"
                placeholder="0"
                label="Discount"
              />
            </div>

            <div className="flex items-center gap-2">
              <CustomInput
                type="input"
                control={form.control}
                name="amount_paid"
                placeholder="500"
                label="Amount Paid"
                disabled={paymentMethod === 'INSURANCE'}
              />

              <CustomInput
                type="select"
                control={form.control}
                name="payment_method"
                placeholder="GPAY"
                label="Payment Method"
                selectList={TYPES}
              />
            </div>

            <CustomInput
              type="input"
              control={form.control}
              name="remarks"
              placeholder="Consultation or Lab fee"
              label="Remarks"
            />
          </>

          <Button type="submit" className="w-full" disabled={isLoading}>
            {isLoading ? 'Saving...' : 'Submit Payment'}
          </Button>
        </form>
      </Form>
    </div>
  );
}
