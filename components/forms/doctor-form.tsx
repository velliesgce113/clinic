'use client';

import { DoctorSchema } from '@/lib/schema';
import { zodResolver } from '@hookform/resolvers/zod';
import { useRouter } from 'next/navigation';
import React, { useEffect, useState } from 'react';
import { SubmitHandler, useForm } from 'react-hook-form';
import { Label } from '../ui/label';
import { CustomInput, SwitchInput } from '../custom-inputs';
import { Button } from '../ui/button';
import { z } from 'zod';
import { Form } from '../ui/form';
import { toast } from 'sonner';
import { createDoctor, updateDoctor } from '@/app/actions/doctors';
import { SPECIALIZATION, STATUS } from '@/utils/settings';

const TYPES = [
  { label: 'Full-Time', value: 'FULL' },
  { label: 'Part-Time', value: 'PART' },
];

const WORKING_DAYS = [
  { label: 'Sunday', value: 'sunday' },
  { label: 'Monday', value: 'monday' },
  { label: 'Tuesday', value: 'tuesday' },
  { label: 'Wednesday', value: 'wednesday' },
  { label: 'Thursday', value: 'thursday' },
  { label: 'Friday', value: 'friday' },
  { label: 'Saturday', value: 'saturday' },
];

type Day = {
  day: string;
  start_time?: string;
  close_time?: string;
};

export default function DoctorForm({
  type,
  data,
  onSuccess,
}: {
  type: 'create' | 'update';
  data?: any;
  onSuccess?: () => void;
}) {
  const router = useRouter();
  const [workSchedule, setWorkSchedule] = useState<Day[]>([]);
  const [isLoading, setIsLoading] = useState(false);

  // ✅ Initialize form with static defaults
  const form = useForm<z.infer<typeof DoctorSchema>>({
    resolver: zodResolver(DoctorSchema),
    defaultValues: {
      name: data?.name || '',
      type: data?.details?.type || 'FULL',
      specialization: data?.details?.specialization || '',
      phone: data?.phone || '',
      email: data?.email || '',
      license_number: data?.details?.license_number || '',
      hospital_name: data?.details?.hospital_name || "",
      address: data?.details?.address || '',
      department: data?.department || '',
      img: data?.img || '',
      status: data?.status || 'ACTIVE',
    },
  });

  // ✅ Auto-update department based on specialization
  const selectedSpecialization = form.watch('specialization');
  useEffect(() => {
    if (selectedSpecialization) {
      const department = SPECIALIZATION.find(
        (el) => el.value === selectedSpecialization,
      );
      if (department) {
        form.setValue('department', department.department);
      }
    }

    if (data?.WorkingDays?.length > 0) {
      setWorkSchedule(data?.WorkingDays);
    }
  }, [selectedSpecialization, form]);

  // ✅ Form submit
  const onSubmit: SubmitHandler<z.infer<typeof DoctorSchema>> = async (
    values,
  ) => {
    try {
      if (workSchedule.length === 0) {
        toast.error('Please add at least one working day!');
        return;
      }

      setIsLoading(true);
      // Create or Update logic
      const res =
        type === 'update'
          ? await updateDoctor(data?.id, {
            ...values,
            work_schedule: workSchedule,
          })
          : await createDoctor({ ...values, work_schedule: workSchedule });

      if (res.success) {
        toast.success(
          res.msg ||
          `${type === 'update' ? 'Updated' : 'Created'} successfully`,
        );
        form.reset();
        setWorkSchedule([]);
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
            type="input"
            control={form.control}
            name="name"
            placeholder="John Doe"
            label="Full Name"
          />

          <div className="flex items-center gap-2">
            <CustomInput
              type="select"
              control={form.control}
              name="specialization"
              placeholder="Select specialization"
              label="Specialization"
              selectList={SPECIALIZATION}
            />
            <CustomInput
              type="input"
              control={form.control}
              name="department"
              placeholder="OPD"
              label="Department"
              disabled
            />
          </div>

          <div className="flex items-center gap-2">
            <CustomInput
              type="input"
              control={form.control}
              name="email"
              placeholder="john@example.com"
              label="Email Address"
            />
            <CustomInput
              type="input"
              control={form.control}
              name="phone"
              placeholder="+609876543234"
              label="Contact Number"
            />
          </div>

          <div className="flex items-center gap-2">
            <CustomInput
              type="input"
              control={form.control}
              name="hospital_name"
              placeholder="Hospital Name"
              label="Hospital Name"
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

          <div className="mt-6 space-y-2">
            <Label>Working Days</Label>
            <SwitchInput
              data={WORKING_DAYS}
              workScheduleData={workSchedule}
              setWorkSchedule={setWorkSchedule}
            />
          </div>

          <div className="flex justify-end ">
            <Button type="submit" className="" disabled={isLoading}>
              {type === 'create' ? 'Create Doctor' : 'Update Doctor'}
            </Button>
          </div>
        </form>
      </Form>
    </div>
  );
}
