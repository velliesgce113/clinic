import { z } from 'zod';
import { DrugCategory } from './types/pharmacy';

export const LoginSchema = z.object({
  email: z.string().email('Enter a valid email'),
  password: z
    .string()
    .min(1, 'Password is required')
    .min(8, 'Password must have than 8 characters')
    .regex(
      /^(?=.*\d)(?=.*[!@#$%^&*])(?=.*[a-z])(?=.*[A-Z]).{8,}$/,
      'Password must contain at least 8 characters that includes at least 1 uppercase, 1 lowercase, 1 number and 1 special character.',
    ),
});

export const PatientFormSchema = z.object({
  first_name: z
    .string()
    .trim()
    .min(2, 'First name must be at least 2 characters.')
    .max(30, '`First name must be at most 30 characters'),
  last_name: z
    .string()
    .trim()
    .min(2, 'Last name must be at least 2 characters.')
    .max(30, '`Last name must be at most 30 characters'),
  date_of_birth: z.string().min(1, 'Date of birth is required'),
  gender: z.enum(['MALE', 'FEMALE'], { message: 'Gender is required!' }),
  phone: z
    .string()
    .regex(
      /^(\+91\d{10}|\+60\d{9,10})$/,
      'Enter a valid phone number with country code (EX: +60 for Malaysia)',
    ),
  email: z.string().email('Invalid email address.'),
  address: z
    .string()
    .min(5, 'Address must be at least 5 characters')
    .max(500, 'Address must be at most 500 characters'),
  marital_status: z.enum(
    ['married', 'single', 'divorced', 'widowed', 'separated'],
    { message: 'Marital status is required.' },
  ),
  emergency_contact_name: z
    .string()
    .min(2, 'Emergency contact name is required.')
    .max(50, 'Emergency contact must be at most 50 characters'),
  emergency_contact_number: z
    .string()
    .regex(
      /^(\+91\d{10}|\+60\d{9,10})$/,
      'Enter a valid phone number with country code (EX: +60 for Malaysia)',
    ),
  relation: z.enum(['mother', 'father', 'husband', 'wife', 'other'], {
    message: 'Relations with contact person required',
  }),
  blood_group: z.string().optional(),
  allergies: z.string().optional(),
  medical_conditions: z.string().optional(),
  medical_history: z.string().optional(),
  insurance_provider: z.string().optional(),
  insurance_number: z.string().optional(),
  privacy_consent: z
    .boolean()
    .default(false)
    .refine((val) => val === true, {
      message: 'You must agree to the privacy policy.',
    }),
  service_consent: z
    .boolean()
    .default(false)
    .refine((val) => val === true, {
      message: 'You must agree to the terms of service.',
    }),
  medical_consent: z
    .boolean()
    .default(false)
    .refine((val) => val === true, {
      message: 'You must agree to the medical treatment terms.',
    }),
  img: z.string().optional(),
  primaryPhysician: z.string().optional(),
});

export const workingDaySchema = z.object({
  day: z.enum([
    'monday',
    'tuesday',
    'wednesday',
    'thursday',
    'friday',
    'saturday',
    'sunday',
  ]),
  start_time: z.string(),
  close_time: z.string(),
});

export const DoctorSchema = z.object({
  name: z
    .string()
    .trim()
    .min(2, 'Name must be at least 2 characters')
    .max(50, 'Name must be at most 50 characters'),
  phone: z
    .string()
    .regex(
      /^(\+91\d{10}|\+60\d{9,10})$/,
      'Enter a valid phone number with country code (EX: +60 for Malaysia)',
    ),
  email: z.string().email('Invalid email address.'),
  address: z
    .string()
    .min(5, 'Address must be at least 5 characters')
    .max(500, 'Address must be at most 500 characters'),
  specialization: z.string().min(2, 'Specialization is required.'),
  license_number: z.string().min(2, 'License number is required'),
  type: z.enum(['FULL', 'PART'], { message: 'Type is required.' }),
  department: z.string().min(2, 'Department is required.'),
  img: z.string().optional(),
  password: z
    .string()
    .min(0, { message: 'Password must be at least 8 characters long!' })
    .optional()
    .or(z.literal('')),
  status: z.string().min(1, 'Status is required.'),
});
export const WorkingDaysSchema = z.array(workingDaySchema).optional();

export const StaffSchema = z.object({
  name: z
    .string()
    .trim()
    .min(2, 'Name must be at least 2 characters')
    .max(50, 'Name must be at most 50 characters'),
  role: z.enum(['NURSE', 'LABORATORY', 'PHARMACY', 'ACCOUNT', 'RECEPTION'], {
    message: 'Role is required.',
  }),
  phone: z
    .string()
    .regex(
      /^(\+91\d{10}|\+60\d{9,10})$/,
      'Enter a valid phone number with country code (EX: +60 for Malaysia)',
    ),
  email: z.string().email('Invalid email address.'),
  address: z
    .string()
    .min(5, 'Address must be at least 5 characters')
    .max(500, 'Address must be at most 500 characters'),
  license_number: z.string().optional(),
  department: z.string().optional(),
  img: z.string().optional(),
  password: z
    .string()
    .min(0, { message: 'Password must be at least 8 characters long!' })
    .optional()
    .or(z.literal('')),
  status: z.string().min(1, 'Status is required.'),
});

export const AppointmentSchema = z.object({
  doctor_id: z.string().min(0, 'Select physician'),
  type: z.string().min(1, 'Select type of appointment'),
  appointment_date: z.string().min(1, 'Select appointment date'),
  time: z.string().min(1, 'Select appointment time'),
  note: z.string().optional(),
});

export const ProfileSchema = z.object({
  name: z.string().min(2, 'Name is required'),
  phone: z
    .string()
    .regex(
      /^(\+91\d{10}|\+60\d{9,10})$/,
      'Enter a valid phone number with country code (EX: +60 for Malaysia)',
    ),
  email: z.string().email('Invalid email'),
  role: z.string().min(1, 'Role is required'),
  img: z.string().optional(),
});

export const VitalSignsSchema = z.object({
  patient_id: z.number(),
  medical_id: z.string(),

  body_temperature: z.coerce
    .number({
      message: 'Enter recorded body temperature',
    })
    .min(1, { message: 'Body temperature must be greater than 0' }),

  heartRate: z.string().min(1, 'Enter recorded heartbeat rate'),

  systolic: z.coerce
    .number({
      message: 'Enter recorded systolic blood pressure',
    })
    .min(1, { message: 'Systolic blood pressure must be greater than 0' }),

  diastolic: z.coerce
    .number({
      message: 'Enter recorded diastolic blood pressure',
    })
    .min(1, { message: 'Diastolic blood pressure must be greater than 0' }),

  respiratory_rate: z.coerce.number().optional(),

  oxygen_saturation: z.coerce.number().optional(),

  weight: z.coerce
    .number({
      message: 'Enter recorded weight (Kg)',
    })
    .min(1, { message: 'Weight must be greater than 0' }),

  height: z.coerce
    .number({
      message: 'Enter recorded height (Cm)',
    })
    .min(1, { message: 'Height must be greater than 0' }),
});

export const DiagnosisSchema = z.object({
  patient_id: z.string(),
  medical_id: z.string(),
  doctor_id: z.string(),
  symptoms: z.string({ message: 'Symptoms required' }),
  diagnosis: z.string({ message: 'Diagnosis required' }),
  notes: z.string().optional(),
  prescribed_medications: z.string().optional(),
  follow_up_plan: z.string().optional(),
});

export const ServicesSchema = z.object({
  name: z.string().min(2, {
    message: 'Service name must be at least 2 characters.',
  }),
  category: z.string().min(2, {
    message: 'Category must be at least 2 characters.',
  }),
  price: z.string().min(1, {
    message: 'Price is required.',
  }),
  description: z.string().optional(),
  department: z.enum(['GENERAL', 'LABORATORY']).default('GENERAL'),
});

export const PaymentSchema = z.object({
  id: z.string(),
  bill_date: z.coerce.date(),
  discount: z.string({ message: 'discount' }),
  total_amount: z.string(),
});

export const PatientBillSchema = z.object({
  payment_id: z.string(),
  service_name: z.string(),
  service_date: z.string(),
  appointment_id: z.string(),
  quantity: z.string({ message: 'Quantity is required' }),
  unit_cost: z.string({ message: 'Unit cost is required' }),
  total_cost: z.string({ message: 'Total cost is required' }),
});

export const LabRequestSchema = z.object({
  patientName: z.string().min(2, 'Patient name must be at least 2 characters'),
  recordId: z.string().min(1, 'Medical ID is required'),
  patientId: z.number().min(1, 'Patient ID is required'),
  age: z.string().min(1, 'Age must be a positive number'),
  gender: z.enum(['male', 'female'], {
    required_error: 'Please select a gender',
  }),
  testTypes: z.array(z.string()).min(1, 'Please select at least one test type'),
  priority: z.enum(['routine', 'urgent', 'stat'], {
    required_error: 'Please select priority level',
  }),
  requestDate: z.string().min(1, 'Request date is required'),
  specialInstructions: z.string().optional(),
});

export const LabResultSchema = z.object({
  testId: z.string().min(1, 'Test ID is required'),
  testDate: z.string().min(1, 'Test date is required'),
  result: z.string().min(1, 'Result is required'),
  status: z.enum(['PENDING', 'COMPLETED', 'CANCELLED'], {
    message: 'Status is required!',
  }),
  notes: z.string().optional(),
});

export const drugSchema = z.object({
  name: z.string().min(1, 'Drug name is required'),
  category: z.nativeEnum(DrugCategory, {
    required_error: 'Category is required',
  }),
  batchNumber: z.string().min(1, 'Batch number is required'),
  manufacturer: z.string().min(1, 'Manufacturer is required'),
  quantity: z.number().min(0, 'Quantity must be 0 or greater'),
  pricePerUnit: z.number().min(0, 'Price must be 0 or greater'),
  expiryDate: z.string().min(1, 'Expiry date is required'),
  low_stock_threshold: z.number().min(0, 'Low stock must be 0 or greater'),
  description: z.string().optional(),
});

export const invoiceSchema = z.object({
  providerName: z.string().min(1, 'Provider name is required'),
  purchaseDate: z.date(),
  notes: z.string().optional(),
});

export const PaymentFormSchema1 = z.object({
  payment_id: z.string().min(1, 'Patient ID is required'),
  patient_id: z.string().min(1, 'Patient ID is required'),
  appointment_id: z.string().min(1, 'Appointment ID is required'),
  total_amount: z
    .string()
    .min(1, 'Total amount is required')
    .transform((val) => parseFloat(val)),
  discount: z
    .string()
    .optional()
    .transform((val) => (val ? parseFloat(val) : 0)),
  amount_paid: z
    .string()
    .min(1, 'Amount paid is required')
    .transform((val) => parseFloat(val)),
  payment_method: z.enum(['CASH', 'GPAY']),
  remarks: z.string().optional(),
});

// export const PaymentFormSchema = z
//   .object({
//     payment_id: z.string().min(1, 'Patient ID is required'),
//     patient_id: z.string().min(1, 'Patient ID is required'),
//     appointment_id: z.string().min(1, 'Appointment ID is required'),
//     total_amount: z
//       .string()
//       .min(1, 'Total amount is required')
//       .transform((val) => parseFloat(val)),
//     discount: z
//       .string()
//       .optional()
//       .refine((val) => Number(val ?? 0) >= 0, {
//         message: 'Discount must not be negative',
//       }),
//     amount_paid: z
//       .string()
//       .min(1, 'Amount paid is required')
//       .refine((val) => Number(val) > 0, {
//         message: 'Amount paid must be greater than 0',
//       }),
//     payment_method: z.enum(['CASH', 'GPAY', 'INSURANCE']),
//     remarks: z.string().optional(),
//   })
//   .refine((data) => Number(data.amount_paid) <= Number(data.total_amount), {
//     message: 'Amount paid cannot exceed total amount',
//     path: ['amount_paid'],
//   });

export const PaymentFormSchema = z
  .object({
    payment_id: z.string().min(1, 'Payment ID is required'),
    patient_id: z.string().min(1, 'Patient ID is required'),
    appointment_id: z.string().min(1, 'Appointment ID is required'),

    total_amount: z
      .string()
      .min(1, 'Total amount is required')
      .transform((val) => parseFloat(val)),

    discount: z
      .string()
      .optional()
      .refine((val) => Number(val ?? 0) >= 0, {
        message: 'Discount must not be negative',
      }),

    // optional here — we validate conditionally
    // amount_paid: z.string().optional(),
    amount_paid: z
      .string()
      .optional()
      .refine(
        (val) => {
          if (!val) return true; // allow empty because optional
          return /^[0-9]+(\.[0-9]{1,2})?$/.test(val); // only numbers, optional decimals
        },
        {
          message: 'Amount paid must be a valid number',
        },
      ),

    payment_method: z.enum(['CASH', 'GPAY', 'INSURANCE']),
    remarks: z.string().optional(),
  })
  .superRefine((data, ctx) => {
    // 👉 CASE 1: When not insurance → amount_paid is required & must be > 0
    if (data.payment_method !== 'INSURANCE') {
      if (!data.amount_paid || Number(data.amount_paid) <= 0) {
        ctx.addIssue({
          path: ['amount_paid'],
          code: z.ZodIssueCode.custom,
          message: 'Amount paid is required and must be greater than 0',
        });
      }
    }

    // 👉 CASE 2: Insurance → amount_paid must be empty or zero
    if (data.payment_method === 'INSURANCE') {
      if (data.amount_paid && Number(data.amount_paid) > 0) {
        ctx.addIssue({
          path: ['amount_paid'],
          code: z.ZodIssueCode.custom,
          message: 'Amount paid must be empty for insurance payments',
        });
      }
    }

    // 👉 Additional rule: amount_paid should not exceed total amount
    if (
      data.amount_paid &&
      Number(data.amount_paid) > Number(data.total_amount)
    ) {
      ctx.addIssue({
        path: ['amount_paid'],
        code: z.ZodIssueCode.custom,
        message: 'Amount paid cannot exceed total amount',
      });
    }
  });

export const MedicalCertificateFormSchema = z.object({
  patient_name: z.string().min(1, 'Patient name is required'),

  age: z
    .string()
    .min(1, 'Age is required')
    .refine((val) => !isNaN(Number(val)), 'Age must be a number'),

  gender: z.string().min(1, 'Gender is required'),

  email: z.string().email('Invalid email address.'),

  doctor_name: z.string().min(1, 'Doctor name is required'),

  specialization: z.string().min(0, 'Specialization is required'),

  sickness: z.string().min(1, 'Sickness is required'),

  description: z.string().min(1, 'Description is required'),

  rest_from: z.string().min(1, 'Rest from date is required'),

  rest_to: z.string().min(1, 'Rest to date is required'),

  issued_date: z.string().min(1, 'Issued date is required'),
});
