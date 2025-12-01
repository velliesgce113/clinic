'use client';

import {
  issueDrugs,
  getPrescriptionFromAppointment,
} from '@/app/actions/pharmacy';

import { Button } from '@/components/ui/button';
import { Card } from '@/components/ui/card';
import {
  Form,
  FormControl,
  FormField,
  FormItem,
  FormMessage,
} from '@/components/ui/form';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Dialog, DialogContent, DialogTrigger } from '@/components/ui/dialog';
import { zodResolver } from '@hookform/resolvers/zod';
import { useRouter } from 'next/navigation';
import { useEffect, useState } from 'react';
import { useForm } from 'react-hook-form';
import * as z from 'zod';
import { toast } from 'sonner';

import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '@/components/ui/table';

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

export const IssueAppointmentDrugs = ({
  appointment_id,
}: {
  appointment_id: number;
}) => {
  const router = useRouter();

  const [loading, setLoading] = useState(true);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [prescriptions, setPrescriptions] = useState<any[]>([]);
  const [patient, setPatient] = useState<any>();
  const [mergedDrugs, setMergedDrugs] = useState<any[]>([]);

  const form = useForm<z.infer<typeof issuanceSchema>>({
    resolver: zodResolver(issuanceSchema),
    defaultValues: { drugs: [] },
  });

  useEffect(() => {
    loadPrescription();
  }, []);

  async function loadPrescription() {
    const res = await getPrescriptionFromAppointment(appointment_id);

    if (!res.success) {
      toast.error(res.error || 'Unable to fetch prescription.');
      setLoading(false);
      return;
    }

    const data = res.data;
    if (!data || data.length === 0) {
      toast.error('No prescription found');
      setLoading(false);
      return;
    }

    setPatient(data[0]?.patient);
    setPrescriptions(data);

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

    setLoading(false);
  }

  async function handleSubmitForm(data: z.infer<typeof issuanceSchema>) {
    setIsSubmitting(true);

    const res = await issueDrugs(data);

    if (res.success) {
      toast.success('Drugs issued successfully');
      router.push('/pharmacy/drug-issuance');
    } else {
      toast.error(res.error || 'Failed to issue drugs');
    }

    setIsSubmitting(false);
  }

  return (
    <Dialog>
      <DialogTrigger asChild>
        <Button variant="outline" size="sm">
          Issue Drugs
        </Button>
      </DialogTrigger>

      {/* FULLY RESPONSIVE DIALOG */}
      <DialogContent className="sm:max-w-[95%] md:max-w-[80%] lg:max-w-[70%] 2xl:max-w-[50%] max-h-[95vh] overflow-y-auto p-4">
        <Form {...form}>
          <form
            onSubmit={form.handleSubmit(handleSubmitForm)}
            className="space-y-6"
          >
            {/* Loading State */}
            {loading && <p>Loading prescriptions...</p>}

            {/* PATIENT DETAILS */}
            {!loading && patient && (
              <Card className="p-4 md:p-6">
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mb-4">
                  <div>
                    <Label>Patient Name</Label>
                    <p className="text-base md:text-lg uppercase font-medium">
                      {patient.first_name} {patient.last_name}
                    </p>
                  </div>

                  <div>
                    <Label>Appointment ID</Label>
                    <p className="text-base md:text-lg font-medium">
                      {appointment_id}
                    </p>
                  </div>
                </div>
              </Card>
            )}

            {/* DRUG LIST TABLE */}
            {!loading && mergedDrugs.length > 0 && (
              <div className="space-y-4">
                {/* Scroll only table */}
                {/* <div className="border rounded-md">
                  <div className="max-h-[350px] overflow-y-auto overflow-x-auto"> */}
                     <div className="border rounded-md overflow-hidden">
    <div className="max-h-[60vh] overflow-y-auto">
                    <Table className="min-w-[900px]">
                      <TableHeader>
                        <TableRow className="uppercase text-xs md:text-sm">
                          <TableHead>Drug Name</TableHead>
                          <TableHead>Prescribed Qty</TableHead>
                          <TableHead>Issue Qty</TableHead>
                          <TableHead>Stock</TableHead>
                          <TableHead>Price</TableHead>
                          <TableHead>Total</TableHead>
                          <TableHead>Frequency</TableHead>
                          <TableHead>Duration</TableHead>
                          <TableHead>Instructions</TableHead>
                        </TableRow>
                      </TableHeader>

                      <TableBody>
                        {mergedDrugs.map((drug, index) => (
                          <TableRow key={index} className="text-sm">
                            <TableCell className="font-medium">
                              {drug.name}
                            </TableCell>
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
                                        min={1}
                                        className="w-20"
                                        {...field}
                                        onChange={(e) => {
                                          const value = Number(e.target.value);
                                          if (value > drug.stock) {
                                            toast.error(
                                              'Cannot issue more than available stock',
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
                              <FormField
                                control={form.control}
                                name={`drugs.${index}.frequency`}
                                render={({ field }) => (
                                  <FormItem>
                                    <FormControl>
                                      <Input {...field} className="w-28" />
                                    </FormControl>
                                  </FormItem>
                                )}
                              />
                            </TableCell>

                            <TableCell>
                              <FormField
                                control={form.control}
                                name={`drugs.${index}.duration`}
                                render={({ field }) => (
                                  <FormItem>
                                    <FormControl>
                                      <Input {...field} className="w-24" />
                                    </FormControl>
                                  </FormItem>
                                )}
                              />
                            </TableCell>

                            <TableCell>
                              <FormField
                                control={form.control}
                                name={`drugs.${index}.instructions`}
                                render={({ field }) => (
                                  <FormItem>
                                    <FormControl>
                                      <Input {...field} className="w-40" />
                                    </FormControl>
                                  </FormItem>
                                )}
                              />
                            </TableCell>
                          </TableRow>
                        ))}
                      </TableBody>
                    </Table>
                  </div>
                </div>
              </div>
            )}

            {/* SUBMIT */}
            {mergedDrugs.length > 0 && (
              <Button type="submit" className="w-full" disabled={isSubmitting}>
                {isSubmitting ? 'Processing...' : 'Issue Drugs'}
              </Button>
            )}
          </form>
        </Form>
      </DialogContent>
    </Dialog>
  );
};
