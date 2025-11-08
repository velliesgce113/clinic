'use client';

import { zodResolver } from '@hookform/resolvers/zod';
import { useRouter } from 'next/navigation';
import React, { useState } from 'react';
import { z } from 'zod';
import { SheetHeader } from '@/components/ui/sheet';
import { toast } from 'sonner';
import { PatientFormSchema } from '@/lib/schema';
import { SubmitHandler, useForm } from 'react-hook-form';
import { createNewPatient, updatePatient } from '@/app/actions/patient';
import { GENDER, MARITAL_STATUS, RELATION } from '@/utils';
import { format } from 'date-fns';



export default function ViewAppointment({
  type,
  data,
  onSuccess,
}: {
  type: 'create' | 'update';
  data?: any;
  onSuccess?: () => void;
}) {

 

  return (
    <div>
    AAA
    </div>
  );
}
