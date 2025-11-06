'use client';

import { useEffect, useState } from 'react';
import Image from 'next/image';
import { Eye, EyeOff } from 'lucide-react';
import { getProfile, updateProfile, updatePassword } from '@/app/actions/auth';
import { Input } from '@/components/ui/input';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { toast } from 'sonner';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';

export default function ProfilePage() {
  const [formData, setFormData] = useState({
    name: '',
    phone: '',
    email: '',
    role: '',
    img: '',
  });

  const [passwordData, setPasswordData] = useState({
    currentPassword: '',
    newPassword: '',
    confirmPassword: '',
  });

  const [showPassword, setShowPassword] = useState<Record<string, boolean>>({
    currentPassword: false,
    newPassword: false,
    confirmPassword: false,
  });

  const [loading, setLoading] = useState(true);

  // 🟢 Fetch user profile
  useEffect(() => {
    (async () => {
      const res = await getProfile();
      if (res.status === 200) {
        setFormData(
          res?.data
            ? {
                name: res.data.name || '',
                phone: res.data.phone || '',
                email: res.data.email || '',
                role: res.data.role || '',
                img: res.data.img || '',
              }
            : {
                name: '',
                phone: '',
                email: '',
                role: '',
                img: '',
              },
        );
      } else {
        toast.error(res.message);
      }
      setLoading(false);
    })();
  }, []);

  // 🟠 Handle input changes
  const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    setFormData({ ...formData, [e.target.name]: e.target.value });
  };

  const handlePasswordChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    setPasswordData({ ...passwordData, [e.target.name]: e.target.value });
  };

  // 🔵 Update profile
  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    const res = await updateProfile(formData);
    if (res.status === 200) toast.success(res.message);
    else toast.error(res.message);
  };

  // 🔐 Update password
  const handlePasswordSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (passwordData.newPassword !== passwordData.confirmPassword)
      return toast.error('New passwords do not match.');

    try {
      const res = await updatePassword({
        oldPassword: passwordData.currentPassword,
        newPassword: passwordData.newPassword,
      });
      if (res.status === 200) {
        toast.success(res.message);
        setPasswordData({
          currentPassword: '',
          newPassword: '',
          confirmPassword: '',
        });
      } else {
        toast.error(res.message);
      }
    } catch (error: any) {
      toast.error('Failed to update password');
    }
  };

  if (loading)
    return (
      <div className="flex items-center justify-center min-h-[60vh] text-gray-500">
        Loading profile...
      </div>
    );

  return (
    <div className="p-6 max-w-5xl mx-auto space-y-8">
      {/* Profile Header */}
      <div className="flex items-center gap-6 border-b pb-4">
        <Avatar className="h-12 w-12 cursor-pointer hover:opacity-80 transition">
          <AvatarImage
            src={formData?.img || '/images/profile.jpg'}
            alt={formData?.name || 'Profile'}
          />
          <AvatarFallback>
            {formData?.email?.[0]?.toUpperCase() || 'U'}
          </AvatarFallback>
        </Avatar>
        <div>
          <h2 className="text-2xl font-semibold text-gray-900">
            {formData.name}
          </h2>
          <p className="text-gray-600">{formData.email}</p>
          <span className="inline-block mt-1 px-3 py-1 text-xs rounded-full bg-blue-100 text-blue-600 font-medium">
            {formData.role}
          </span>
        </div>
      </div>

      {/* Update Profile */}
      <Card>
        <CardHeader>
          <CardTitle>Update Profile Information</CardTitle>
        </CardHeader>
        <CardContent>
          <form onSubmit={handleSubmit} className="space-y-6">
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="text-sm text-gray-600">Name</label>
                <Input
                  name="name"
                  value={formData.name}
                  onChange={handleChange}
                />
              </div>
              <div>
                <label className="text-sm text-gray-600">Phone</label>
                <Input
                  name="phone"
                  value={formData.phone}
                  onChange={handleChange}
                />
              </div>
            </div>

            <div>
              <label className="text-sm text-gray-600">Email</label>
              <Input name="email" value={formData.email} disabled />
            </div>

            <Button type="submit" className="w-[25%]">
              Save Profile
            </Button>
          </form>
        </CardContent>
      </Card>

      {/* Update Password */}
      <Card>
        <CardHeader>
          <CardTitle>Change Password</CardTitle>
        </CardHeader>
        <CardContent>
          <form onSubmit={handlePasswordSubmit} className="space-y-6">
            {[
              { label: 'Current Password', name: 'currentPassword' },
              { label: 'New Password', name: 'newPassword' },
              { label: 'Confirm Password', name: 'confirmPassword' },
            ].map((field) => (
              <div key={field.name}>
                <label className="text-sm text-gray-600">{field.label}</label>
                <div className="relative">
                  <Input
                    type={showPassword[field.name] ? 'text' : 'password'}
                    name={field.name}
                    value={
                      passwordData[field.name as keyof typeof passwordData]
                    }
                    onChange={handlePasswordChange}
                    className="pr-10"
                  />
                  <button
                    type="button"
                    onClick={() =>
                      setShowPassword((prev) => ({
                        ...prev,
                        [field.name]: !prev[field.name],
                      }))
                    }
                    className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-500 hover:text-gray-700"
                  >
                    {showPassword[field.name] ? (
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
