import Image from 'next/image';
import React from 'react';
import { getRole } from '@/utils/roles';
import { auth } from '@clerk/nextjs/server';
import { redirect } from 'next/navigation';
import { checkAndAddNewUser } from '../actions/general-actions';

const AuthLayout = async ({ children }: { children: React.ReactNode }) => {
  const { userId } = await auth();
  const userRole = await getRole();

  if (userId && userRole) {
    checkAndAddNewUser();
    redirect(`/${userRole}`);
  }
  
  return (
    <div className="w-full h-screen flex items-center justify-center">
      <div className="w-1/2 h-full flex items-center justify-center">
        {children}
      </div>
      <div className="hidden md:flex w-1/2 h-full relative">
        <Image
          src={'/logo.png'}
          width={1000}
          height={1000}
          alt="Doctor"
          className="w-full h-full p-40 object-cover"
        />
        <div className="absolute top-0 left-0 w-full h-full bg-black bg-opacity-40 z-10 flex flex-col items-center justify-center">
        </div>
      </div>
    </div>
  );
};

export default AuthLayout;
