import { create } from 'zustand';
import { api } from '../lib/axios';

interface ProfileState {
  profile: any | null; // Viewed profile (could be anyone)
  myProfile: any | null; // Current logged-in user's profile
  isLoading: boolean;
}

// ОБЯЗАТЕЛЬНО: двойные скобки ()()
export const useProfile = create<ProfileState>()(() => ({
  profile: null,
  myProfile: null,
  isLoading: false,
}));

export async function fetchProfile(userId: string | number) {
  console.log("Fetching profile for ID:", userId); 
  // CLEAR OLD PROFILE DATA FIRST
  useProfile.setState({ profile: null, isLoading: true });
  try {
    const userRes = await api.get(`/User/${userId}`);
    let mergedData = { ...userRes.data };
    try {
      const res = await api.get(`/Profile/by-user/${userId}`);
      if (res.data) {
        mergedData = { ...mergedData, ...res.data };
      }
    } catch (e) {}
    useProfile.setState({ profile: mergedData, isLoading: false });
  } catch (error: any) {
    useProfile.setState({ isLoading: false });
  }
}

export async function fetchMyProfile(userId: string | number) {
  try {
    const userRes = await api.get(`/User/${userId}`);
    let mergedData = { ...userRes.data };
    try {
      const res = await api.get(`/Profile/by-user/${userId}`);
      if (res.data) mergedData = { ...mergedData, ...res.data };
    } catch (e) {}
    useProfile.setState({ myProfile: mergedData });
  } catch (error) {}
}

export async function updateProfile(userId: string | number, data: any) {
  try {
    await api.post('/Profile', { ...data, userId: Number(userId) });
    await fetchMyProfile(userId);
    // Also update viewed profile if it's the same person
    const currentViewed = useProfile.getState().profile;
    if (currentViewed && Number(currentViewed.userId || currentViewed.id) === Number(userId)) {
      fetchProfile(userId);
    }
    return true;
  } catch (error) {
    console.error("Failed to update profile", error);
    return false;
  }
}

export async function updateUser(userId: string | number, data: any) {
  try {
    await api.patch(`/User/${userId}`, data);
    await fetchMyProfile(userId);
    // Also update viewed profile if it's the same person
    const currentViewed = useProfile.getState().profile;
    if (currentViewed && Number(currentViewed.userId || currentViewed.id) === Number(userId)) {
      fetchProfile(userId);
    }
    return true;
  } catch (error) {
    console.error("Failed to update user", error);
    return false;
  }
}

export async function uploadAvatar(file: File) {
  const formData = new FormData();
  formData.append('file', file);
  try {
    const res = await api.post('/Upload/photo', formData, {
      headers: { 'Content-Type': 'multipart/form-data' }
    });
    return res.data.url || res.data; // Depending on Swagger response
  } catch (error) {
    console.error("Failed to upload photo", error);
    return null;
  }
}