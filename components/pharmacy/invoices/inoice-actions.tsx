'use client';

import { updateInvoiceStatus } from '@/app/actions/pharmacy';
import { Button } from '@/components/ui/button';
import { InvoiceType } from '@/lib/types/pharmacy';

import { Check, FileText, X } from 'lucide-react';
import { toast } from 'sonner';
import { PDFDownloadLink } from '@react-pdf/renderer';
import InvoicePDF from '@/components/pdf/SampleInvoicePDF';
import PurchaseInvoiceDocument from '@/components/pdf/PurchaseInvoiceDocument';

type InvoiceActionsProps = {
  id: string;
  status: string;
  data: InvoiceType;
};

export function InvoiceActions({ id, status, data }: InvoiceActionsProps) {
  const handleStatusUpdate = async (newStatus: 'RECEIVED' | 'CANCELLED') => {
    const result = await updateInvoiceStatus(id, newStatus);
    if (result.success) {
      toast.success(`Invoice marked as ${newStatus.toLowerCase()}`);
    } else {
      toast.error(result.error);
    }
  };

  return (
    <div className="flex gap-2">
      <PDFDownloadLink
        document={<PurchaseInvoiceDocument data={data} />}
        fileName="purchase-invoice.pdf"
        className="px-4 py-2 bg-blue-600 text-white rounded flex"
      >
        Download Invove <FileText className="ml-1 w-5 h-5" />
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
