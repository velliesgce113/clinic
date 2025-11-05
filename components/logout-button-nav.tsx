'use client';

import { useRouter } from 'next/navigation';
import { logout } from '@/lib/auth';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';

export const LogoutButtonNav = ({
  user,
}: {
  user?: { firstName?: string; email?: string } | null;
}) => {
  const router = useRouter();

  const logoutUser = async () => {
    await logout();
    router.push('/sign-in');
  };

  return (
    <button onClick={logoutUser} className="relative">
      <Avatar className="h-10 w-10 cursor-pointer hover:opacity-80 transition">
        <AvatarImage
          src="/images/profile.jpg"
          alt={user?.firstName || 'Profile'}
        />
        <AvatarFallback>
          {user?.email?.[0]?.toUpperCase() || 'U'}
        </AvatarFallback>
      </Avatar>
    </button>
  );
};
