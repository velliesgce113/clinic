// SERVER COMPONENT
import { isAuthenticatedUser } from '@/utils/is-authenticated';
import { currentUser } from '@/lib/auth';
import { getRole } from '@/utils/roles';
import { getDoctorDashboardStatistics } from '@/utils/services/doctor';
import { auth } from '@/lib/auth';
import DoctorDashboardClient from '@/components/pages/dashboard/doctor-dashboard';

const DoctorDashboardPage = async () => {
  await isAuthenticatedUser();
  const { userId } = await auth();
  const user = await currentUser();
  const userRole = await getRole();
  const stats = await getDoctorDashboardStatistics();

  return (
    <DoctorDashboardClient
      user={user}
      userRole={userRole}
      stats={stats}
      userId={userId}
    />
  );
};

export default DoctorDashboardPage;
