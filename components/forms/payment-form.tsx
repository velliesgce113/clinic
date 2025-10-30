'use client';

import { zodResolver } from '@hookform/resolvers/zod';
import { useRouter } from 'next/navigation';
import React, { useState } from 'react';
import { z } from 'zod';
import { SheetHeader } from '@/components/ui/sheet';
import { Button } from '../ui/button';
import { Form } from '../ui/form';
import { CustomInput } from '../custom-inputs';
import { toast } from 'sonner';
import { StepProgress } from '../step-progress';
import { PatientFormSchema } from '@/lib/schema';
import { SubmitHandler, useForm } from 'react-hook-form';
import { createNewPatient, updatePatient } from '@/app/actions/patient';
import { GENDER, MARITAL_STATUS, RELATION } from '@/utils';
import { format } from 'date-fns';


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
  const [loading, setLoading] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const [currentStep, setCurrentStep] = useState(0);
  const [imgURL, setImgURL] = useState<any>();

  const form = useForm<z.infer<typeof PatientFormSchema>>({
    resolver: zodResolver(PatientFormSchema),
    defaultValues: {
      first_name: '',
      last_name: '',
      gender: 'MALE',
      phone: '',
      email: '',
      marital_status: 'single',
      address: '',
      emergency_contact_name: '',
      emergency_contact_number: '',
      relation: 'father',
      blood_group: '',
      allergies: '',
      medical_conditions: '',
      medical_history: '',
      insurance_provider: '',
      insurance_number: '',
      privacy_consent: true,
      service_consent: true,
      medical_consent: true,
      ...data,
      date_of_birth: data?.date_of_birth
        ? format(new Date(data.date_of_birth), 'yyyy-MM-dd')
        : '',
      img: '',
    },
  });

  const onSubmit: SubmitHandler<z.infer<typeof PatientFormSchema>> = async (
    values,
  ) => {
    setLoading(true);

    const res =
      type === 'create'
        ? await createNewPatient(values)
        : await updatePatient(values, data?.id);

    setLoading(false);

    if (res?.success) {
      toast.success(res.msg);
      form.reset();
      onSuccess?.(); // ✅ close modal when success
      router.refresh(); // refresh the server page
    } else {
      console.log(res);
      toast.error('Failed to create patient');
    }
  };
 

  return (
    <div>
      <div>
        <Form {...form}>
          <form
            onSubmit={form.handleSubmit(onSubmit)}
            className="space-y-8 mt-5 2xl:mt-10"
          >
            <>
             

              <CustomInput
                type="input"
                control={form.control}
                name="name"
                placeholder="Dr. John Doe"
                label="Full Name"
              />

              <div className="flex items-center gap-2">
              
                <CustomInput
                  type="input"
                  control={form.control}
                  name="department"
                  placeholder="OPD"
                  label="Department"
                />
              </div>

              <CustomInput
                type="input"
                control={form.control}
                name="license_number"
                placeholder="AN-347834786"
                label="License Number"
              />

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
                  placeholder="9225600735"
                  label="Contact Number"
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
                type="input"
                control={form.control}
                name="password"
                placeholder=""
                label="Password"
                inputType="password"
              />
            </>

            <Button type="submit" className="w-full" disabled={isLoading}>
              Submit
            </Button>
          </form>
        </Form>
      </div>
    </div>
  );
}
