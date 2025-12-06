'use client';

import { StaffSchema } from '@/lib/schema';
import { zodResolver } from '@hookform/resolvers/zod';
import { useRouter } from 'next/navigation';
import React, { useState } from 'react';
import { SubmitHandler, useForm } from 'react-hook-form';
import { CustomInput } from '../custom-inputs';
import { Button } from '../ui/button';
import { z } from 'zod';
import { Form } from '../ui/form';
import { toast } from 'sonner';
import { createStaff, updateStaff } from '@/app/actions/staff';
import { STATUS } from '@/utils/settings';
import { UserStatus } from '@prisma/client';

const TYPES = [
  // { label: 'Nurse', value: 'NURSE' },
  { label: 'Laboratory', value: 'LABORATORY' },
  { label: 'Pharmacy', value: 'PHARMACY' },
  // { label: 'Account', value: 'ACCOUNT' },
  { label: 'Reception', value: 'RECEPTION' },
];

export default function StaffForm({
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
  // ✅ Initialize form with static defaults
  const form = useForm<z.infer<typeof StaffSchema>>({
    resolver: zodResolver(StaffSchema),
    defaultValues: {
      name: data?.name || '',
      role: data?.role || 'RECEPTION',
      phone: data?.phone || '',
      email: data?.email || '',
      license_number: data?.details?.license_number || '',
      address: data?.details?.address || '',
      department: data?.department || '',
      img: data?.img || '',
      password: '',
      status: data?.status || UserStatus.ACTIVE,
    },
  });

  // ✅ Form submit
  const onSubmit: SubmitHandler<z.infer<typeof StaffSchema>> = async (
    values,
  ) => {
    try {
      setIsLoading(true);
      // Create or Update logic
      const res =
        type === 'update'
          ? await updateStaff(data?.id, {
            ...values,
          })
          : await createStaff({ ...values });

      if (res.success) {
        toast.success(
          res.msg ||
          `${type === 'update' ? 'Updated' : 'Created'} successfully`,
        );
        form.reset();
        onSuccess?.();
        router.refresh();
      } else {
        toast.error(res.msg || 'Something went wrong.');
      }
    } catch (error) {
      console.error(error);
      toast.error('Something went wrong. Please try again.');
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
          <CustomInput
            type="radio"
            selectList={TYPES}
            control={form.control}
            name="role"
            label="TYPE"
            placeholder=""
            defaultValue="nurse"
          />

          <CustomInput
            type="input"
            control={form.control}
            name="name"
            placeholder="John Doe"
            label="Full Name"
          />

          <div className="flex items-center gap-2">
            <CustomInput
              type="input"
              control={form.control}
              name="phone"
              placeholder="+609876543234"
              label="Contact Number"
            />
            <CustomInput
              type="input"
              control={form.control}
              name="license_number"
              placeholder="AN-347834786"
              label="License Number"
            />
          </div>

          <CustomInput
            type="input"
            control={form.control}
            name="email"
            placeholder="john@example.com"
            label="Email Address"
            disabled={type === 'create' ? false : true}
          />

          <CustomInput
            type="input"
            control={form.control}
            name="address"
            placeholder="1479 Street, Apt 1839-G, NY"
            label="Address"
          />
          <CustomInput
            type="select"
            control={form.control}
            name="status"
            placeholder="Select Status"
            label="Status"
            selectList={STATUS}
          />

          <div className="flex justify-end ">
            <Button type="submit" disabled={isLoading} className="">
              {type === 'create' ? 'Create Staff' : 'Update Staff'}
            </Button>
          </div>
        </form>
      </Form>
    </div>
  );
}
