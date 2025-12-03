'use client';

import { zodResolver } from '@hookform/resolvers/zod';
import { Pen, Plus } from 'lucide-react';
import { useRouter } from 'next/navigation';
import { useEffect, useState } from 'react';
import { useForm } from 'react-hook-form';
import { toast } from 'sonner';
import * as z from 'zod';

import { addLabResult } from '@/app/actions/medical';
import { Button } from '@/components/ui/button';
import {
  Form,
  FormControl,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
} from '@/components/ui/form';
import { Input } from '@/components/ui/input';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import { Textarea } from '@/components/ui/textarea';
import { LabResultSchema } from '@/lib/schema';

import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from '../ui/dialog';

type STATUS = 'PENDING' | 'COMPLETED' | 'CANCELLED';

export const LabResultForm = ({
  id,
  disabled,
  label,
  data,
}: {
  id: number;
  disabled: boolean;
  label: string;
  data?: {
    test_date: Date;
    result: string;
    resultNote?: string;
    status: string;
    fileUrls: any
  };
}) => {
  const router = useRouter();
  const [isLoading, setIsLoading] = useState(false);
  const [open, setOpen] = useState(false);
  const [uploadedUrls, setUploadedUrls] = useState<string[]>([]);

  const form = useForm<z.infer<typeof LabResultSchema>>({
    resolver: zodResolver(LabResultSchema),
    defaultValues: {
      testId: id.toString() || '',
      testDate: new Date().toISOString().slice(0, 10),
      result: '',
      status: 'PENDING',
      notes: '',
    },
  });

  async function onSubmit(values: z.infer<typeof LabResultSchema>) {
    try {
      setIsLoading(true);

      const res = await addLabResult({ ...values, files: uploadedUrls, });
      if (res.success) {
        router.refresh();
        setOpen(false);
        toast.success(res?.message);
        form.reset();
      } else {
        toast.error(res?.message);
      }
    } catch (error) {
      console.log(error);
      toast.error('Something went wrong. Please try again.');
    } finally {
      setIsLoading(false);
    }
  }

  useEffect(() => {
    data &&
      form.reset({
        testId: id.toString(),
        testDate: data.test_date
          ? new Date(data.test_date).toISOString().slice(0, 10)
          : new Date().toISOString().slice(0, 10),
        result: data.result || '',
        status: (data.status || 'PENDING') as STATUS,
        notes: data.resultNote || '',
      });

    console.log("AAAA", { data });
    // ✅ Load already uploaded files
    if (data?.fileUrls && Array.isArray(data?.fileUrls)) {
      setUploadedUrls(data.fileUrls);
    }
  }, [data]);

  const MAX_FILES = 5;

  const handleFileUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const files = e.target.files ? Array.from(e.target.files) : [];

    // Check limit
    if (uploadedUrls.length + files.length > MAX_FILES) {
      toast.error(`You can upload maximum ${MAX_FILES} files.`);
      e.target.value = ""; // reset file input
      return;
    }

    for (const file of files) {
      // Prevent duplicate files by name + size
      const isDuplicate = uploadedUrls.some((url) =>
        url.includes(file.name)
      );

      if (isDuplicate) {
        toast.error(`File "${file.name}" is already uploaded.`);
        continue;
      }

      const formData = new FormData();
      formData.append("file", file);

      const res = await fetch("/api/upload-lab-files", {
        method: "POST",
        body: formData,
      });

      const json = await res.json();

      if (json.url) {
        setUploadedUrls((prev) => [...prev, json.url]);
      }
    }

    e.target.value = ""; // allow re-selecting same file later
  };

  const handleRemoveFile = async (url: string) => {
    try {
      const res = await fetch("/api/delete-lab-file", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ url }),
      });

      const json = await res.json();

      if (json.success) {
        setUploadedUrls((prev) => prev.filter((u) => u !== url));
        toast.success("File removed");
      } else {
        toast.error("Failed to delete file");
      }
    } catch {
      toast.error("Error deleting file");
    }
  };



  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogTrigger
        asChild
        disabled={disabled}
        className="disabled:cursor-not-allowed disabled:opacity-50"
      >
        <button
          className="text-[13px] font-normal flex items-center text-black dak:text-emerald-500"
          onClick={() => {
            setOpen(true);
          }}
        >
          {label !== 'Edit' ? (
            <Plus className="h-4 w-4" />
          ) : (
            <Pen className="h-3 w-3" />
          )}
          {label}
        </button>
      </DialogTrigger>
      <DialogContent className="max-h-[90vh] overflow-y-auto">
        <DialogHeader>
          <DialogTitle>Add Test Result </DialogTitle>
        </DialogHeader>
        <Form {...form}>
          <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-6">
            <div className="grid gap-4 md:grid-cols-2">
              <FormField
                control={form.control}
                name="testDate"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Test Date</FormLabel>
                    <FormControl>
                      <Input type="date" {...field} />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />
            </div>

            <FormField
              control={form.control}
              name="result"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Result</FormLabel>
                  <FormControl>
                    <Input placeholder="Enter test result" {...field} />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />

            <FormField
              control={form.control}
              name="status"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Status</FormLabel>
                  <Select
                    onValueChange={field.onChange}
                    defaultValue={field.value}
                  >
                    <FormControl>
                      <SelectTrigger>
                        <SelectValue placeholder="Select status" />
                      </SelectTrigger>
                    </FormControl>
                    <SelectContent>
                      <SelectItem value="COMPLETED">Completed</SelectItem>
                      <SelectItem value="PENDING">Pending</SelectItem>
                      <SelectItem value="CANCELLED">Cancelled</SelectItem>
                    </SelectContent>
                  </Select>
                  <FormMessage />
                </FormItem>
              )}
            />

            <FormField
              control={form.control}
              name="notes"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Notes</FormLabel>
                  <FormControl>
                    <Textarea
                      placeholder="Add any additional notes"
                      {...field}
                    />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />

            <FormField
              control={form.control}
              name="files"
              render={() => (
                <FormItem>
                  <FormLabel>Upload Files (Max 5)</FormLabel>
                  <FormControl>
                    <Input
                      type="file"
                      multiple
                      disabled={uploadedUrls.length >= MAX_FILES}
                      accept="image/*,application/pdf"
                      onChange={handleFileUpload}
                    />
                  </FormControl>
                  <FormMessage />
                  {uploadedUrls.length >= MAX_FILES && (
                    <p className="text-gray-500 text-xs mt-1">
                      Maximum file limit reached.
                    </p>
                  )}
                </FormItem>
              )}
            />

            {uploadedUrls.length > 0 && (
              <div className="mt-3 space-y-2">
                <p className="text-sm font-medium">Uploaded Files:</p>
                <ul className="text-sm space-y-1">
                  {uploadedUrls.map((url) => (
                    <li key={url} className="flex items-center justify-between">
                      <a
                        href={url}
                        target="_blank"
                        className="text-blue-600 underline truncate max-w-[160px] block"
                      >
                        {url.split('/').pop()}
                      </a>

                      <button
                        type="button"
                        className="text-red-600 text-[10px] border px-1.5 py-0.5 rounded"

                        onClick={() => handleRemoveFile(url)}
                      >
                        Remove
                      </button>
                    </li>
                  ))}
                </ul>
              </div>
            )}

            <Button
              disabled={isLoading}
              type="submit"
              className="w-full disabled:cursor-not-allowed disabled:opacity-50"
            >
              Submit Lab Result
            </Button>
          </form>
        </Form>
      </DialogContent>
    </Dialog>
  );
};
