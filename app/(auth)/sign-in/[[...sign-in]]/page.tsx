'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import { z } from 'zod';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { login } from '@/app/actions/auth';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import {
  Form,
  FormField,
  FormItem,
  FormLabel,
  FormControl,
  FormMessage,
} from '@/components/ui/form';
import Image from 'next/image';
import { LoginSchema } from '@/lib/schema';
 
const roleRedirectMap: Record<string, string> = {
  ADMIN: '/admin',
  NURSE: '/nurse',
  DOCTOR: '/doctor',
  LAB_TECHNICIAN: '/laboratory',
  LABORATORY: '/laboratory',
  PHARMACY: '/pharmacy',
  ACCOUNT: '/account',
  RECEPTION: '/reception',
};

export default function LoginForm() {
  const router = useRouter();
  const [loading, setLoading] = useState(false);
  const [serverError, setServerError] = useState('');

  const form = useForm<z.infer<typeof LoginSchema>>({
    resolver: zodResolver(LoginSchema),
    defaultValues: {
      email: '',
      password: '',
    },
  });

  const onSubmit = async (values: z.infer<typeof LoginSchema>) => {
    setLoading(true);
    setServerError('');

    try {
      const res: any = await login(values);

      if (res.success) {
        let role = res?.data.role;
        const redirectPath = roleRedirectMap[role] || '/';
        router.push(redirectPath);
      } else {
        setServerError(res.msg);
      }
    } catch (error: any) {
      console.error(error);
      setServerError('Something went wrong. Try again later.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="max-w-md mx-auto w-full bg-white shadow-md rounded-2xl p-6">
      {/* <h2 className="text-2xl font-semibold mb-4 flex flex-col items-center justify-center text-center">
        Clinic Management System
      </h2>
      <h2 className="text-2xl font-semibold mb-4 flex flex-col items-center justify-center text-center">
        <Image
          src="/logo.png"
          width={100}
          height={100}
          alt="Doctor"
          className="mb-2"
        />
        Login
      </h2> */}
      <div className="flex flex-col items-center mb-6">
        <Image
          src="/logo.png"
          width={90}
          height={90}
          alt="Clinic Logo"
          className="mb-3"
        />
        <h1 className="text-2xl md:text-3xl font-bold text-gray-800 text-center">
          IHIS 
        </h1>
        <h1 className="text-2xl md:text-3xl font-bold text-gray-800 text-center">
         Clinic Management System
        </h1>
        <p className="text-gray-500 text-sm mt-1">Sign in to continue new</p>
      </div>
      <Form {...form}>
        <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-4">
          <FormField
            control={form.control}
            name="email"
            render={({ field }) => (
              <FormItem>
                <FormLabel>Email</FormLabel>
                <FormControl>
                  <Input
                    type="email"
                    placeholder="Enter your email"
                    {...field}
                  />
                </FormControl>
                <FormMessage />
              </FormItem>
            )}
          />

          <FormField
            control={form.control}
            name="password"
            render={({ field }) => (
              <FormItem>
                <FormLabel>Password</FormLabel>
                <FormControl>
                  <Input
                    type="password"
                    placeholder="Enter your password"
                    {...field}
                  />
                </FormControl>
                <FormMessage />
              </FormItem>
            )}
          />

          {serverError && (
            <p className="text-red-500 text-sm text-center">{serverError}</p>
          )}

          <Button type="submit" className="w-full" disabled={loading}>
            {loading ? 'Signing in...' : 'Sign in'}
          </Button>
        </form>
      </Form>
    </div>
  );
}
