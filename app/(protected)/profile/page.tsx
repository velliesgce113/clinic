'use client';

import { zodResolver } from '@hookform/resolvers/zod';
import { Eye, EyeOff } from 'lucide-react';
import { useEffect, useState } from 'react';
import { useForm } from 'react-hook-form';
import { toast } from 'sonner';
import { z } from 'zod';
import { Loader } from '@/components/loader';
import { getProfile, updateProfile, updatePassword } from '@/app/actions/auth';
import { CustomInput } from '@/components/custom-inputs';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import { Form } from '@/components/ui/form';
import { ProfileSchema } from '@/lib/schema';
import { logout } from '@/lib/auth';
import { useRouter } from 'next/navigation';
// ✅ Password Schema
// const PasswordSchema = z.object({
//   currentPassword: z.string().min(6, 'Current password required'),
//   newPassword: z.string().min(6, 'New password must be at least 6 chars'),
//   confirmPassword: z.string().min(6, 'Please confirm password'),
// });

const PasswordSchema = z
  .object({
    currentPassword: z
      .string()
      .min(1, 'Password is required')
      .min(8, 'Password must have than 8 characters')
      .regex(
        /^(?=.*\d)(?=.*[!@#$%^&*])(?=.*[a-z])(?=.*[A-Z]).{8,}$/,
        'Password must contain at least 8 characters that includes at least 1 uppercase, 1 lowercase, 1 number and 1 special character.',
      ),
    newPassword: z
      .string()
      .min(1, 'Password is required')
      .min(8, 'Password must have than 8 characters')
      .regex(
        /^(?=.*\d)(?=.*[!@#$%^&*])(?=.*[a-z])(?=.*[A-Z]).{8,}$/,
        'Password must contain at least 8 characters that includes at least 1 uppercase, 1 lowercase, 1 number and 1 special character.',
      ),
    confirmPassword: z.string().min(1, 'Confirm password is required'),
  })
  .refine((data) => data.newPassword === data.confirmPassword, {
    message: "Passwords don't match",
    path: ['confirmPassword'],
  });

export default function ProfilePage() {
  const [loading, setLoading] = useState(true);
  const [showPassword, setShowPassword] = useState({
    currentPassword: false,
    newPassword: false,
    confirmPassword: false,
  });
  const router = useRouter();

  // ✅ Profile form
  const form = useForm<z.infer<typeof ProfileSchema>>({
    resolver: zodResolver(ProfileSchema),
    defaultValues: {
      name: '',
      phone: '',
      email: '',
      role: '',
      img: '',
    },
  });

  // ✅ Password form
  const passwordForm = useForm<z.infer<typeof PasswordSchema>>({
    resolver: zodResolver(PasswordSchema),
    defaultValues: {
      currentPassword: '',
      newPassword: '',
      confirmPassword: '',
    },
  });

  // ✅ Fetch profile data
  useEffect(() => {
    (async () => {
      const res = await getProfile();
      if (res.status === 200 && res.data) {
        form.reset({
          name: res.data.name || '',
          phone: res.data.phone || '',
          email: res.data.email || '',
          role: res.data.role || '',
          img: res.data.img || '',
        });
      }
      setLoading(false);
    })();
  }, [form]);

  // ✅ Update profile
  const handleProfileSubmit = async (values: z.infer<typeof ProfileSchema>) => {
    try {
      const res = await updateProfile(values);
      if (res.status === 200) toast.success(res.message);
      else toast.error(res.message);
    } catch {
      toast.error('Failed to update profile');
    }
  };

  // ✅ Update password
  const handlePasswordSubmit = async (
    values: z.infer<typeof PasswordSchema>,
  ) => {
    if (values.newPassword !== values.confirmPassword) {
      return toast.error('New passwords do not match');
    }

    try {
      const res = await updatePassword({
        oldPassword: values.currentPassword,
        newPassword: values.newPassword,
      });

      if (res.status === 200) {
        toast.success('Password updated successfully. Please login again.');
        await logout();
        router.push('/sign-in');
        passwordForm.reset();
      } else {
        toast.error(res.message);
      }
    } catch {
      toast.error('Failed to update password');
    }
  };
  if (loading)
    return (
      <div className="w-full h-screen flex items-center justify-center bg-background">
        <Loader size={40} />
      </div>
    );

  const profile = form.watch();

  return (
    <div className="p-6 max-w-4xl mx-auto space-y-8">
      {/* Profile Header */}
      <div className="flex items-center gap-6 border-b pb-4">
        <Avatar className="h-14 w-14">
          <AvatarFallback>
            {profile.name?.[0]?.toUpperCase() || 'U'}
          </AvatarFallback>
        </Avatar>
        <div>
          <h2 className="text-2xl font-semibold text-gray-900">
            {profile.name}
          </h2>
          <p className="text-gray-600">{profile.email}</p>
          <span className="inline-block mt-1 px-3 py-1 text-xs rounded-full bg-blue-100 text-blue-600 font-medium">
            {profile.role}
          </span>
        </div>
      </div>

      {/* Update Profile */}
      <Card>
        <CardHeader>
          <CardTitle>Update Profile</CardTitle>
        </CardHeader>
        <CardContent>
          <Form {...form}>
            <form
              onSubmit={form.handleSubmit(handleProfileSubmit)}
              className="space-y-6"
            >
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <CustomInput
                  type="input"
                  control={form.control}
                  name="name"
                  placeholder="John Doe"
                  label="Full Name"
                />
                <CustomInput
                  type="input"
                  control={form.control}
                  name="phone"
                  placeholder="+91 9876543210"
                  label="Phone Number"
                />
              </div>

              <CustomInput
                type="input"
                control={form.control}
                name="email"
                placeholder="example@domain.com"
                label="Email Address"
                disabled
              />

              <Button type="submit" className="md:w-[25%]">
                Save Changes
              </Button>
            </form>
          </Form>
        </CardContent>
      </Card>

      {/* Change Password */}
      <Card>
        <CardHeader>
          <CardTitle>Change Password</CardTitle>
        </CardHeader>
        <CardContent>
          <Form {...passwordForm}>
            <form
              onSubmit={passwordForm.handleSubmit(handlePasswordSubmit)}
              className="space-y-6"
            >
              {[
                { label: 'Current Password', name: 'currentPassword' },
                { label: 'New Password', name: 'newPassword' },
                { label: 'Confirm Password', name: 'confirmPassword' },
              ].map((field) => {
                const errorMsg =
                  passwordForm.formState.errors[
                    field.name as keyof z.infer<typeof PasswordSchema>
                  ]?.message;

                return (
                  <div key={field.name}>
                    <label className="text-sm text-gray-600">
                      {field.label}
                    </label>

                    <div className="relative">
                      <input
                        type={
                          showPassword[field.name as keyof typeof showPassword]
                            ? 'text'
                            : 'password'
                        }
                        {...passwordForm.register(
                          field.name as keyof z.infer<typeof PasswordSchema>,
                        )}
                        className="w-full border rounded-md px-3 py-2 pr-10"
                      />

                      <button
                        type="button"
                        onClick={() =>
                          setShowPassword((prev) => ({
                            ...prev,
                            [field.name]:
                              !prev[field.name as keyof typeof prev],
                          }))
                        }
                        className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-500 hover:text-gray-700"
                      >
                        {showPassword[
                          field.name as keyof typeof showPassword
                        ] ? (
                          <EyeOff className="h-5 w-5" />
                        ) : (
                          <Eye className="h-5 w-5" />
                        )}
                      </button>
                    </div>

                    {/* Error area BELOW input so icon doesn't shift */}
                    {errorMsg && (
                      <p className="text-red-400 text-sm mt-1">{errorMsg}</p>
                    )}
                  </div>
                );
              })}

              <Button type="submit" variant="secondary" className="md:w-[25%]">
                Update Password
              </Button>
            </form>
          </Form>
        </CardContent>
      </Card>
    </div>
  );
}
