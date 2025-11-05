'use client';

import { LogOut } from 'lucide-react';
import { Button } from './ui/button';
import { logout } from '@/lib/auth'; // 👈 import your server action
import { useRouter } from 'next/navigation';

export const LogoutButton = () => {
  const router = useRouter();

  const logoutUser = async () => {
    await logout(); // 👈 call your server action
    router.push('/sign-in'); // 👈 redirect to login
  };

  return (
    <Button
      onClick={logoutUser}
      variant="outline"
      className="w-fit bottom-0 gap-2 px-0 md:px-4"
    >
      <LogOut /> <span className="hidden lg:block">Logout</span>
    </Button>
  );
};
