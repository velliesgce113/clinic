'use client';

import { SignIn, useUser } from '@clerk/nextjs';
import { dark } from '@clerk/themes';
import { useTheme } from 'next-themes';
import { useRouter } from 'next/navigation';
import { useEffect, useState } from 'react';

export default function SignInPage() {
  const { user, isLoaded } = useUser();
  const { theme } = useTheme();
  const router = useRouter();

  const [isRedirecting, setIsRedirecting] = useState(false);

  useEffect(() => {
    if (isLoaded && user) {
      const role = user?.publicMetadata?.role;
      if (role) {
        setIsRedirecting(true);
        // small delay prevents white flash
        setTimeout(() => router.push(`/${role}`), 300);
      }
    }
  }, [isLoaded, user, router]);

  // Show loader while redirecting to avoid white flash
  if (isRedirecting) {
    return (
      <div className="flex items-center justify-center min-h-screen text-black">
        <p className="animate-pulse">Redirecting...</p>
      </div>
    );
  }

  // Ensure page has consistent background even before redirect
  return (
    <SignIn
      appearance={{
        baseTheme: theme === 'dark' ? dark : undefined,
        elements: {
          socialButtonsBlockButton: { display: 'none' },
          dividerRow: { display: 'none' },
          formButtonPrimary: 'py-2.5',
          formFieldInput: 'py-3',
          footerAction: { display: 'none' },
          only: 'email',
        },
      }}
    />
  );
}
