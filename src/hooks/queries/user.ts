import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import api from '@/lib/axios';

export interface UserProfile {
  id: number;
  phone_number?: string | null;
  name?: string | null;
  email?: string | null;
  profile_image_url?: string | null;
  global_sms_enabled?: boolean | number;
  global_email_enabled?: boolean | number;
  global_push_enabled?: boolean | number;
  timezone?: string;
  created_at?: string;
  subscription?: {
    has_selected_plan?: boolean;
    plan_id: 'free' | 'personal-pro' | 'family-business' | null;
    billing_interval: 'monthly' | 'yearly' | null;
    status: string | null;
    current_period_end: string | null;
    cancel_at_period_end: boolean;
  };
}

export const useGetProfile = () => {
  return useQuery<UserProfile>({
    queryKey: ['userProfile'],
    queryFn: async () => {
      const response = await api.get('/users/profile');
      return response.data;
    },
  });
};

export const useUpdateProfile = () => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async (data: FormData | (Partial<UserProfile> & { remove_profile_image?: boolean })) => {
      const isFormData = typeof FormData !== 'undefined' && data instanceof FormData;
      const response = await api.put('/users/profile', data, {
        headers: isFormData ? { 'Content-Type': 'multipart/form-data' } : undefined,
      });
      return response.data;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['userProfile'] });
    }
  });
};

export const useDeleteAccount = () => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async (email: string) => {
      const response = await api.delete('/users/account', {
        data: { email }
      });
      return response.data;
    },
    onSuccess: () => {
      queryClient.clear();
    }
  });
};
