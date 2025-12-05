"use client";

import { useState } from "react";
import { Button } from "@/components/ui/button";
import {
    Dialog,
    DialogClose,
    DialogContent,
    DialogTitle,
    DialogTrigger,
} from "@/components/ui/dialog";
import { toast } from "sonner";
import { Edit } from "lucide-react";
import { resendPassword } from "@/app/actions/auth";


export default function ResendPasswordButton({ userId }) {
    
    const [loading, setLoading] = useState(false);
    const [open, setOpen] = useState(false);

    const handleResend = async () => {
        try {
            setLoading(true);

            const result = await resendPassword(Number(userId),);

            if (result.success) {
                toast.success("Password resent successfully!");
                setOpen(false); 
            } else {
                toast.error(result.message || "Failed to resend password");
            }
        } catch (error) {
            toast.error("Something went wrong. Try again later.");
        } finally {
            setLoading(false);
        }
    };

    return (
        <Dialog open={open} onOpenChange={setOpen}>
            <DialogTrigger asChild>
                <Button variant="outline" size="sm">
                    <Edit size={16} className="mr-1" />
                    Resend Password
                </Button>
            </DialogTrigger>

            <DialogContent>
                <DialogTitle>Resend Password?</DialogTitle>

                <p className="text-sm text-muted-foreground mt-2">
                    This will generate a new password and send it to the user email.
                    Are you sure you want to continue?
                </p>

                <div className="flex justify-end gap-2 mt-6">
                    <DialogClose asChild>
                        <Button variant="outline" disabled={loading}>
                            Cancel
                        </Button>
                    </DialogClose>

                    <Button onClick={handleResend} disabled={loading}>
                        {loading ? "Sending..." : "Yes, Resend"}
                    </Button>
                </div>
            </DialogContent>
        </Dialog>
    );
}
