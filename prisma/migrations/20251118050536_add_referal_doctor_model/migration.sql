-- CreateTable
CREATE TABLE "ReferralLetter" (
    "id" SERIAL NOT NULL,
    "appointment_id" INTEGER NOT NULL,
    "patient_id" INTEGER NOT NULL,
    "from_doctor_id" INTEGER NOT NULL,
    "to_doctor" JSONB NOT NULL,
    "diagnosis_ids" INTEGER[],
    "vitals_ids" INTEGER[],
    "notes" TEXT,
    "detailed_description" TEXT,
    "hospital_name" TEXT,
    "hospital_address" TEXT,
    "hospital_phone" TEXT,
    "hospital_email" TEXT,
    "hospital_logo_url" TEXT,
    "created_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "ReferralLetter_pkey" PRIMARY KEY ("id")
);

-- AddForeignKey
ALTER TABLE "ReferralLetter" ADD CONSTRAINT "ReferralLetter_from_doctor_id_fkey" FOREIGN KEY ("from_doctor_id") REFERENCES "User"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "ReferralLetter" ADD CONSTRAINT "ReferralLetter_appointment_id_fkey" FOREIGN KEY ("appointment_id") REFERENCES "Appointment"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "ReferralLetter" ADD CONSTRAINT "ReferralLetter_patient_id_fkey" FOREIGN KEY ("patient_id") REFERENCES "Patient"("id") ON DELETE RESTRICT ON UPDATE CASCADE;
