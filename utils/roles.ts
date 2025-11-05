import { Roles } from '@/types/globals';
import { auth } from '@/lib/auth';
import { USER_ROLES } from '.';

export const checkRole = async (role: Roles) => {
  const user = await auth();

  const user_role = (user?.role || USER_ROLES.PATIENT).toUpperCase();

  return user_role === role;
};

export const getRole = async () => {
  const user = await auth();

  const role = (user?.role || USER_ROLES.PATIENT).toLowerCase();

  return role;
};
