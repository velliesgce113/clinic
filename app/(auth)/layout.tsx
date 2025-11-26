import Image from 'next/image';
import React from 'react';
import { getRole } from '@/utils/roles';
import { auth } from '@/lib/auth';
import { redirect } from 'next/navigation';
import { checkAndAddNewUser } from '../actions/general-actions';

const AuthLayout = async ({ children }: { children: React.ReactNode }) => {
  // const { userId } = await auth();
  // const userRole = await getRole();

  // if (userId && userRole) {
  //   checkAndAddNewUser();
  //   redirect(`/${userRole}`);
  // }

   const user = await auth(); // user can be null
   const userRole = await getRole(); // safe, but depends on your logic

   if (user && user.userId && userRole) {
     await checkAndAddNewUser();
     redirect(`/${userRole}`);
   }
  
  return (
    <div className="w-full h-screen flex items-center justify-center bg-gray-300">
      <div className="md:w-1/2 h-full flex items-center justify-center">
        {children}
      </div>
      <div className="hidden md:flex md:w-1/2 h-full relative">
        <Image
          src={'/portraitgray.jpg'}
          width={1000}
          height={1000}
          alt="Doctor"
          className="w-full h-full object-cover"
        />
        <div className="absolute top-0 left-0 w-full h-full bg-black bg-opacity-40 z-10 flex flex-col items-center justify-center"></div>
      </div>
    </div>
  );
};

export default AuthLayout;
