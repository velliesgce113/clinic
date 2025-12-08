'use client';

import { zodResolver } from '@hookform/resolvers/zod';
import { Plus, Edit } from 'lucide-react';
import { useRouter } from 'next/navigation';
import { useEffect, useState } from 'react';
import { useForm } from 'react-hook-form';
import { toast } from 'sonner';

import { addNewBill, editBill } from '@/app/actions/medical';
import { PatientBillSchema } from '@/lib/schema';
import { z } from 'zod';
import { CustomInput } from '../custom-inputs';
import { Button } from '../ui/button';
import { CardDescription, CardHeader } from '../ui/card';
import {
  Dialog,
  DialogContent,
  DialogTitle,
  DialogTrigger,
} from '../ui/dialog';
import { Form } from '../ui/form';

interface DataProps {
  isAdd: boolean,
  editData: any;
  servicesData: { name: string; price: number; id: number }[];
  id?: string | number;
  appId?: string | number;
}
export const AddBills = ({ isAdd, editData, id, appId, servicesData }: DataProps) => {
  const [isLoading, setIsLoading] = useState(false);
  const router = useRouter();
  const [open, setOpen] = useState(false);
  const [data, setData] = useState<any>();

  const form = useForm<z.infer<typeof PatientBillSchema>>({
    resolver: zodResolver(PatientBillSchema),
    defaultValues: {
      payment_id: String(id),
      service_name: editData?.service_name ? editData?.service_name : "",
      service_date: editData?.service_date ? new Date(editData?.service_date).toISOString().slice(0, 10) : new Date().toISOString().slice(0, 10),
      appointment_id: String(appId),
      quantity: editData?.quantity ? String(editData?.quantity) : "1",
      unit_cost: editData?.unit_cost ? String(editData?.unit_cost) : "0.00",
      total_cost: editData?.total_cost ? String(editData?.total_cost) : "0.00",
    },
  });

  const handleOnSubmit = async (values: z.infer<typeof PatientBillSchema>) => {
    try {

      setIsLoading(true);
      
      console.log({ values });
      // const res = isAdd ? await addNewBill(values) : await editBill(editData?.id, values);

      // if (res.success) {
      //   toast.success('Patient bill added successfully!');
      //   setOpen(false);
      //   form.reset();
      //   router.refresh();
      // } else if (res.error) {
      //   toast.error(res.msg);
      // }
    } catch (error) {
      console.log(error);
      toast.error('Something went wrong. Please try again.');
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    if (servicesData) {
      setData(
        servicesData?.map((service) => ({
          value: service.name,
          label: service?.name,
        })),
      );
    }
  }, [servicesData, id]);

  

  useEffect(() => {
    if (open && editData && !isAdd) {
      form.reset({
        payment_id: String(id),
        service_name: editData.service_name,
        service_date: new Date(editData.service_date).toISOString().slice(0, 10),
        appointment_id: String(appId),
        quantity: String(editData.quantity),
        unit_cost: String(editData.unit_cost),
        total_cost: String(editData.total_cost),
      });
    }
  }, [open, editData]);


  const selectedService = form.watch('service_name');
  const quantity = form.watch('quantity');
  const unit_cost = form.watch('unit_cost');

  useEffect(() => {
    if (selectedService) {
      const service_unit_cost = servicesData.find((el) => el.name === selectedService);

      if (service_unit_cost) {
        form.setValue('unit_cost', service_unit_cost?.price.toFixed(2));
      }

      if (quantity && service_unit_cost) {
        form.setValue(
          'total_cost',
          (Number(quantity) * Number(service_unit_cost?.price!)).toFixed(2),
        );
      } else {
        form.setValue(
          'total_cost',
          (Number(quantity) * Number(unit_cost!)).toFixed(2),
        );
      }
    }
  }, [selectedService, quantity]);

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
            {
              isAdd ? <><Plus size={22} className="text-gray-400" />
                Add Bill</> :
                <><Edit size={22} className="text-gray-400" />
                  Edit </>
            }

          </Button>
        </DialogTrigger>
        <DialogContent>
          <CardHeader className="px-0">
            <DialogTitle>{isAdd ? "Add" : "Edit"} Patient Bill</DialogTitle>
            <CardDescription>
              Ensure accurate readings are perform as this may affect the
              diagnosis and other medical processes.
            </CardDescription>
          </CardHeader>

          <Form {...form}>
            <form
              onSubmit={form.handleSubmit(handleOnSubmit)}
              className="space-y-8"
            >
              <div className="flex items-center gap-2">
                {editData?.drug_id ? <CustomInput
                  type="input"
                  control={form.control}
                  name="service_name"
                  placeholder=""
                  label="Unit Cost"
                  disabled={true}
                /> : <CustomInput
                  type="select"
                  control={form.control}
                  name="service_name"
                  placeholder="Select service"
                  label="Service Name"
                  selectList={data!}
                />}
                <CustomInput
                  type="input"
                  control={form.control}
                  name="unit_cost"
                  placeholder=""
                  label="Unit Cost"
                  disabled={true}
                />
              </div>

              <div className="flex items-center gap-2">
                <CustomInput
                  type="input"
                  control={form.control}
                  name="quantity"
                  placeholder="Enter quantity"
                  label="Quantity"
                />
                <CustomInput
                  type="input"
                  control={form.control}
                  name="total_cost"
                  placeholder="0.00"
                  label="Total Cost"
                  disabled={true}
                />
              </div>

              <CustomInput
                type="input"
                control={form.control}
                name="service_date"
                label="Service Date"
                placeholder=""
                inputType="date"
              />

              <Button type="submit" disabled={isLoading} className="w-full">
                Submit
              </Button>
            </form>
          </Form>
        </DialogContent>
      </Dialog>
    </>
  );
};
