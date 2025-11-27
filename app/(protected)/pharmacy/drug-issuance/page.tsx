import { BriefcaseBusiness } from 'lucide-react';

import { Pagination } from '@/components/pagination';
import { DrugIssuanceTable } from '@/components/pharmacy/drug-issuance';
import SearchInput from '@/components/search-input';
import { Card } from '@/components/ui/card';
import { SearchParamsProps } from '@/types';
import { isAuthenticatedUser } from '@/utils/is-authenticated';
import { getIssuedDrugs } from '@/utils/services/pharmacy';
import { DATA_LIMIT } from '@/utils/settings';

const Page = async (props: SearchParamsProps) => {
  await isAuthenticatedUser();

  const searchParams = await props.searchParams;
  const page = (searchParams?.p || '1') as string;
  const searchQuery = (searchParams?.q || '') as string;

  const { data, totalPages, currentPage, totalRecord } = await getIssuedDrugs({
    page: Number(page),
    search: searchQuery,
  });

  if (!data) return null;
  return (
    <div>
      <div className="flex items-center justify-between pb-2">
        <div className="hidden lg:flex items-center gap-1">
          <div>
            <h1 className="text-3xl font-bold">Drug Issued</h1>
            <p>
              <strong>{totalRecord}</strong> total prescriptions
            </p>
          </div>
        </div>
        <div className="flex gap-4">
          <SearchInput />
        </div>
      </div>
      <div className="">
        <DrugIssuanceTable data={data as any} />
        <div>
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

export default Page;
