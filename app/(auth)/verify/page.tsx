'use client';

import { useEffect, useState } from 'react';
import { useRouter, useSearchParams } from 'next/navigation';
import { Button } from '@/components/ui/button';
import { verifyEmail } from '@/app/actions/auth';

export default function VerifyPage() {
  const router = useRouter();
  const params = useSearchParams();
  const token = params.get('token');
  const [loading, setLoading] = useState(true);
  const [serverMsg, setServerMsg] = useState('');
  const [isSuccess, setIsSuccess] = useState(false);

  useEffect(() => {
    const handleVerify = async () => {
      if (!token) {
        setServerMsg('Missing verification token.');
        setIsSuccess(false);
        setLoading(false);
        return;
      }

      try {
        const res = await verifyEmail(token); // ✅ Direct server action call
        setIsSuccess(res.success);
        setServerMsg(res.msg);
        if (res.success) {
          setTimeout(() => router.push('/sign-in'), 3000);
        }
      } catch (err) {
        setServerMsg('Something went wrong.');
        setIsSuccess(false);
      } finally {
        setLoading(false);
      }
    };

    handleVerify();
  }, [token, router]);

  if (loading) {
    return (
      <div className="flex h-screen items-center justify-center text-lg text-gray-600">
        Verifying your email...
      </div>
    );
  }

  return (
    <div className="flex min-h-screen flex-col items-center justify-center text-center px-4">
      {isSuccess ? (
        <>
          <h1 className="text-3xl font-bold text-green-600">
            ✅ Email Verified!
          </h1>
          <p className="mt-3 text-gray-600">
            {serverMsg} Redirecting to sign in...
          </p>
        </>
      ) : (
        <>
          <h1 className="text-3xl font-bold text-red-600">
            ❌ Verification Failed
          </h1>
          <p className="mt-3 text-gray-600">{serverMsg}</p>
          <Button className="mt-4" onClick={() => router.push('/sign-in')}>
            Go to Sign In
          </Button>
        </>
      )}
    </div>
  );
}
