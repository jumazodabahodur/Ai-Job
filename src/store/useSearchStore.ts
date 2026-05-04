import { create } from 'zustand';
import { api } from '../lib/axios';

interface UserSearchResult {
  id: number;
  fullName: string;
  name?: string;
  userName?: string;
  avatarUrl?: string;
  avatar?: string;
  profileImage?: string;
  userImage?: string;
  image?: string;
  email?: string;
  headline?: string;
}

interface SearchState {
  searchResults: UserSearchResult[];
  allUsers: UserSearchResult[];
  isLoading: boolean;
  isModalOpen: boolean;
}

export const useSearchStore = create<SearchState>()(() => ({
  searchResults: [],
  allUsers: [],
  isLoading: false,
  isModalOpen: false,
}));

// Нормализуем объект юзера — приводим name/userName → fullName
function normalizeUser(u: any): UserSearchResult {
  return {
    ...u,
    fullName: u.fullName || u.name || u.userName || `User #${u.id}`,
  };
}

// Загружаем directory один раз и кэшируем
async function ensureDirectory(): Promise<UserSearchResult[]> {
  const cached = useSearchStore.getState().allUsers;
  if (cached.length > 0) return cached;

  try {
    const res = await api.get('/User/directory');

    // Обрабатываем разные форматы ответа
    let raw: any[] = [];
    if (Array.isArray(res.data)) {
      raw = res.data;
    } else if (Array.isArray(res.data?.data)) {
      raw = res.data.data;
    } else if (Array.isArray(res.data?.items)) {
      raw = res.data.items;
    } else if (Array.isArray(res.data?.users)) {
      raw = res.data.users;
    }

    console.log('[Search] Directory loaded:', raw.length, 'users. Sample:', raw[0]);

    const users: UserSearchResult[] = raw.map(normalizeUser);
    useSearchStore.setState({ allUsers: users });
    return users;
  } catch (e) {
    console.error('[Search] Failed to load directory:', e);
    return [];
  }
}

export async function searchUsers(query: string) {
  if (!query.trim()) {
    useSearchStore.setState({ searchResults: [], isModalOpen: false });
    return;
  }

  useSearchStore.setState({ isLoading: true, isModalOpen: true });

  const users = await ensureDirectory();
  const q = query.toLowerCase().trim();

  const filtered = users.filter((u) => {
    const name = (u.fullName || '').toLowerCase();
    const email = (u.email || '').toLowerCase();
    const headline = (u.headline || '').toLowerCase();
    return name.includes(q) || email.includes(q) || headline.includes(q);
  });

  console.log(`[Search] Query "${query}" → ${filtered.length} results`);
  useSearchStore.setState({ searchResults: filtered, isLoading: false });
}

// Предзагрузка при старте приложения
export async function preloadUsers() {
  await ensureDirectory();
}

export function closeSearch() {
  useSearchStore.setState({ isModalOpen: false, searchResults: [] });
}
