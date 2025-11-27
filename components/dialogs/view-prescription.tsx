'use client';

import { zodResolver } from '@hookform/resolvers/zod';
import { Plus } from 'lucide-react';
import { useRouter } from 'next/navigation';
import { useEffect, useState } from 'react';
import { useForm } from 'react-hook-form';
import { toast } from 'sonner';

import { addNewBill } from '@/app/actions/medical';
import { PatientBillSchema } from '@/lib/schema';
import { z } from 'zod';
import { CustomInput } from '../custom-inputs';
import { Button } from '../ui/button';
import { CardDescription, CardHeader } from '../ui/card';
import { PDFViewer } from '@react-pdf/renderer';
import { pdf } from '@react-pdf/renderer';
import {
  Dialog,
  DialogContent,
  DialogTitle,
  DialogTrigger,
} from '../ui/dialog';

import PrescriptionPDF from '@/components/pdf/PrescriptionPDF';

export const ViewPrescription = ({
  id,
  appId,
  prescriptionData,
  appointment,
}: any) => {
  const [isLoading, setIsLoading] = useState(false);
  const router = useRouter();
  const [open, setOpen] = useState(false);

  // console.log({ prescriptionData });
  const drugList = prescriptionData.flatMap((p: any) =>
    p.drugs.map((d:any) => ({
      id: d.id,
      name: d.drug.name,
      category: d.drug.category,
      quantity: d.quantity,
      frequency: d.frequency,
      duration: d.duration,
      instructions: d.instructions,
      description: d.drug.description,
      expiryDate: d.drug.expiryDate,
    })),
  );

  const data = {
    doctorDetails: appointment?.doctor,
    patientDetails: appointment?.patient,
    drugs: drugList,
  };
  return (
    <>
      <Dialog open={open} onOpenChange={setOpen}>
        <DialogTrigger asChild>
          <Button
            size="sm"
            className="text-sm font-normal"
            onClick={() => {
              setOpen(true);
            }}
          >
            <Plus size={22} className="text-gray-400" />
            View Prescription
          </Button>
        </DialogTrigger>
        <DialogContent className="max-w-5xl w-full h-[90%]">
          <CardHeader className="px-0">
            <DialogTitle>Prescription</DialogTitle>
          </CardHeader>
          <PDFViewer width="100%" height="500">
            <PrescriptionPDF data={data} />
          </PDFViewer>
        </DialogContent>
      </Dialog>
    </>
  );
};
