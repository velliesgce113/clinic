"use client";

import React from "react";
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { PDFViewer } from "@react-pdf/renderer";
import MedicalCertificatePDF from "@/components/pdf/MedicalCertificatePDF";

export default function MedicalCertificateDialog({
    open,
    onClose,
    data,
}: {
    open: boolean;
    onClose: () => void;
    data: any;
}) {
    return (
        <Dialog open={open} onOpenChange={onClose}>
            <DialogContent className="max-w-4xl p-0">
                <DialogHeader>
                    <DialogTitle className="px-6 py-4 text-xl font-medium">
                        Medical Certificate Preview
                    </DialogTitle>
                </DialogHeader>

                {/* PDF VIEWER */}
                <div className="h-[80vh]">
                    <PDFViewer width="100%" height="100%" showToolbar>
                        <MedicalCertificatePDF data={data} />
                    </PDFViewer>
                </div>
            </DialogContent>
        </Dialog>
    );
}
