import { UserStatus } from "@prisma/client";

export const DATA_LIMIT = 10;

export const SPECIALIZATION = [
  {
    label: "General Physician",
    value: "general physician",
    department: "General Physician",
  },
  {
    label: "Cardiologist",
    value: "cardiologist",
    department: "Cardiovascular",
  },
  {
    label: "Cardiologist",
    value: "cardiologist",
    department: "Cardiovascular",
  },
  {
    label: "Dermatologist",
    value: "dermatologist",
    department: "Dermatology",
  },
  {
    label: "Endocrinologist",
    value: "endocrinologist",
    department: "Endocrinology",
  },
  {
    label: "Gastroenterologist",
    value: "gastroenterologist",
    department: "Gastroenterology",
  },
  {
    label: "Neurologist",
    value: "neurologist",
    department: "Neurology",
  },
  {
    label: "Oncologist",
    value: "oncologist",
    department: "Oncology",
  },
  {
    label: "Orthopedic Surgeon",
    value: "orthopedic surgeon",
    department: "Orthopedics",
  },
  {
    label: "Pediatrician",
    value: "pediatrician",
    department: "Pediatrics",
  },
  {
    label: "Psychiatrist",
    value: "psychiatrist",
    department: "Psychiatry",
  },
  {
    label: "Radiologist",
    value: "radiologist",
    department: "Radiology",
  },
  {
    label: "Urologist",
    value: "urologist",
    department: "Urology",
  },
  {
    label: "Ophthalmologist",
    value: "ophthalmologist",
    department: "Ophthalmology",
  },
  {
    label: "Obstetrician/Gynecologist",
    value: "obstetrician/gynecologist",
    department: "Obstetrics and Gynecology",
  },
  {
    label: "Anesthesiologist",
    value: "anesthesiologist",
    department: "Anesthesiology",
  },
  {
    label: "Pulmonologist",
    value: "pulmonologist",
    department: "Pulmonology",
  },
  {
    label: "Rheumatologist",
    value: "rheumatologist",
    department: "Rheumatology",
  },
  {
    label: "Otolaryngologist (ENT)",
    value: "otolaryngologist",
    department: "Otolaryngology (ENT)",
  },
  {
    label: "Nephrologist",
    value: "nephrologist",
    department: "Nephrology",
  },
  {
    label: "Geriatrician",
    value: "geriatrician",
    department: "Geriatrics",
  },
  {
    label: "Others",
    value: "others",
    department: "Others",
  },
];

export const STATUS = [
  {
    label: UserStatus.PENDING,
    value: UserStatus.PENDING,
  },
  {
    label: UserStatus.ACTIVE,
    value: UserStatus.ACTIVE,
  },
  // {
  //   label: UserStatus.SUSPENDED,
  //   value: UserStatus.SUSPENDED,
  // },
  {
    label: UserStatus.INACTIVE,
    value: UserStatus.INACTIVE,
  },
];