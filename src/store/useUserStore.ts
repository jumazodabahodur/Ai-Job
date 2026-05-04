import { create } from 'zustand';
import { api } from '../lib/axios';

export interface User {
  id: number;
  fullName: string;
  avatarUrl?: string;
  avatar?: string;
  profileImage?: string;
  image?: string;
  userImage?: string;
  email?: string;
  headline?: string;
}

interface UserState {
  users: User[];
  isLoading: boolean;
}

export const useUserStore = create<UserState>()(() => ({
  users: [],
  isLoading: false,
}));

export async function fetchAllUsers() {
  useUserStore.setState({ isLoading: true });
  try {
    const res = await api.get('/User/directory');
    useUserStore.setState({ users: res.data || [], isLoading: false });
  } catch (error) {

    console.error("Failed to fetch users", error);
    useUserStore.setState({ isLoading: false });
  }
}
