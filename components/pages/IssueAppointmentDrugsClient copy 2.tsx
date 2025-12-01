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
//   prescriptionId: z.coerce.number(),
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
  const [doctor, setDoctor] = useState<any>();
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
    setDoctor(data[0]?.doctor);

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
    //   prescriptionId: data[0].id,
      appointment_id,
      patientId: data[0].patient.id,
      drugs: merged,
    });
  }, [initialData]);

  // ------------------ SUBMIT ------------------
  async function handleSubmitForm(values: any) {
    setIsSubmitting(true);

    console.log({values});
    // const res = await issueDrugs(values);

    // if (res.success) {
    //   toast.success('Drugs issued successfully');
    //   router.push('/pharmacy/drug-issuance');
    // } else {
    //   toast.error(res.error || 'Failed to issue drugs');
    // }

    // setIsSubmitting(false);
  }

  // ------------------ UI ------------------
  return (
    <>
      <Form {...form}>
        <form
          onSubmit={form.handleSubmit(handleSubmitForm)}
          className="space-y-6"
        >
          {/* ================= PATIENT + APPOINTMENT DETAILS ================= */}
          {patient && (
            <Card className="p-6">
              <div className="grid grid-cols-2 gap-6 mb-6">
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
                <div>
                  <Label>Date</Label>
                  <p className="text-lg font-medium">
                    {new Date().toLocaleDateString()}
                  </p>
                </div>
              </div>
            </Card>
          )}

          {/* ================= DRUG TABLE ================= */}
          {mergedDrugs.length > 0 && (
            <Card className="p-6">
              <div className="border rounded-md">
                <div className="max-h-[60vh] overflow-y-auto">
                  <Table>
                    <TableHeader>
                      <TableRow className="lg:uppercase">
                        <TableHead>Drug Name</TableHead>
                        <TableHead>Prescribed Qty</TableHead>
                        {/* <TableHead>Issue Qty</TableHead> */}
                        <TableHead>Available Stock</TableHead>
                        <TableHead>Price/Unit</TableHead>
                        <TableHead>Total</TableHead>
                        <TableHead>Frequency</TableHead>
                        <TableHead>Duration</TableHead>
                        <TableHead>Instructions</TableHead>
                      </TableRow>
                    </TableHeader>

                    <TableBody>
                      {mergedDrugs.map((item: any, index: number) => {

                        console.log({ item });
                        return (
                          <TableRow key={item.drugId}>
                            {/* DRUG NAME */}
                            <TableCell>{item.name}</TableCell>

                            {/* PRESCRIBED QTY */}
                            <TableCell>{item.prescribedQty}</TableCell>

                            {/* ISSUE QTY */}
                            {/* <TableCell>
                              <FormField
                                control={form.control}
                                name={`drugs.${index}.quantity`}
                                render={({ field }) => (
                                  <FormItem>
                                    <FormControl>
                                      <Input
                                        type="number"
                                        {...field}
                                        min={1}
                                        onChange={(e) => {
                                          const value =
                                            parseInt(e.target.value) || 1;

                                          if (value > item.stock) {
                                            toast.error(
                                              'Cannot issue more than available stock',
                                            );
                                            return;
                                          }

                                          field.onChange(value);
                                        }}
                                        className="w-20"
                                      />
                                    </FormControl>
                                    <FormMessage />
                                  </FormItem>
                                )}
                              />
                            </TableCell> */}

                            {/* AVAILABLE STOCK */}
                            <TableCell>{item.stock}</TableCell>

                            {/* PRICE */}
                            <TableCell>{item.pricePerUnit}</TableCell>

                            {/* TOTAL */}
                            <TableCell>
                              {/* {(form.watch(`drugs.${index}.quantity`) || 0) *
                              item.pricePerUnit} */}
                              {item.pricePerUnit}
                            </TableCell>

                            {/* FREQUENCY */}
                            <TableCell>
                              {/* <Input
                              {...form.register(`drugs.${index}.frequency`)}
                              className="w-24"
                            /> */}
                              {item.frequency}
                            </TableCell>

                            {/* DURATION */}
                            <TableCell>
                              {/* <Input
                              {...form.register(`drugs.${index}.duration`)}
                              className="w-20"
                            /> */}
                              {item.duration}
                            </TableCell>

                            {/* INSTRUCTIONS */}
                            <TableCell>
                              {/* <Input
                                {...form.register(
                                  `drugs.${index}.instructions`,
                                )}
                                className="w-32"
                              /> */}
                              {item.instructions}
                            </TableCell>
                          </TableRow>
                        );
                      }
                     )}
                    </TableBody>
                  </Table>
                </div>
              </div>
            </Card>
          )}

          {/* ================= SUBMIT ================= */}
          <div className="flex justify-end gap-4">
            <Button type="submit" disabled={isSubmitting}>
              {isSubmitting ? 'Processing...' : 'Issue Drugs'}
            </Button>
          </div>
        </form>
      </Form>
    </>
  );
}
