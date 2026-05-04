import { create } from 'zustand';
import { api } from '../lib/axios';
import { useProfile, fetchProfile } from './useProfile';


function parseJwt(token: string) {
  try {
    return JSON.parse(atob(token.split('.')[1]));
  } catch (e) {
    return null;
  }
}

interface AuthState {
  user: any | null;
  isLoading: boolean;
  error: string | null;
}


export const useAuthStore = create<AuthState>()(() => ({
  user: null,
  isLoading: false,
  error: null,
}));


export async function loginUser(data: any, navigate: any) {
  useAuthStore.setState({ isLoading: true, error: null });
  console.log("Отправка данных на логин:", data); // Посмотри в консоль, что тут
  
  try {
    const res = await api.post('/Auth/login', {
      email: data.email,
      password: data.password
    });

    console.log("Ответ сервера:", res.data);

    // Берем токен (проверь в Swagger, как именно называется поле: token или accessToken)
    const token = res.data?.data?.token || res.data?.accessToken || res.data?.token;
    
    if (token) {
      localStorage.setItem("token", token);
      const decoded = parseJwt(token);
      if (decoded && decoded.sub) {
        localStorage.setItem("userId", decoded.sub);
        fetchMe(); // Fetch full user object from server
        fetchProfile(decoded.sub);
      }

      useAuthStore.setState({ isLoading: false });
      
      // Сразу идем на главную
      navigate('/'); 
    } else {
      throw new Error("Токен не получен");
    }

  } catch (error: any) {
    console.error("Ошибка при логине:", error);
    let errorMsg = "Неверный email или пароль";
    
    if (!error.response) {
      errorMsg = "Сервер недоступен. Проверьте подключение к интернету.";
    } else if (error.response?.data?.message) {
      if (Array.isArray(error.response.data.message)) {
        errorMsg = error.response.data.message[0];
      } else if (typeof error.response.data.message === 'string') {
        errorMsg = error.response.data.message;
      }
    }
    useAuthStore.setState({ isLoading: false, error: errorMsg });
  }
}
// --- НОВАЯ ФУНКЦИЯ РЕГИСТРАЦИИ ---
export async function registerUser(payload: any, navigate: any) {
  useAuthStore.setState({ isLoading: true, error: null });
  try {
    // 1. Регистрация
    await api.post('/Auth/register', payload);

    // 2. Автоматический логин сразу после регистрации
    const loginRes = await api.post('/Auth/login', {
      email: payload.email,
      password: payload.password
    });

    const token = loginRes.data?.data?.token || loginRes.data?.accessToken || loginRes.data?.token;
    if (token) {
      localStorage.setItem("token", token);
      const decoded = parseJwt(token);
      if (decoded && decoded.sub) {
        localStorage.setItem("userId", decoded.sub);
        fetchMe(); // Fetch full user object from server
        fetchProfile(decoded.sub);
      }

      useAuthStore.setState({ isLoading: false });
      // 3. Летим на главную, где сработает загрузка профиля
      navigate('/');
    }
  } catch (error: any) {
    console.error("Ошибка при регистрации:", error);
    let errorMsg = "Registration failed";
    if (!error.response) {
      errorMsg = "Сервер недоступен. Проверьте подключение.";
    } else {
      errorMsg = error.response?.data?.message?.[0] || error.response?.data?.message || "Registration failed";
    }
    useAuthStore.setState({ isLoading: false, error: errorMsg });
  }
}

export function logoutUser(navigate: any) {
  localStorage.removeItem("token");
  localStorage.removeItem("userId");
  
  // Clear stores
  useAuthStore.setState({ user: null });
  useProfile.setState({ profile: null });
  
  navigate('/login');
}

export async function fetchMe() {
  try {
    const res = await api.get('/User/me');
    useAuthStore.setState({ user: res.data });
    return res.data;
  } catch (error) {
    console.error("Fetch me failed", error);
    return null;
  }
}

