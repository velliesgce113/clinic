import { auth } from '@/lib/auth';
import { redirect } from 'next/navigation';

export const isAuthenticatedUser = async () => {
  const user: any = await auth();

  if (!user?.userId) redirect('/sign-in');

  return { user, userId: user?.userId, role: user?.role?.toUpperCase() };
};
