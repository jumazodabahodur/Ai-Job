import { create } from 'zustand';
import { api } from '../lib/axios';

interface PostState {
  posts: any[];
  userPosts: any[];
  savedPosts: any[];
  isLoading: boolean;
  isCreateModalOpen: boolean;
  isPosting: boolean;
  modalContent: string;
  modalImageUrl: string;
}

export const usePostStore = create<PostState>()(() => ({
  posts: [],
  userPosts: [],
  savedPosts: [],
  isLoading: false,
  isCreateModalOpen: false,
  isPosting: false,
  modalContent: "",
  modalImageUrl: "",
}));

export async function fetchFeed() {
  usePostStore.setState({ isLoading: true });
  try {
    const res = await api.get('/Post/feed');
    const postsData = Array.isArray(res.data) ? res.data : (res.data?.data || []);
    usePostStore.setState({ posts: postsData, isLoading: false });
  } catch (error) {
    usePostStore.setState({ isLoading: false });
  }
}

export async function fetchUserPosts(userId: string) {
  usePostStore.setState({ isLoading: true });
  try {
    const res = await api.get('/Post/feed');
    const allPosts = Array.isArray(res.data) ? res.data : (res.data?.data || []);
    
    // Be very inclusive with ID matching
    const filtered = allPosts.filter((p: any) => {
      const pUserId = p.userId || p.authorId || p.user?.id;
      return String(pUserId) === String(userId);
    });
    
    usePostStore.setState({ userPosts: filtered, isLoading: false });
  } catch (error) {
    usePostStore.setState({ isLoading: false });
  }
}

export function clearUserPosts() {
  usePostStore.setState({ userPosts: [] });
}

export async function createPost(content: string, imageUrl: string) {
  usePostStore.setState({ isPosting: true });
  try {
    await api.post('/Post', { content, imageUrl });
    fetchFeed();
    usePostStore.setState({
      isCreateModalOpen: false,
      isPosting: false,
      modalContent: "",
      modalImageUrl: ""
    });
  } catch (error) {
    console.error("Failed to create post", error);
    usePostStore.setState({ isPosting: false });
  }
}

export async function likePost(postId: number) {
  const previousPosts = usePostStore.getState().posts;
  usePostStore.setState({
    posts: previousPosts.map((post) => {
      if (post.id === postId) {
        return {
          ...post,
          likeCount: post.likedByMe ? post.likeCount - 1 : post.likeCount + 1,
          likedByMe: !post.likedByMe
        };
      }
      return post;
    })
  });
  try {
    await api.post(`/Post/${postId}/like`);
  } catch (error) {
    console.error("Like failed, reverting state", error);
    usePostStore.setState({ posts: previousPosts });
  }
}

export async function addComment(postId: number, content: string) {
  const previousPosts = usePostStore.getState().posts;
  usePostStore.setState({
    posts: previousPosts.map((post) => 
      post.id === postId ? { ...post, commentCount: post.commentCount + 1 } : post
    )
  });
  try {
    await api.post(`/Post/${postId}/comments`, { content });
  } catch (error) {
    console.error("Comment failed, reverting state", error);
    usePostStore.setState({ posts: previousPosts });
  }
}

export async function fetchComments(postId: number) {
  try {
    const res = await api.get(`/Post/${postId}/comments`);
    return res.data;
  } catch (error) {
    console.error("Failed to fetch comments", error);
    return [];
  }
}

export async function savePost(postId: number) {
  const state = usePostStore.getState();
  const postToSave = state.posts.find(p => p.id === postId);
  
  const previousPosts = state.posts;
  usePostStore.setState({
    posts: previousPosts.map((post) => 
      post.id === postId ? { ...post, isSaved: !post.isSaved } : post
    )
  });

  try {
    // Try standard pattern
    await api.post(`/Post/${postId}/bookmark`);
  } catch (error) {
    console.warn("API Save failed, using localStorage as fallback");
    // LocalStorage fallback
    const savedIds = JSON.parse(localStorage.getItem('savedPostIds') || '[]');
    if (savedIds.includes(postId)) {
      const newIds = savedIds.filter((id: number) => id !== postId);
      localStorage.setItem('savedPostIds', JSON.stringify(newIds));
    } else {
      savedIds.push(postId);
      localStorage.setItem('savedPostIds', JSON.stringify(savedIds));
    }
  }
}

export async function fetchSavedPosts() {
  usePostStore.setState({ isLoading: true });
  try {
    // Try standard pattern or fallback to user specific bookmarks
    const res = await api.get(`/Post/bookmarks`); // Or another variant if this fails
    const savedData = Array.isArray(res.data) ? res.data : (res.data?.data || []);
    usePostStore.setState({ savedPosts: savedData, isLoading: false });
  } catch (error) {
    console.warn("Failed to fetch saved posts from API, checking localStorage");
    const savedIds = JSON.parse(localStorage.getItem('savedPostIds') || '[]');
    
    // If we have saved IDs, we need to find these posts in our current feed or fetch them
    // For now, let's filter the current feed or return empty if feed is empty
    const allPosts = usePostStore.getState().posts;
    const filtered = allPosts.filter(p => savedIds.includes(p.id));
    
    // If feed is empty, we might need to fetch it first
    if (allPosts.length === 0 && savedIds.length > 0) {
       await fetchFeed();
       const updatedPosts = usePostStore.getState().posts;
       const reFiltered = updatedPosts.filter(p => savedIds.includes(p.id));
       usePostStore.setState({ savedPosts: reFiltered, isLoading: false });
    } else {
       usePostStore.setState({ savedPosts: filtered, isLoading: false });
    }
  }
}

export async function repostPost(postId: number) {
  const previousPosts = usePostStore.getState().posts;
  
  // Optimistic UI for the icon color/count
  usePostStore.setState({
    posts: previousPosts.map((post) => 
      post.id === postId ? { 
        ...post, 
        repostCount: post.repostCount + 1,
        repostedByMe: true 
      } : post
    )
  });

  try {
    const res = await api.post(`/Post/${postId}/repost`);
    if (res.data) {
       // Use Swagger data directly
       const newPost = res.data;
       usePostStore.setState((state) => ({
         posts: [newPost, ...state.posts],
         userPosts: [newPost, ...state.userPosts]
       }));
    }
  } catch (error) {
    console.error("Failed to repost", error);
    // Optional: rollback the count if needed
  }
}

export async function deletePost(postId: number) {
  const previousPosts = usePostStore.getState().posts;
  const previousUserPosts = usePostStore.getState().userPosts;

  // Optimistic update
  usePostStore.setState({
    posts: previousPosts.filter(p => p.id !== postId),
    userPosts: previousUserPosts.filter(p => p.id !== postId)
  });

  try {
    await api.delete(`/Post/${postId}`);
    return true;
  } catch (error) {
    console.error("Failed to delete post", error);
    // Rollback
    usePostStore.setState({ posts: previousPosts, userPosts: previousUserPosts });
    return false;
  }
}