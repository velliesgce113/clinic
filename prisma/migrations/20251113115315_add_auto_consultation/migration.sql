-- CreateTable
CREATE TABLE "AutoConsultation" (
    "id" SERIAL NOT NULL,
    "doctor_id" INTEGER NOT NULL,
    "is_active" BOOLEAN NOT NULL DEFAULT false,
    "current_token" INTEGER,
    "started_at" TIMESTAMP(3),
    "stopped_at" TIMESTAMP(3),

    CONSTRAINT "AutoConsultation_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE UNIQUE INDEX "AutoConsultation_doctor_id_key" ON "AutoConsultation"("doctor_id");

-- AddForeignKey
ALTER TABLE "AutoConsultation" ADD CONSTRAINT "AutoConsultation_doctor_id_fkey" FOREIGN KEY ("doctor_id") REFERENCES "User"("id") ON DELETE RESTRICT ON UPDATE CASCADE;
