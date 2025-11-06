// 'use client';

// import { useRouter } from 'next/navigation';
// import { logout } from '@/lib/auth';
// import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';

// export const LogoutButtonNav = ({
//   user,
// }: {
//   user?: { firstName?: string; email?: string } | null;
// }) => {
//   const router = useRouter();

//   const logoutUser = async () => {
//     await logout();
//     router.push('/sign-in');
//   };

//   return (
//     <button onClick={logoutUser} className="relative">
//       <Avatar className="h-10 w-10 cursor-pointer hover:opacity-80 transition">
//         <AvatarImage
//           src="/images/profile.jpg"
//           alt={user?.firstName || 'Profile'}
//         />
//         <AvatarFallback>
//           {user?.email?.[0]?.toUpperCase() || 'U'}
//         </AvatarFallback>
//       </Avatar>
//     </button>
//   );
// };



'use client';

import { useRouter } from 'next/navigation';
import { logout } from '@/lib/auth';
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import { User, Settings, LogOut } from 'lucide-react';
import { cn } from '@/lib/utils';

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
    <DropdownMenu>
      <DropdownMenuTrigger asChild>
        <button className="relative outline-none">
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
      </DropdownMenuTrigger>

      <DropdownMenuContent
        align="end"
        className="w-56 p-2 rounded-xl shadow-lg border bg-white"
      >
        <DropdownMenuLabel className="flex flex-col space-y-1">
          <span className="font-semibold text-gray-900">
            {user?.firstName || 'User'}
          </span>
          <span className="text-sm text-gray-500">{user?.email}</span>
        </DropdownMenuLabel>

        {/* <DropdownMenuSeparator /> */}

        <DropdownMenuItem
          onClick={() => router.push('/profile')}
          className="cursor-pointer flex items-center gap-2"
        >
          <User size={16} />
          Profile
        </DropdownMenuItem>

        {/* <DropdownMenuItem
          onClick={() => router.push('/settings')}
          className="cursor-pointer flex items-center gap-2"
        >
          <Settings size={16} />
          Settings
        </DropdownMenuItem> */}

        <DropdownMenuSeparator />

        <DropdownMenuItem
          onClick={logoutUser}
          className={cn(
            'cursor-pointer flex items-center gap-2 text-red-600 hover:text-red-700 focus:text-red-700',
          )}
        >
          <LogOut size={16} />
          Logout
        </DropdownMenuItem>
      </DropdownMenuContent>
    </DropdownMenu>
  );
};
