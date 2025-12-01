'use client';

import { useState, useEffect } from 'react';
import {
  Form,
  FormField,
  FormItem,
  FormControl,
  FormMessage,
} from '@/components/ui/form';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Button } from '@/components/ui/button';
import { Card } from '@/components/ui/card';
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '@/components/ui/table';
import { Checkbox } from '@/components/ui/checkbox';
import { toast } from 'sonner';
import { useForm } from 'react-hook-form';
import { z } from 'zod';
import { zodResolver } from '@hookform/resolvers/zod';
import { issueAppointmentDrugs } from '@/app/actions/pharmacy';
import { useRouter } from 'next/navigation';

// SCHEMA WITH CHECKBOX
const issuanceSchema = z.object({
  appointment_id: z.coerce.number(),
  patientId: z.number(),

  drugs: z.array(
    z.object({
      drugId: z.string(),
      name: z.string(),
      selected: z.boolean().default(false),
      quantity: z.coerce.number().min(1),
      prescribedQty: z.number(),
      stock: z.number(),
      pricePerUnit: z.number(),
      frequency: z.string().optional(),
      duration: z.coerce.string().optional(),
      prescriptionId: z.coerce.string().optional(),
      instructions: z.string().optional(),
    }),
  ),
});

export default function IssueAppointmentDrugsClient({
  appointment_id,
  initialData,
}: {
  appointment_id: number;
  initialData: any;
}) {
  const router = useRouter();

  const [patient, setPatient] = useState<any>();
  const [doctor, setDoctor] = useState<any>();
  const [mergedDrugs, setMergedDrugs] = useState<any[]>([]);
  const [isSubmitting, setIsSubmitting] = useState(false);

  const form = useForm<any>({
    resolver: zodResolver(issuanceSchema),
    defaultValues: { drugs: [] },
  });

  // ------------------ INIT ------------------
  useEffect(() => {
    if (!initialData?.success) {
      toast.error(initialData.error || 'Failed to load prescription');
      return;
    }

    const data = initialData.data;

    setPatient(data[0]?.patient);
    setDoctor(data[0]?.doctor);

    const merged = data.flatMap((p: any) =>
      p.drugs.map((d: any) => ({
        drugId: d.drug.id,
        name: d.drug.name,
        prescribedQty: d.quantity,
        quantity: d.quantity,
        stock: d.drug.quantity,
        pricePerUnit: d.drug.pricePerUnit,
        frequency: d.frequency || '',
        duration: d.duration || '',
        instructions: d.instructions || '',
        prescriptionId:d.prescriptionId,
        selected: false, // 🔥 NEW FIELD
      })),
    );

    setMergedDrugs(merged);

    form.reset({
      appointment_id,
      patientId: data[0].patient.id,
      drugs: merged,
    });
  }, [initialData]);

  // ------------------ SUBMIT ------------------
  async function handleSubmitForm(values: any) {
    const selectedDrugs = values.drugs.filter((d: any) => d.selected);

    console.log({ selectedDrugs });
    if (selectedDrugs.length === 0) {
      toast.error('Please select at least one drug');
      return;
    }

    const payload = {
      appointment_id: values.appointment_id,
      patientId: values.patientId,
      drugs: selectedDrugs,
    };

    console.log('SUBMIT PAYLOAD:', payload);
    const res = await issueAppointmentDrugs(payload);
  }
  return (
    <Form {...form}>
      <form
        onSubmit={form.handleSubmit(handleSubmitForm)}
        className="space-y-6"
      >
        {/* TABLE */}
        {mergedDrugs.length > 0 && (
          <Card className="p-6">
            {patient && (
              // <Card className="p-6">
              <div className="grid grid-cols-3 gap-6 mb-6">
                <div>
                  <Label>Patient Name</Label>
                  <p className="text-lg uppercase font-medium">
                    {patient.first_name} {patient.last_name}
                  </p>
                </div>

                <div>
                  <Label>Appointment ID</Label>
                  <p className="text-lg font-medium">{appointment_id}</p>
                </div>

                <div>
                  <Label>Doctor</Label>
                  <p className="text-lg uppercase">{doctor?.name}</p>
                </div>
              </div>
              // </Card>
            )}
            <div className="border rounded-md">
              <div className="max-h-[60vh] overflow-y-auto">
                <Table>
                  <TableHeader>
                    <TableRow>
                      <TableHead></TableHead>
                      <TableHead>Drug</TableHead>
                      <TableHead>Prescribed</TableHead>
                      <TableHead>Issue</TableHead>
                      <TableHead>Stock</TableHead>
                      <TableHead>Total</TableHead>
                      <TableHead>Freq</TableHead>
                      <TableHead>Duration</TableHead>
                      <TableHead>Instructions</TableHead>
                    </TableRow>
                  </TableHeader>

                  <TableBody>
                    {mergedDrugs.map((item: any, index: number) => {
                      const selected = form.watch(`drugs.${index}.selected`);

                      return (
                        <TableRow key={index}>
                          {/* CHECKBOX */}
                          <TableCell>
                            <FormField
                              control={form.control}
                              name={`drugs.${index}.selected`}
                              render={({ field }) => (
                                <Checkbox
                                  checked={field.value}
                                  onCheckedChange={field.onChange}
                                />
                              )}
                            />
                          </TableCell>

                          <TableCell>{item.name}</TableCell>
                          <TableCell>{item.prescribedQty}</TableCell>

                          {/* ISSUE QTY */}
                          <TableCell>
                            {/* <FormField
                              control={form.control}
                              name={`drugs.${index}.quantity`}
                              render={({ field }) => (
                                <FormItem>
                                  <FormControl>
                                    <Input
                                      type="number"
                                      disabled={!selected}
                                      className="w-20"
                                      {...field}
                                      onChange={(e) => {
                                        const value = Number(e.target.value);
                                        if (value > item.stock) {
                                          toast.error(
                                            'Cannot issue more than stock',
                                          );
                                          return;
                                        }
                                        field.onChange(value);
                                      }}
                                    />
                                  </FormControl>
                                </FormItem>
                              )}
                            /> */}
                            {item.quantity}
                          </TableCell>

                          <TableCell>{item.stock}</TableCell>

                          {/* TOTAL */}
                          <TableCell>
                            {selected
                              ? (form.watch(`drugs.${index}.quantity`) || 0) *
                                item.pricePerUnit
                              : '-'}
                          </TableCell>

                          <TableCell>{item.frequency}</TableCell>

                          <TableCell>{item.duration}</TableCell>

                          <TableCell>{item.instructions}</TableCell>
                        </TableRow>
                      );
                    })}
                  </TableBody>
                </Table>
              </div>
            </div>
          </Card>
        )}

        {/* SUBMIT BUTTON */}
        <div className="flex justify-end">
          <Button type="submit" disabled={isSubmitting}>
            Issue Selected Drugs
          </Button>
        </div>
      </form>
    </Form>
  );
}
