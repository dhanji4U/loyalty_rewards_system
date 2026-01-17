// hooks/useUserDetails.ts
import { useQuery } from '@tanstack/react-query';
import { auth } from '../api/apiService';

export const useUserDetails = () => {
  return useQuery({
    queryKey: ['userDetails'],
    queryFn: auth.userDetails,
    staleTime: 5 * 60 * 1000, // optional: 5 min cache
  });
};
