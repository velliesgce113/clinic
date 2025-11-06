'use client';

import { useEffect, useState } from 'react';
import { useForm } from 'react-hook-form';
import { z } from 'zod';
import { zodResolver } from '@hookform/resolvers/zod';
import { Eye, EyeOff } from 'lucide-react';
import { getProfile, updateProfile, updatePassword } from '@/app/actions/auth';
import { Input } from '@/components/ui/input';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { toast } from 'sonner';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import { ProfileSchema } from '@/lib/schema';

// 🔐 Password Validation Schema
const PasswordSchema = z.object({
  currentPassword: z.string().min(6, 'Current password is required'),
  newPassword: z.string().min(6, 'New password must be at least 6 characters'),
  confirmPassword: z.string().min(6, 'Please confirm your new password'),
});

export default function ProfilePage() {
  const [loading, setLoading] = useState(true);

  // 🧩 Profile Form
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

  // 🔑 Password Form
  const {
    register: registerPassword,
    handleSubmit: handlePasswordSubmit,
    reset: resetPassword,
  } = useForm<z.infer<typeof PasswordSchema>>({
    resolver: zodResolver(PasswordSchema),
    defaultValues: {
      currentPassword: '',
      newPassword: '',
      confirmPassword: '',
    },
  });

  const [showPassword, setShowPassword] = useState({
    currentPassword: false,
    newPassword: false,
    confirmPassword: false,
  });

  // 🟢 Fetch user profile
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
      } else {
        toast.error(res.message || 'Failed to fetch profile');
      }
      setLoading(false);
    })();
  }, [form]);

  // 🔵 Handle Profile Update
  const onSubmitProfile = async (data: z.infer<typeof ProfileSchema>) => {
    const res = await updateProfile(data);
    if (res.status === 200) toast.success(res.message);
    else toast.error(res.message);
  };

  // 🔐 Handle Password Update
  const onSubmitPassword = async (data: z.infer<typeof PasswordSchema>) => {
    if (data.newPassword !== data.confirmPassword)
      return toast.error('New passwords do not match.');

    const res = await updatePassword({
      oldPassword: data.currentPassword,
      newPassword: data.newPassword,
    });

    if (res.status === 200) {
      toast.success(res.message);
      resetPassword();
    } else {
      toast.error(res.message);
    }
  };

  if (loading)
    return (
      <div className="flex items-center justify-center min-h-[60vh] text-gray-500">
        Loading profile...
      </div>
    );

  const profile = form.watch();

  return (
    <div className="p-6 max-w-5xl mx-auto space-y-8">
      {/* 🧍 Profile Header */}
      <div className="flex items-center gap-6 border-b pb-4">
        <Avatar className="h-12 w-12 cursor-pointer hover:opacity-80 transition">
          <AvatarImage
            src={profile?.img || '/images/profile.jpg'}
            alt={profile?.name || 'Profile'}
          />
          <AvatarFallback>
            {profile?.email?.[0]?.toUpperCase() || 'U'}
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

      {/* 📝 Update Profile */}
      <Card>
        <CardHeader>
          <CardTitle>Update Profile Information</CardTitle>
        </CardHeader>
        <CardContent>
          <form
            onSubmit={form.handleSubmit(onSubmitProfile)}
            className="space-y-6"
          >
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="text-sm text-gray-600">Name</label>
                <Input {...form.register('name')} />
              </div>
              <div>
                <label className="text-sm text-gray-600">Phone</label>
                <Input {...form.register('phone')} />
              </div>
            </div>

            <div>
              <label className="text-sm text-gray-600">Email</label>
              <Input {...form.register('email')} disabled />
            </div>

            <Button type="submit" className="w-[25%]">
              Save Profile
            </Button>
          </form>
        </CardContent>
      </Card>

      {/* 🔒 Update Password */}
      <Card>
        <CardHeader>
          <CardTitle>Change Password</CardTitle>
        </CardHeader>
        <CardContent>
          <form
            onSubmit={handlePasswordSubmit(onSubmitPassword)}
            className="space-y-6"
          >
            {[
              { label: 'Current Password', name: 'currentPassword' },
              { label: 'New Password', name: 'newPassword' },
              { label: 'Confirm Password', name: 'confirmPassword' },
            ].map((field) => (
              <div key={field.name}>
                <label className="text-sm text-gray-600">{field.label}</label>
                <div className="relative">
                  <Input
                    type={
                      showPassword[field.name as keyof typeof showPassword]
                        ? 'text'
                        : 'password'
                    }
                    {...registerPassword(
                      field.name as keyof z.infer<typeof PasswordSchema>,
                    )}
                    className="pr-10"
                  />
                  <button
                    type="button"
                    onClick={() =>
                      setShowPassword((prev) => ({
                        ...prev,
                        [field.name]: !prev[field.name as keyof typeof prev],
                      }))
                    }
                    className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-500 hover:text-gray-700"
                  >
                    {showPassword[field.name as keyof typeof showPassword] ? (
                      <EyeOff className="h-5 w-5" />
                    ) : (
                      <Eye className="h-5 w-5" />
                    )}
                  </button>
                </div>
              </div>
            ))}

            <Button type="submit" variant="secondary" className="w-[25%]">
              Update Password
            </Button>
          </form>
        </CardContent>
      </Card>
    </div>
  );
}
