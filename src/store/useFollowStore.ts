import { create } from 'zustand';
import { api } from '../lib/axios';

interface Connection {
  id: number;
  requesterId: number;
  addresseeId: number;
  status: string;
  addressee?: {
    id: number;
    fullName: string;
    name?: string;
    avatarUrl?: string;
    avatar?: string;
    profileImage?: string;
    userImage?: string;
    headline?: string;
  };
  requester?: {
    id: number;
    fullName: string;
    name?: string;
    avatarUrl?: string;
    avatar?: string;
    profileImage?: string;
    userImage?: string;
    headline?: string;
  };
}

interface FollowState {
  isLoading: boolean;
  connections: Connection[];
  pendingRequests: Connection[];
}

export const useFollowStore = create<FollowState>()((set) => ({
  isLoading: false,
  connections: [],
  pendingRequests: [],
}));

export async function fetchConnections() {
  useFollowStore.setState({ isLoading: true });
  try {
    const res = await api.get('/Connection/my');
    const connectionsData = Array.isArray(res.data) ? res.data : (res.data?.data || []);
    useFollowStore.setState({ connections: connectionsData, isLoading: false });
  } catch (error) {
    useFollowStore.setState({ isLoading: false });
  }
}

export async function followUser(userId: number | string) {
  useFollowStore.setState({ isLoading: true });
  try {
    // In this API, 'Follow' is 'Send Connection Request'
    await api.post(`/Connection/send/${userId}`);
    fetchConnections();
    useFollowStore.setState({ isLoading: false });
    return true;
  } catch (error: any) {
    if (error.response?.status === 409) {
      console.log("Connection already exists");
      fetchConnections();
      fetchPendingConnections();
      useFollowStore.setState({ isLoading: false });
      return true; // Treat as success for UI
    }
    console.error("Connection Error:", error);
    useFollowStore.setState({ isLoading: false });
    return false;
  }
}

export async function unfollowUser(connectionId: number | string) {
  useFollowStore.setState({ isLoading: true });
  try {
    await api.delete(`/Connection/${connectionId}`);
    fetchConnections();
    useFollowStore.setState({ isLoading: false });
    return true;
  } catch (error) {
    console.error("Remove Connection Error:", error);
    useFollowStore.setState({ isLoading: false });
    return false;
  }
}

export async function fetchPendingConnections() {
  try {
    const res = await api.get('/Connection/pending');
    const pendingData = Array.isArray(res.data) ? res.data : (res.data?.data || []);
    useFollowStore.setState({ pendingRequests: pendingData });
  } catch (error) {
    console.error("Failed to fetch pending connections", error);
  }
}

export async function respondToConnection(connectionId: number, accept: boolean) {
  useFollowStore.setState({ isLoading: true });
  try {
    await api.put(`/Connection/${connectionId}/respond`, { 
      status: accept ? 1 : 2 
    });

    // Optimistically update follower count in the profile store on accept
    if (accept) {
      const { useProfile, fetchMyProfile } = await import('./useProfile');
      const myUserId = localStorage.getItem('userId');

      // Optimistic +1 on myProfile.followersCount
      const myProfile = useProfile.getState().myProfile;
      if (myProfile) {
        useProfile.setState({
          myProfile: {
            ...myProfile,
            followersCount: (myProfile.followersCount || 0) + 1,
          }
        });
      }

      // Optimistic +1 on viewed profile if it's the current user
      const viewedProfile = useProfile.getState().profile;
      if (viewedProfile && myUserId &&
          Number(viewedProfile.id || viewedProfile.userId) === Number(myUserId)) {
        useProfile.setState({
          profile: {
            ...viewedProfile,
            followersCount: (viewedProfile.followersCount || 0) + 1,
          }
        });
      }

      // Re-sync from server in the background
      if (myUserId) fetchMyProfile(myUserId);
    }

    fetchConnections();
    fetchPendingConnections();
    useFollowStore.setState({ isLoading: false });
    return true;
  } catch (error) {
    console.error("Respond Error:", error);
    useFollowStore.setState({ isLoading: false });
    return false;
  }
}

export async function checkFollowStatus(userId: number | string) {
  const connections = useFollowStore.getState().connections;
  const pending = useFollowStore.getState().pendingRequests;
  
  // Is active friend?
  const isFriend = connections.some(c => 
    (Number(c.requesterId) === Number(userId) || Number(c.addresseeId) === Number(userId))
  );

  if (isFriend) return 'connected';

  // Is pending from me?
  const isPendingFromMe = pending.some(c => Number(c.addresseeId) === Number(userId));
  if (isPendingFromMe) return 'pending_sent';

  // Is pending to me?
  const isPendingToMe = pending.some(c => Number(c.requesterId) === Number(userId));
  if (isPendingToMe) return 'pending_received';

  return 'none';
}
