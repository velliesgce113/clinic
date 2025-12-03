'use client';

import { zodResolver } from '@hookform/resolvers/zod';
import { Plus, Trash2 } from 'lucide-react';
import { useRouter } from 'next/navigation';
import { useState, useEffect } from 'react';
import { useFieldArray, useForm } from 'react-hook-form';
import * as z from 'zod';
import { createPrescription, updatePrescription } from '@/app/actions/medical';
import { Button } from '@/components/ui/button';
import {
  Form,
  FormControl,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
} from '@/components/ui/form';
import { Input } from '@/components/ui/input';
import { toast } from 'sonner';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '../ui/select';

const diagnosisSchema = z.object({
  patientId: z.string().min(1, 'Patient is required'),
  doctorId: z.string().min(1, 'Doctor is required'),
  medicalId: z.string().min(1, 'Medical ID is required'),
  appointmentId: z.string().min(1, 'Appointment ID is required'),
  name: z.string().optional(),
  drugs: z.array(
    z.object({
      drugId: z.string().min(1, 'Drug is required'),
      quantity: z.number().min(1, 'Quantity must be at least 1'),
      instructions: z.string().optional(),
      frequency: z.string().optional(),
      duration: z.number().optional(),
    }),
  ),
});

type DiagnosisFormData = z.infer<typeof diagnosisSchema>;

export function DrugForm({
  data,
  doctorId,
  drugs,
  prescription,
  onSuccess,
}: {
  data: any;
  doctorId: string;
  drugs: any[];
  prescription?: any;
  onSuccess?: () => void;
}) {

  console.log("PRES", {
    data,
    doctorId,
    drugs,
    prescription,
  });
  const router = useRouter();
  const [loading, setLoading] = useState(false);
  const isEditing = !!prescription?.id;

  const form = useForm<DiagnosisFormData>({
    resolver: zodResolver(diagnosisSchema),
    defaultValues: {
      patientId: String(data?.appointment?.patient_id ?? ''),
      name:
        data?.appointment?.patient?.first_name +
        ' ' +
        data?.appointment?.patient?.last_name,
      medicalId: String(data?.id ?? ''),
      appointmentId: String(data?.appointment?.id),
      doctorId: String(doctorId ?? ''),
      drugs: prescription?.drugs?.map((d: any) => ({
        drugId: d.drugId || d.drug?.id,
        quantity: d.quantity,
        instructions: d.instructions || '',
        frequency: d.frequency || '',
        duration: d.duration || undefined,
      })) ?? [
          {
            drugId: '',
            quantity: 1,
            instructions: '',
            frequency: '',
            duration: undefined,
          },
        ],
    },
  });

  const { fields, append, remove } = useFieldArray({
    control: form.control,
    name: 'drugs',
  });

  const onSubmit = async (formData: DiagnosisFormData) => {
    setLoading(true);
    try {

      const updatedDrugs = formData.drugs.map((drug) => {
        const selectedDrug = drugs.find((d) => d.id === drug.drugId);

        return {
          ...drug,
          pricePerUnit: selectedDrug?.pricePerUnit ?? 0, // take from backend drug list
        };
      });

      const updatedFormData = { ...formData, drugs: updatedDrugs };

      let result =
        isEditing ?
          await updatePrescription(prescription?.id,updatedFormData) :
          await createPrescription(updatedFormData);

      if (result?.pres) {
        toast.success(
          isEditing
            ? 'Prescription updated successfully'
            : 'Drug created successfully',
        );
        form.reset();
        onSuccess?.();
        router.refresh();
      } else {
        toast.error(result?.message || 'Something went wrong');
      }
    } catch (error) {
      console.error(error);
      toast.error('An error occurred');
    } finally {
      setLoading(false);
    }
  };

  return (
    <Form {...form}>
      <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-6">
        <div className="grid grid-cols-2 gap-6">
          <FormField
            control={form.control}
            name="name"
            render={({ field }) => (
              <FormItem>
                <FormLabel>Patient</FormLabel>
                <FormControl>
                  <Input {...field} disabled />
                </FormControl>
              </FormItem>
            )}
          />
          <FormField
            control={form.control}
            name="doctorId"
            render={({ field }) => (
              <FormItem>
                <FormLabel>Doctor ID</FormLabel>
                <FormControl>
                  <Input {...field} disabled />
                </FormControl>
              </FormItem>
            )}
          />
        </div>

        {/* Dynamic drug fields */}
        <div className="space-y-4">
          <div className="flex justify-between items-center">
            <h3 className="text-lg font-semibold">Drug Prescription</h3>
            <Button
              variant="outline"
              type="button"
              onClick={() =>
                append({
                  drugId: "",
                  quantity: 1,
                  instructions: "",
                  frequency: "",
                  duration: undefined,
                })
              }
            >
              <Plus className="w-4 h-4 mr-2" />
              Add Drug
            </Button>
          </div>

          {fields.map((field, index) => (
            <div
              key={field.id}
              className="grid grid-cols-4 gap-4 p-4 border rounded-md mt-4"
            >
              {/* <FormField
                control={form.control}
                name={`drugs.${index}.drugId`}
                render={({ field: drugField }) => (
                  <FormItem>
                    <FormLabel>Drug</FormLabel>
                    <Select
                      onValueChange={(value) =>
                        form.setValue(`drugs.${index}.drugId`, value)
                      }
                      value={form.watch(`drugs.${index}.drugId`)}
                    >
                      <SelectTrigger>
                        <SelectValue placeholder="Select drug" />
                      </SelectTrigger>
                      <SelectContent>
                        {drugs.map((drug) => (
                          <SelectItem key={drug.id} value={drug.id}>
                            {drug.name} ({drug.quantity} left)
                          </SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                  </FormItem>
                )}
              /> */}
              <FormField
                control={form.control}
                name={`drugs.${index}.drugId`}
                render={({ field: drugField }) => {
                  const selectedDrugIds = form.watch("drugs").map((d) => d.drugId);

                  return (
                    <FormItem>
                      <FormLabel>Drug</FormLabel>
                      <Select
                        onValueChange={(value) =>
                          form.setValue(`drugs.${index}.drugId`, value)
                        }
                        value={form.watch(`drugs.${index}.drugId`)}
                      >
                        <SelectTrigger>
                          <SelectValue placeholder="Select drug" />
                        </SelectTrigger>
                        <SelectContent>
                          {drugs.map((drug) => {
                            const isDisabled =
                              selectedDrugIds.includes(drug.id) &&
                              drug.id !== form.watch(`drugs.${index}.drugId`);

                            return (
                              <SelectItem
                                key={drug.id}
                                value={drug.id}
                                disabled={isDisabled}   // 🔐 Prevent duplicate selection
                              >
                                {drug.name} ({drug.quantity} left)
                              </SelectItem>
                            );
                          })}
                        </SelectContent>
                      </Select>
                    </FormItem>
                  );
                }}
              />


              <FormItem>
                <FormLabel>Qty</FormLabel>
                <FormControl>
                  <Input
                    type="number"
                    {...form.register(`drugs.${index}.quantity`, {
                      valueAsNumber: true,
                    })}
                  />
                </FormControl>
              </FormItem>

              <FormItem>
                <FormLabel>Frequency</FormLabel>
                <FormControl>
                  <Input {...form.register(`drugs.${index}.frequency`)} />
                </FormControl>
              </FormItem>

              <FormItem>
                <FormLabel>Duration</FormLabel>
                <FormControl>
                  <Input
                    type="number"
                    {...form.register(`drugs.${index}.duration`, {
                      valueAsNumber: true,
                    })}
                  />
                </FormControl>
              </FormItem>

              <div className="col-span-4 mt-2 flex justify-between items-center">
                <FormItem className="w-full">
                  <FormLabel>Instructions</FormLabel>
                  <FormControl>
                    <Input {...form.register(`drugs.${index}.instructions`)} />
                  </FormControl>
                </FormItem>
                {index > 0 && (
                  <Button
                    type="button"
                    variant="outline"
                    className="text-red-500 ml-4"
                    onClick={() => remove(index)}
                  >
                    <Trash2 className="w-4 h-4 mr-2" /> Remove
                  </Button>
                )}
              </div>
            </div>
          ))}
        </div>

        <div className="flex justify-end gap-4">
          <Button type="submit" disabled={loading}>
            {loading
              ? 'Saving...'
              : isEditing
                ? 'Update Prescription'
                : 'Submit Prescription'}
          </Button>
        </div>
      </form>
    </Form>
  );
}
