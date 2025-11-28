import { format } from 'date-fns';
import { ViewAction } from '@/components/action-options';
import { getStatusVariant } from '@/components/cards/medical-history-card';
import { Pagination } from '@/components/pagination';
import SearchInput from '@/components/search-input';
import { Card } from '@/components/ui/card';
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '@/components/ui/table';
import { cn } from '@/lib/utils';
import { SearchParamsProps } from '@/types';
import { calculateAge } from '@/utils';
import { isAuthenticatedUser } from '@/utils/is-authenticated';
import { getPrescriptionAppointments } from '@/utils/services/appointment';
import { DATA_LIMIT } from '@/utils/settings';

const PharmacyAppointmentsPage = async (props: SearchParamsProps) => {
  await isAuthenticatedUser();

  const searchParams = await props.searchParams;
  const page = (searchParams?.p || '1') as string;
  const searchQuery = (searchParams?.q || '') as string;

const { data, totalRecord, totalPages, currentPage } =
  await getPrescriptionAppointments({
    page: Number(page),
    limit: DATA_LIMIT,
    search: searchQuery,
  });


console.log({data});
  if (!data) return null;

  return (
    <div className="container mx-auto">
      <div className="space-y-4">
        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-3xl font-bold">Appointments</h1>
            <p>
              <strong>{totalRecord}</strong> total appointments
            </p>
          </div>
          <input
            type="date"
            className="border border-gray-300 rounded-md p-2 text-sm"
            value={searchParams.get('appointment_date') || ''}
            onChange={(e) => {
              router.push(
                pathname +
                  '?' +
                  createQueryString('appointment_date', e.target.value),
              );
            }}
          />
          <SearchInput />
        </div>

        <div className="border rounded-md">
          <Table>
            <TableHeader>
              <TableRow className="lg:uppercase">
                <TableHead>App ID</TableHead>
                <TableHead>Patient Name</TableHead>
                <TableHead>Doctor</TableHead>
                <TableHead>Date</TableHead>
                <TableHead>Status</TableHead>
                <TableHead>Action</TableHead>
              </TableRow>
            </TableHeader>

            <TableBody>
              {data?.length === 0 ? (
                <TableRow>
                  <TableCell colSpan={6} className="text-center text-gray-400">
                    No appointments found
                  </TableCell>
                </TableRow>
              ) : (
                data?.map((appointment: any) => (
                  <TableRow key={appointment.id}>
                    <TableCell>{appointment.id}</TableCell>

                    <TableCell className="uppercase flex flex-col">
                      <p>
                        {appointment.patient?.first_name +
                          ' ' +
                          appointment.patient?.last_name}
                      </p>
                      <span className="text-sm lowercase text-gray-600">
                        {calculateAge(appointment?.patient?.date_of_birth)}
                      </span>
                    </TableCell>

                    <TableCell className="uppercase">
                      <p>{appointment.doctor?.name}</p>
                    </TableCell>

                    <TableCell>
                      {format(appointment.appointment_date, 'yyyy-MM-dd')}
                    </TableCell>

                    <TableCell>
                      <span
                        className={cn(
                          getStatusVariant(appointment?.status.toLowerCase()),
                          'px-2 py-1 rounded-full text-white text-xs',
                        )}
                      >
                        {appointment?.status}
                      </span>
                    </TableCell>

                    <TableCell>
                      <ViewAction
                        href={`/pharmacy/prescriptions/${appointment.id}`}
                        label="View Prescription"
                      />
                    </TableCell>
                  </TableRow>
                ))
              )}
            </TableBody>
          </Table>

          <Pagination
            totalRecords={totalRecord!}
            currentPage={currentPage!}
            totalPages={totalPages!}
            limit={DATA_LIMIT}
          />
        </div>
      </div>
    </div>
  );
};

export default PharmacyAppointmentsPage;
