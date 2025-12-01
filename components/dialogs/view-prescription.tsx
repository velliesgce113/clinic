'use client';

import { Eye } from 'lucide-react';
import { useState } from 'react';
import { Button } from '../ui/button';
import { PDFViewer } from '@react-pdf/renderer';
import { Dialog, DialogContent, DialogTrigger } from '../ui/dialog';
import PrescriptionPDF from '@/components/pdf/PrescriptionPDF';

export const ViewPrescription = ({ prescriptionData, appointment }: any) => {
  const [open, setOpen] = useState(false);

console.log("ooo",{ prescriptionData });
  const drugList = prescriptionData.flatMap((p: any) =>
    p.drugs.map((d: any) => ({
      id: d.id,
      name: d.drug.name,
      category: d.drug.category,
      quantity: d.quantity,
      frequency: d.frequency,
      duration: d.duration,
      instructions: d.instructions,
      description: d.drug.description,
      expiryDate: d.drug.expiryDate,
      status: p.status,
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
            <Eye size={22} className="text-gray-400" />
            View Prescription
          </Button>
        </DialogTrigger>
        <DialogContent className="max-w-5xl w-full h-[90%]">
          {/* <CardHeader className="px-0">
            <DialogTitle>Prescription</DialogTitle>
          </CardHeader> */}
          <h2 className="text-xl font-semibold mb-0">Prescription</h2>
          <PDFViewer width="100%" height="500">
            <PrescriptionPDF data={data} />
          </PDFViewer>
        </DialogContent>
      </Dialog>
    </>
  );
};
