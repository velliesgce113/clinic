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

export type PatientFormType = z.infer<typeof PatientFormSchema>;
const steps = [
  {
    id: '1',
    name: 'Bio',
    fields: [
      'first_name',
      'last_name',
      'date_of_birth',
      'gender',
      'phone',
      'email',
      'marital_status',
      'address',
    ],
  },
  {
    id: '2',
    name: 'Family',
    fields: ['emergency_contact_name', 'emergency_contact_number', 'relation'],
  },
  {
    id: '3',
    name: 'Medical',
    fields: [
      'blood_group',
      'allergies',
      'medical_conditions',
      'medical_history',
      'insurance_provider',
      'insurance_number',
    ],
  },
  { id: '4', name: 'Complete', fields: [''] },
];

export default function PatientForm({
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
  type FieldName = keyof z.infer<typeof PatientFormSchema>;

  const nextStep = async () => {
    const fields = steps[currentStep]?.fields;

    const output = await form.trigger(fields as FieldName[], {
      shouldFocus: true,
    });

    if (!output) return;

    if (currentStep < steps.length) {
      if (currentStep === steps.length - 1) {
        await form.handleSubmit(onSubmit)();
      }

      currentStep < steps.length - 1 && setCurrentStep((step) => step + 1);
    }
  };
  const prevStep = () => {
    if (currentStep > 0) {
      // setPreviousStep(currentStep);
      setCurrentStep((step) => step - 1);
    }
  };

  return (
    <div>
      <SheetHeader>
        {currentStep < steps.length && (
          <StepProgress currentStep={currentStep} steps={steps} />
        )}
      </SheetHeader>
      <div>
        <Form {...form}>
          <form
            onSubmit={form.handleSubmit(onSubmit)}
            className="space-y-8 mt-5 2xl:mt-10"
          >
            {/* STEP 1 */}
            {currentStep === 0 && (
              <>
                {/* <ImageUploader
                            imgURL={imgURL?.secure_url}
                            setImgURL={setImgURL}
                          /> */}

                <div className="flex items-center gap-2">
                  <CustomInput
                    type="input"
                    control={form.control}
                    name="first_name"
                    placeholder="John"
                    label="First Name"
                  />
                  <CustomInput
                    type="input"
                    control={form.control}
                    name="last_name"
                    placeholder="Doe"
                    label="Last Name"
                  />
                </div>
                <CustomInput
                  type="input"
                  control={form.control}
                  name="email"
                  placeholder="john@example.com"
                  label="Email Address"
                />
                <div className="flex items-center gap-2">
                  <CustomInput
                    type="select"
                    control={form.control}
                    name="gender"
                    placeholder="Select gender"
                    label="Gender"
                    selectList={GENDER!}
                  />
                  <CustomInput
                    type="input"
                    control={form.control}
                    name="date_of_birth"
                    placeholder="01-05-2000"
                    label="Date of Birth"
                    inputType="date"
                    min="1900-01-01"
                    max={new Date().toISOString().split('T')[0]} //Maximum today select
                  />
                </div>
                <div className="flex items-center gap-2">
                  <CustomInput
                    type="input"
                    control={form.control}
                    name="phone"
                    placeholder="9225600735"
                    label="Contact Number"
                  />
                  <CustomInput
                    type="select"
                    control={form.control}
                    name="marital_status"
                    placeholder="Select marital status"
                    label="Marital Status"
                    selectList={MARITAL_STATUS!}
                  />
                </div>
                <CustomInput
                  type="input"
                  control={form.control}
                  name="address"
                  placeholder="1479 Street, Apt 1839-G, NY"
                  label="Address"
                />
              </>
            )}
            {/* STEP 2 */}
            {currentStep === 1 && (
              <>
                <CustomInput
                  type="input"
                  control={form.control}
                  name="emergency_contact_name"
                  placeholder="Anne Smith"
                  label="Emergency contact name"
                />
                <CustomInput
                  type="input"
                  control={form.control}
                  name="emergency_contact_number"
                  placeholder="675444467"
                  label="Emergency contact"
                />
                <CustomInput
                  type="select"
                  control={form.control}
                  name="relation"
                  placeholder="Select relation with contact person"
                  label="Relation"
                  selectList={RELATION}
                />
              </>
            )}

            {/* STEP 3 */}
            {currentStep === 2 && (
              <>
                <CustomInput
                  type="input"
                  control={form.control}
                  name="blood_group"
                  placeholder="A+"
                  label="Blood group"
                />
                <CustomInput
                  type="input"
                  control={form.control}
                  name="allergies"
                  placeholder="Milk"
                  label="Allergies"
                />
                <CustomInput
                  type="input"
                  control={form.control}
                  name="medical_conditions"
                  placeholder="Medical conditions"
                  label="Medical conditions"
                />
                <CustomInput
                  type="input"
                  control={form.control}
                  name="medical_history"
                  placeholder="Medical history"
                  label="Medical history"
                />
                <div className="flex items-center gap-2">
                  <CustomInput
                    type="input"
                    control={form.control}
                    name="insurance_provider"
                    placeholder="Insurance provider"
                    label="Insurance provider"
                  />{' '}
                  <CustomInput
                    type="input"
                    control={form.control}
                    name="insurance_number"
                    placeholder="Insurance number"
                    label="Insurance number"
                  />
                </div>
              </>
            )}

            {/* STEP 4 */}
            {currentStep === 3 && (
              <>
                <div className="flex flex-col justify-center items-center py-10 h-[30vh] gap-2">
                  <h4 className="text-2xl font-semibold">
                    🩺 Confirm Submission
                  </h4>
                  <p className="text-sm">
                    Are you sure you want to submit this patient’s information?
                  </p>
                  <p className="text-sm">
                    Please make sure all details are correct and valid before
                    proceeding.
                  </p>
                </div>
              </>
            )}
          </form>
        </Form>

        {currentStep < steps.length && (
          <div className="flex items-center gap-2 mt-8 justify-between">
            <Button
              disabled={currentStep === 0 || isLoading}
              type="button"
              variant="outline"
              onClick={prevStep}
            >
              Prev
            </Button>
            <Button type="button" onClick={nextStep} disabled={isLoading}>
              {currentStep === steps.length - 1 ? 'Submit' : 'Next'}
            </Button>
          </div>
        )}
      </div>
    </div>
  );
}
