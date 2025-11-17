"use client";

import { updateInvoiceStatus } from "@/app/actions/pharmacy";
import { Button } from "@/components/ui/button";
import { InvoiceType } from "@/lib/types/pharmacy";

import { Check, FileText, X } from "lucide-react";
import { toast } from "sonner";
import { PDFDownloadLink } from '@react-pdf/renderer';
import InvoicePDF from '@/components/pdf/InvoicePDF';

type InvoiceActionsProps = {
  id: string;
  status: string;
  data: InvoiceType;
};

export function InvoiceActions({ id, status, data }: InvoiceActionsProps) {
  const handleStatusUpdate = async (newStatus: "RECEIVED" | "CANCELLED") => {
    const result = await updateInvoiceStatus(id, newStatus);
    if (result.success) {
      toast.success(`Invoice marked as ${newStatus.toLowerCase()}`);
    } else {
      toast.error(result.error);
    }
  };

  const handleDownloadPDF = async () => {
    
    // console.log({ data });
    // const pdfBytes = await generatePdfReport(data as any);
    // const blob = new Blob([pdfBytes], { type: "application/pdf" });
    // const url = URL.createObjectURL(blob);
    // const link = document.createElement("a");
    // link.href = url;
    // link.download = "invoice.pdf";
    // link.click();
  };

  const invoiceData = {
    invoice_id: 'INV-2025-00123',
    patient_id: 'PID-7789',
    patient_name: 'John Doe',
    patient_age: 32,
    patient_gender: 'Male',
    patient_phone: '+91 9876543210',

    doctor_name: 'Dr. Priya Sharma',
    doctor_speciality: 'General Physician',

    appointment_id: 'APT-55221',
    date: '2025-02-18',
    time: '10:45 AM',

    items: [
      { name: 'Consultation Fee', qty: 1, price: 300 },
      { name: 'Blood Test – CBC', qty: 1, price: 500 },
      { name: 'X-Ray Chest', qty: 1, price: 800 },
      { name: 'Paracetamol 650mg', qty: 10, price: 15 },
      { name: 'Antibiotic Course', qty: 1, price: 350 },
    ],

    subtotal: 2100,
    discount: 50,
    tax: 75,
    total: 2125,

    payment_status: 'PAID',
    paid_amount: 2125,
    payment_method: 'Cash',

    billing_staff: 'Nurse Lakshmi',
  };


  return (
    <div className="flex gap-2">
      <Button variant="ghost" size="icon" onClick={handleDownloadPDF}>
        <FileText className="w-4 h-4" />
      </Button>
      <PDFDownloadLink
        document={<InvoicePDF invoice={invoiceData} />}
        fileName="invoice.pdf"
      >
        {({ loading }) => (loading ? 'Generating…' : 'Download Invoice PDF')}
      </PDFDownloadLink>
      {status === 'PENDING' && (
        <>
          <Button
            variant="ghost"
            size="icon"
            className="text-green-600"
            onClick={() => handleStatusUpdate('RECEIVED')}
          >
            <Check className="w-4 h-4" />
          </Button>
          <Button
            variant="ghost"
            size="icon"
            className="text-destructive"
            onClick={() => handleStatusUpdate('CANCELLED')}
          >
            <X className="w-4 h-4" />
          </Button>
        </>
      )}
    </div>
  );
}
