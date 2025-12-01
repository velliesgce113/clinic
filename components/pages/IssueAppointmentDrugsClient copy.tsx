// FILE: app/pharmacy/issue/[appointment_id]/IssueAppointmentDrugsClient.tsx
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
import { Dialog, DialogTrigger, DialogContent } from '@/components/ui/dialog';
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '@/components/ui/table';

import { toast } from 'sonner';
import { useForm } from 'react-hook-form';
import { z } from 'zod';
import { zodResolver } from '@hookform/resolvers/zod';
import { issueDrugs } from '@/app/actions/pharmacy';
import { useRouter } from 'next/navigation';

// ---------------------- SCHEMA ----------------------
const issuanceSchema = z.object({
  prescriptionId: z.coerce.number(),
  appointment_id: z.coerce.number(),
  patientId: z.number(),
  drugs: z.array(
    z.object({
      drugId: z.string(),
      quantity: z.coerce.number().min(1),
      pricePerUnit: z.coerce.number(),
      frequency: z.string().optional(),
      duration: z.string().optional(),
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
  const [mergedDrugs, setMergedDrugs] = useState<any[]>([]);
  const [isSubmitting, setIsSubmitting] = useState(false);

  const form = useForm({
    resolver: zodResolver(issuanceSchema),
    defaultValues: { drugs: [] },
  });

  // ------------------ INIT MERGE ------------------
  useEffect(() => {
    if (!initialData?.success) {
      toast.error(initialData.error || 'Failed to load prescription');
      return;
    }

    const data = initialData.data;

    setPatient(data[0]?.patient);

    const merged = data.flatMap((p: any) =>
      p.drugs.map((d: any) => ({
        prescriptionId: p.id,
        drugId: d.drug.id,
        name: d.drug.name,
        prescribedQty: d.quantity,
        quantity: d.quantity,
        stock: d.drug.quantity,
        pricePerUnit: d.drug.pricePerUnit,
        frequency: d.frequency || '',
        duration: d.duration || '',
        instructions: d.instructions || '',
      })),
    );

    setMergedDrugs(merged);

    form.reset({
      prescriptionId: data[0].id,
      appointment_id,
      patientId: data[0].patient.id,
      drugs: merged,
    });
  }, [initialData]);

  // ------------------ SUBMIT ------------------
  async function handleSubmitForm(values: any) {
    setIsSubmitting(true);
    const res = await issueDrugs(values);

    if (res.success) {
      toast.success('Drugs issued successfully');
      router.push('/pharmacy/drug-issuance');
    } else {
      toast.error(res.error || 'Failed to issue drugs');
    }

    setIsSubmitting(false);
  }

  // ------------------ UI ------------------
  return (
    <Dialog>
      <DialogTrigger asChild>
        <Button variant="outline" size="sm">
          Issue Drugs
        </Button>
      </DialogTrigger>

      <DialogContent className="sm:max-w-[90%] lg:max-w-[70%] max-h-[95vh] overflow-y-auto p-4">
        <Form {...form}>
          <form
            onSubmit={form.handleSubmit(handleSubmitForm)}
            className="space-y-6"
          >
            {/* PATIENT CARD */}
            {patient && (
              <Card className="p-4">
                <div className="grid grid-cols-2 gap-6">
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
                </div>
              </Card>
            )}

            {/* TABLE */}
            {mergedDrugs.length > 0 && (
              <div className="border rounded-md overflow-hidden">
                <div className="max-h-[60vh] overflow-y-auto">
                  <Table className="min-w-[900px]">
                    <TableHeader>
                      <TableRow>
                        <TableHead>Drug</TableHead>
                        <TableHead>Prescribed</TableHead>
                        <TableHead>Issue</TableHead>
                        <TableHead>Stock</TableHead>
                        <TableHead>Price</TableHead>
                        <TableHead>Total</TableHead>
                        <TableHead>Freq</TableHead>
                        <TableHead>Duration</TableHead>
                        <TableHead>Instructions</TableHead>
                      </TableRow>
                    </TableHeader>

                    <TableBody>
                      {mergedDrugs.map((drug, index) => (
                        <TableRow key={index}>
                          <TableCell>{drug.name}</TableCell>
                          <TableCell>{drug.prescribedQty}</TableCell>

                          <TableCell>
                            <FormField
                              control={form.control}
                              name={`drugs.${index}.quantity`}
                              render={({ field }) => (
                                <FormItem>
                                  <FormControl>
                                    <Input
                                      type="number"
                                      className="w-20"
                                      {...field}
                                      onChange={(e) => {
                                        const value = Number(e.target.value);
                                        if (value > drug.stock) {
                                          toast.error(
                                            'Cannot issue more than stock',
                                          );
                                          return;
                                        }
                                        field.onChange(value);
                                      }}
                                    />
                                  </FormControl>
                                  <FormMessage />
                                </FormItem>
                              )}
                            />
                          </TableCell>

                          <TableCell>{drug.stock}</TableCell>
                          <TableCell>{drug.pricePerUnit}</TableCell>
                          <TableCell>
                            {(form.watch(`drugs.${index}.quantity`) || 0) *
                              drug.pricePerUnit}
                          </TableCell>

                          <TableCell>
                            <Input
                              {...form.register(`drugs.${index}.frequency`)}
                              className="w-24"
                            />
                          </TableCell>

                          <TableCell>
                            <Input
                              {...form.register(`drugs.${index}.duration`)}
                              className="w-20"
                            />
                          </TableCell>

                          <TableCell>
                            <Input
                              {...form.register(`drugs.${index}.instructions`)}
                              className="w-32"
                            />
                          </TableCell>
                        </TableRow>
                      ))}
                    </TableBody>
                  </Table>
                </div>
              </div>
            )}

            {/* SUBMIT */}
            <Button type="submit" className="w-full" disabled={isSubmitting}>
              {isSubmitting ? 'Processing...' : 'Issue Drugs'}
            </Button>
          </form>
        </Form>
      </DialogContent>
    </Dialog>
  );
}
