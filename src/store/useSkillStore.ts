import { create } from 'zustand';
import { api } from '../lib/axios';

interface Skill {
  id: number;
  name: string;
}

interface SkillState {
  skills: Skill[];
  searchResults: Skill[];
  isLoading: boolean;
}

export const useSkillStore = create<SkillState>()(() => ({
  skills: [],
  searchResults: [],
  isLoading: false,
}));

export async function searchSkills(name: string) {
  if (!name.trim()) {
    useSkillStore.setState({ searchResults: [] });
    return;
  }
  
  useSkillStore.setState({ isLoading: true });
  try {
    const res = await api.get('/Skill/search', { params: { name } });
    useSkillStore.setState({ searchResults: res.data || [], isLoading: false });
  } catch (error) {
    console.error("Failed to search skills", error);
    useSkillStore.setState({ isLoading: false, searchResults: [] });
  }
}

export function clearSearchResults() {
  useSkillStore.setState({ searchResults: [] });
}
