import { create } from 'zustand';
import { api } from '../lib/axios';

export interface Job {
  id: number;
  title: string;
  description: string;
  location: string;
  salary?: string;
  employmentType?: string;
  organizationId: number;
  createdAt: string;
  organization?: {
    id: number;
    name: string;
    logoUrl?: string;
  };
}

interface JobState {
  jobs: Job[];
  recommendedJobs: Job[];
  isLoading: boolean;
  error: string | null;
}

export const useJobStore = create<JobState>()(() => ({
  jobs: [],
  recommendedJobs: [],
  isLoading: false,
  error: null,
}));

export async function fetchJobs() {
  useJobStore.setState({ isLoading: true, error: null });
  try {
    const res = await api.get('/Job');
    useJobStore.setState({ jobs: res.data || [], isLoading: false });
  } catch (error) {
    console.error("Failed to fetch jobs", error);
    useJobStore.setState({ isLoading: false, error: "Failed to load jobs" });
  }
}

export async function searchJobs(query: string) {
  if (!query.trim()) {
    return fetchJobs();
  }
  useJobStore.setState({ isLoading: true, error: null });
  try {
    // Send multiple possible parameter names to ensure compatibility
    const res = await api.get('/Job/search', { 
      params: { 
        query: query,
        q: query,
        title: query,
        keyword: query
      } 
    });
    useJobStore.setState({ jobs: res.data || [], isLoading: false });
  } catch (error) {
    console.error("Search failed", error);
    useJobStore.setState({ isLoading: false, error: "Search failed" });
  }
}
export async function fetchRecommendedJobs() {
  const userId = localStorage.getItem("userId");
  if (!userId) return;
  
  try {
    const res = await api.get(`/JobMatching/recommended-jobs/${userId}`);
    useJobStore.setState({ recommendedJobs: res.data || [] });
  } catch (error) {
    console.error("Failed to fetch recommended jobs", error);
  }
}

export async function fetchSkillGap(jobId: number) {
  const userId = localStorage.getItem("userId");
  if (!userId) return null;
  
  try {
    const res = await api.get(`/Ai/skill-gap/${userId}/${jobId}`);
    return res.data; // This will return the AI analysis of missing skills
  } catch (error) {
    console.error("Failed to fetch skill gap", error);
    return null;
  }
}

export async function draftCoverLetter(jobId: number) {
  const userId = localStorage.getItem("userId");
  if (!userId) return null;
  
  try {
    const res = await api.post('/Ai/draft-cover-letter', { userId, jobId });
    return res.data;
  } catch (error) {
    console.error("Failed to draft cover letter", error);
    return null;
  }
}
