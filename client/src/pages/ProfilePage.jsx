import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { usersAPI } from '@/lib/api';
import { useAuthStore } from '@/stores/authStore';
import { Button } from '@/components/ui/Button';
import { Input } from '@/components/ui/Input';
import { Skeleton } from '@/components/ui/Skeleton';
import { Save, ArrowLeft } from 'lucide-react';
import toast from 'react-hot-toast';

/**
 * Validation Schema for Profile Form
 * Defines required and optional fields
 */
const profileSchema = z.object({
  name: z.string().min(2, 'Name must be at least 2 characters'),
  email: z.string().email('Invalid email address'),
  phone: z.string().optional(),
  location: z.string().optional(),
  headline: z.string().optional(),
  summary: z.string().optional(),
});

/**
 * Profile Page Component
 */
export default function ProfilePage() {
  const navigate = useNavigate();
  const queryClient = useQueryClient();
  const { user } = useAuthStore();
  const [isEditing, setIsEditing] = useState(false);

  /**
   * Fetch user profile
   */
  const { data: profileData, isLoading } = useQuery({
    queryKey: ['user-profile'],
    queryFn: usersAPI.getMyProfile,
    enabled: !!user,
  });

  // Extract profile safely
  const profile = profileData?.data?.profile || {};

  /**
   * React Hook Form Setup
   */
  const {
    register,
    handleSubmit,
    reset,
    formState: { errors, isSubmitting },
  } = useForm({
    resolver: zodResolver(profileSchema),
    defaultValues: {
      name: user?.name ?? '',
      email: user?.email ?? '',
      phone: '',
      location: '',
      headline: '',
      summary: '',
    },
  });

  /**
   * Update form values when API data loads
   */
  useEffect(() => {
    if (user || profile) {
      reset({
        name: user?.name ?? '',
        email: user?.email ?? '',
        phone: profile?.phone ?? '',
        location: profile?.location ?? '',
        headline: profile?.headline ?? '',
        summary: profile?.summary ?? '',
      });
    }
  }, [user, profile, reset]);

  /**
   * Mutation to update profile
   */
  const updateMutation = useMutation({
    mutationFn: (data) => usersAPI.updateMyProfile(data),

    onSuccess: () => {
      toast.success('Profile updated successfully!');
      setIsEditing(false);

      // Refresh profile data
      queryClient.invalidateQueries({ queryKey: ['user-profile'] });
    },

    onError: (error) => {
      const message =
        error?.response?.data?.message ||
        error?.message ||
        'Failed to update profile';

      toast.error(message);
    },
  });

  /**
   * Form Submit Handler
   */
  const onSubmit = (data) => {
    updateMutation.mutate(data);
  };

  /**
   * Loading UI
   */
  if (isLoading) {
    return (
      <div className="space-y-6">
        <Skeleton className="h-12 w-1/3" />
        <Skeleton className="h-96" />
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50 dark:bg-dark-950 py-12">
      <div className="max-w-4xl mx-auto px-4">

        {/* Header */}
        <div className="mb-8">
          <button
            onClick={() => navigate('/dashboard')}
            className="flex items-center gap-2 text-blue-600 font-semibold mb-4"
          >
            <ArrowLeft className="w-5 h-5" />
            Back to Dashboard
          </button>

          <h1 className="text-3xl font-bold">Edit Profile</h1>
        </div>

        {/* Form */}
        <div className="bg-white p-6 rounded-lg shadow">
          <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">

            {/* Name */}
            <div>
              <label>Full Name</label>
              <Input {...register('name')} disabled={!isEditing} />
              {errors.name && <p>{errors.name.message}</p>}
            </div>

            {/* Email */}
            <div>
              <label>Email</label>
              <Input {...register('email')} disabled />
            </div>

            {/* Phone */}
            <div>
              <label>Phone</label>
              <Input {...register('phone')} disabled={!isEditing} />
            </div>

            {/* Location */}
            <div>
              <label>Location</label>
              <Input {...register('location')} disabled={!isEditing} />
            </div>

            {/* Headline */}
            <div>
              <label>Headline</label>
              <Input {...register('headline')} disabled={!isEditing} />
            </div>

            {/* Summary */}
            <div>
              <label>Summary</label>
              <textarea
                {...register('summary')}
                disabled={!isEditing}
                className="w-full border p-2"
              />
            </div>

            {/* Buttons */}
            <div className="flex gap-3">
              {!isEditing ? (
                <Button type="button" onClick={() => setIsEditing(true)}>
                  Edit Profile
                </Button>
              ) : (
                <>
                  <Button type="submit" disabled={isSubmitting}>
                    {isSubmitting ? 'Saving...' : 'Save'}
                  </Button>

                  <button
                    type="button"
                    onClick={() => {
                      setIsEditing(false);
                      reset();
                    }}
                    className="px-4 py-2 bg-gray-400 text-white"
                  >
                    Cancel
                  </button>
                </>
              )}
            </div>

          </form>
        </div>

      </div>
    </div>
  );
}
