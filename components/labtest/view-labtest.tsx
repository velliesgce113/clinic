import { LabTest, Patient, Services } from "@prisma/client";
import {
  Dialog,
  DialogClose,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "../ui/dialog";
import { Button } from "../ui/button";
import { format } from "date-fns";

interface ExtendedProps extends LabTest {
  patient: Patient;
  services: Services;
  fileUrls: any
}
export const ViewLabTest = ({ data }: { data: ExtendedProps }) => {

  console.log({ data });
  return (
    <Dialog>
      <DialogTrigger asChild>
        <Button
          size={"sm"}
          variant={"link"}
          className="bg-blue-20 text-blue-500 font-normal"
        >
          View
        </Button>
      </DialogTrigger>

      <DialogContent className="max-h-[90vh] overflow-y-auto">
        <DialogHeader>
          <DialogTitle>Lab Test Details</DialogTitle>
        </DialogHeader>
        <p className="text-gray-600 dark:text-gray-400">
          Patient:{" "}
          <strong>
            {data.patient.first_name} {data.patient.last_name}
          </strong>
        </p>
        <p className="text-gray-600 dark:text-gray-400">
          Service: {data.services.name}
        </p>
        <p className="text-gray-600 dark:text-gray-400">
          Date: {data.test_date ? format(data.test_date!, "yyyy-MM-dd h:m a") : "-"}
        </p>
        <p className="text-gray-600 dark:text-gray-400">
          Note: <span className="italic text-sm">{data?.notes || "N/A"}</span>
        </p>
        <p className="text-gray-600 dark:text-gray-400">
          Status: {data.status}
        </p>
        <p className="text-gray-600 dark:text-gray-400">
          Result: {data.result || "N/A"}
        </p>
        <p className="text-gray-600 dark:text-gray-400">
          Notes:{" "}
          <span className="italic text-sm">{data.resultNote || "N/A"}</span>
        </p>
        {/* Uploaded Files Section */}
        {data?.fileUrls && data?.fileUrls.length > 0 && (
          <div className="mt-4">
            <h3 className="font-semibold mb-2">Uploaded Files</h3>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              {data?.fileUrls.map((url: any, index: any) => {
                const filename = url.split("/").pop();
                const extension = filename
                  ?.split(".")
                  .pop()
                  ?.toLowerCase();

                const isImage =
                  extension === "jpg" ||
                  extension === "jpeg" ||
                  extension === "png" ||
                  extension === "webp";

                return (
                  <div
                    key={index}
                    className="border rounded-md p-2 flex flex-col items-center"
                  >
                    {isImage ? (
                      <img
                        src={url}
                        alt="Uploaded File"
                        className="w-full h-20 object-cover rounded-md"
                      />
                    ) : (
                      <div className="w-full p-3 bg-gray-100 rounded-md text-center text-sm">
                        📄 {filename}
                      </div>
                    )}

                    <a
                      href={url}
                      target="_blank"
                      className="text-blue-600 underline text-xs mt-2"
                    >
                      Open File
                    </a>
                  </div>
                );
              })}
            </div>
          </div>
        )}

        <DialogClose asChild>
          <Button size={"sm"} variant={"outline"} className="mt-4">
            OK
          </Button>
        </DialogClose>
      </DialogContent>
    </Dialog>
  );
};
