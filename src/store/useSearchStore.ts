import { create } from 'zustand';
import { api } from '../lib/axios';

interface UserSearchResult {
  id: number;
  fullName: string;
  avatarUrl?: string;
  headline?: string;
}

interface SearchState {
  searchResults: UserSearchResult[];
  isLoading: boolean;
  isModalOpen: boolean;
}

export const useSearchStore = create<SearchState>()(() => ({
  searchResults: [],
  isLoading: false,
  isModalOpen: false,
}));

export async function searchUsers(query: string, localUsers?: any[]) {
  if (!query.trim()) {
    useSearchStore.setState({ searchResults: [], isModalOpen: false });
    return;
  }
  
  useSearchStore.setState({ isLoading: true, isModalOpen: true });
  
  try {
    let users = localUsers;
    
    if (!users || users.length === 0) {
      const res = await api.get('/User/directory');
      users = res.data || [];
    }

    
    const filtered = users.filter((user: any) => 
      user.fullName.toLowerCase().includes(query.toLowerCase()) ||
      (user.headline && user.headline.toLowerCase().includes(query.toLowerCase()))
    );

    useSearchStore.setState({ searchResults: filtered, isLoading: false });
  } catch (error) {
    console.error("User search failed", error);
    useSearchStore.setState({ isLoading: false, searchResults: [] });
  }
}


export function closeSearch() {
  useSearchStore.setState({ isModalOpen: false, searchResults: [] });
}
