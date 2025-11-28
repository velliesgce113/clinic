import { Calendar, Clipboard, Home, Info, Mail, Phone } from "lucide-react";
import Image from "next/image";
import { Card, CardContent, CardHeader } from "@/components/ui/card";
import { calculateAge, formatPhoneNumber } from "@/utils";
import { Patient } from "@prisma/client";

interface PatientData extends Patient {
  primaryPhysician: { name: string; specialization: string };
}
export function PatientDetailCard({ data }: { data: PatientData }) {
  return (
    <Card className="shadow-none rounded-xl">
      <CardHeader className="flex items-start gap-4 p-4 md:px-4">
        <div className="relative w-20 h-20 xl:w-24 xl:h-24 rounded-full overflow-hidden">
          <Image
            src={data?.img || "/profile.png"}
            alt="Patient"
            fill
            objectFit="cover"
          />
        </div>
        <div>
          <h2 className="text-lg xl:text-2xl font-bold">
            {data?.first_name} {data?.last_name}
          </h2>
          <p className="text-sm text-gray-500">
            {data?.gender} - {calculateAge(data?.date_of_birth)}
          </p>
          <p className="text-xs text-gray-500">Patient ID: {data?.id}</p>
        </div>
      </CardHeader>
      <CardContent className="mt-4 space-y-4 p-4 md:px-4">
        <div className="flex items-start gap-3">
          <Calendar size={22} className="hidden md:flex text-gray-500" />
          <div>
            <p className="text-xs md:text-sm text-gray-500">Date of Birth</p>
            <p className="text-sm md:text-base font-medium">
              {data?.date_of_birth?.getDay()} /{" "}
              {data?.date_of_birth?.getMonth() + 1} /{" "}
              {data?.date_of_birth?.getFullYear()}{" "}
              <span className="font-light text-xs text-gray-600">
                (dd/mm/yyy)
              </span>
            </p>
          </div>
        </div>
        <div className="flex items-start gap-3">
          <Home size={22} className="hidden md:flex text-gray-500" />
          <div>
            <p className="text-xs md:text-sm text-gray-500">Address</p>
            <p className="text-sm md:text-base font-medium">{data?.address}</p>
          </div>
        </div>
        <div className="flex items-start gap-3">
          <Mail size={22} className="hidden md:flex text-gray-500" />
          <div>
            <p className="text-xs md:text-sm text-gray-500">Email</p>
            <p className="text-sm md:text-base font-medium lowercase">
              {data?.email}
            </p>
          </div>
        </div>
        <div className="flex items-start gap-3">
          <Phone size={22} className="hidden md:flex text-gray-500" />
          <div>
            <p className="text-xs md:text-sm text-gray-500">Mobile</p>
            <p className="text-sm md:text-base font-medium">
              {formatPhoneNumber(data?.phone)}
            </p>
          </div>
        </div>
        {/* <div className="flex items-start gap-3">
          <Clipboard size={22} className="hidden md:flex text-gray-500" />
          <div>
            <p className="text-xs md:text-sm text-gray-500">Next Visit</p>
            <p className="text-sm md:text-base font-medium">
              N/A
              <span className="text-xs text-blue-600 ml-2">(Standard)</span>
            </p>
          </div>
        </div> */}
      
        <div className="flex flex-col gap-3">
          <div>
            <p className="text-xs md:text-sm text-gray-500">
              Active Conditions
            </p>
            <p className="text-sm md:text-base font-medium">
              {data?.medical_conditions || "N/A"}
            </p>
          </div>
          <div>
            <p className="text-xs md:text-sm text-gray-500">Allergies</p>
            <p className="text-sm md:text-base font-medium capitalize">
              {data?.allergies || "N/A"}
            </p>
          </div>
        </div>
      </CardContent>
    </Card>
  );
}
