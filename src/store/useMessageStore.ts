import { create } from 'zustand';
import { api } from '../lib/axios';

interface Message {
  id: number;
  content: string;
  senderId: number;
  conversationId: number;
  createdAt: string;
}

interface Conversation {
  id: number;
  participantId?: number;
  userId?: number;
  participantName: string;
  participantAvatar: string;
  avatarUrl?: string;
  fullName?: string;
  name?: string;
  lastMessage?: string;
  updatedAt: string;
}

interface MessageState {
  conversations: Conversation[];
  activeConversation: Conversation | null;
  activeParticipantProfile: any | null;
  userProfiles: Record<number | string, any>;
  messages: Message[];
  isLoading: boolean;
  isAiDrafting: boolean;
  unreadCount: number;
  setActiveConversation: (conv: Conversation | null) => void;
  startConversationWithUser: (user: any) => void;
  sendAiMessage: (prompt: string) => Promise<void>;
  deleteMessage: (messageId: number) => Promise<void>;
}

export const useMessageStore = create<MessageState>()((set) => ({
  conversations: [],
  activeConversation: null,
  activeParticipantProfile: null,
  userProfiles: {
    0: {
      fullName: "AI Assistant",
      avatarUrl: "https://cdn-icons-png.flaticon.com/512/4712/4712035.png",
      headline: "Virtual AI Assistant"
    }
  },
  messages: [],
  isLoading: false,
  isAiDrafting: false,
  unreadCount: 0,
  setActiveConversation: (conv: Conversation | null) => {
    const currentActive = useMessageStore.getState().activeConversation;
    // Clear messages when switching conversations to prevent showing old messages
    if (conv?.id !== currentActive?.id) {
      set({ messages: [], activeParticipantProfile: null });
    }
    
    set({ activeConversation: conv }); 
    if (conv && conv.id !== -1) {
      const participantId = conv.participantId || conv.userId;
      if (participantId) {
        fetchParticipantProfile(participantId);
      }
    } else if (conv?.id === -1) {

      // Set AI Assistant profile manually for the sidebar
      set({ 
        activeParticipantProfile: { 
          fullName: "AI Assistant", 
          avatarUrl: "https://cdn-icons-png.flaticon.com/512/4712/4712035.png",
          bio: "Your personal AI helper for job searching and career advice."
        } 
      });
    }
  },
  startConversationWithUser: (user: any) => {
    const state = useMessageStore.getState();
    const myId = Number(localStorage.getItem("userId"));
    
    // 1. Check if conversation already exists
    const existing = state.conversations.find(c => 
      Number(c.participantId) === Number(user.id) || 
      (c as any).user1Id === user.id || 
      (c as any).user2Id === user.id
    );

    if (existing) {
      set({ activeConversation: existing, activeParticipantProfile: user });
      return;
    }

    // 2. Create a temporary conversation object
    const tempConv: Conversation = {
      id: -Date.now(), // Unique negative ID
      participantId: Number(user.id),
      participantName: user.fullName || user.name || "User",
      participantAvatar: user.avatarUrl || user.avatar || user.profileImage || user.image,
      lastMessage: "Start a new conversation",
      updatedAt: new Date().toISOString()
    };

    set({ 
      activeConversation: tempConv, 
      activeParticipantProfile: user,
      conversations: [tempConv, ...state.conversations]
    });
  },
  sendAiMessage: async (prompt: string) => {
    const myId = Number(localStorage.getItem("userId"));
    const convId = -1;
    
    const myMsg: Message = {
      id: Date.now(),
      content: prompt,
      senderId: myId,
      conversationId: convId,
      createdAt: new Date().toISOString()
    };

    set((state) => ({ messages: [...state.messages, myMsg] }));

    try {
      // Пробуем поле 'question', так как остальные варианты не подошли.
      const res = await api.post('/Ai/ask', { question: prompt });
      const answer = res.data?.answer || res.data?.response || (typeof res.data === 'string' ? res.data : "I'm sorry, I couldn't process that.");
      
      const aiMsg: Message = {
        id: Date.now() + 1,
        content: answer,
        senderId: 0, // AI
        conversationId: convId,
        createdAt: new Date().toISOString()
      };
      set((state) => ({ messages: [...state.messages, aiMsg] }));
    } catch (error: any) {
      console.error("AI Assistant error", error);
      console.log("AI ERROR RESPONSE:", error.response?.data);
      const errorMsg: Message = {
        id: Date.now() + 2,
        content: `Error: AI Assistant failed. ${error.response?.data?.message || "Internal Server Error"}`,
        senderId: 0,
        conversationId: convId,
        createdAt: new Date().toISOString()
      };
      set((state) => ({ messages: [...state.messages, errorMsg] }));
    }
  },
  deleteMessage: async (messageId: number) => {
    const previousMessages = useMessageStore.getState().messages;
    
    // Optimistic UI update
    set((state) => ({
      messages: state.messages.filter(m => m.id !== messageId)
    }));

    // ЗАЩИТА: Если ID слишком длинный (таймштамп), не шлем запрос на сервер, так как это временный ID
    if (messageId > 10000000000) {
      return; 
    }

    try {
      await api.delete(`/Message/${messageId}`);
    } catch (error) {
      console.error("Failed to delete message", error);
      // Rollback on failure
      set({ messages: previousMessages });
    }
  }
}));

export async function fetchParticipantProfile(userId: number | string) {
  try {
    const userRes = await api.get(`/User/${userId}`);
    let mergedData = { ...userRes.data };

    try {
      // Also try to get the detailed profile for the real avatar/bio
      const profRes = await api.get(`/Profile/by-user/${userId}`);
      if (profRes.data) {
        console.log(`Profile data for user ${userId}:`, profRes.data);
        mergedData = { 
          ...mergedData, 
          ...profRes.data,
          avatarUrl: profRes.data.avatarUrl || profRes.data.avatar || profRes.data.profileImage || 
                     profRes.data.image || profRes.data.photo || profRes.data.picture || 
                     profRes.data.profilePhoto || mergedData.avatarUrl || mergedData.avatar
        };
      }
    } catch (e) {
      // Profile might not exist, use basic user data
    }
    
    useMessageStore.setState((state) => {
      const newState: any = {
        userProfiles: { ...state.userProfiles, [userId]: mergedData }
      };
      
      // Only update activeParticipantProfile if this is the active conversation's participant
      const activeConv = state.activeConversation;
      const activeParticipantId = activeConv?.participantId || activeConv?.userId;
      
      if (Number(activeParticipantId) === Number(userId)) {
        newState.activeParticipantProfile = mergedData;
      }
      
      return newState;
    });
  } catch (error) {
    console.error("Failed to fetch participant profile", error);
  }
}



export const AI_ASSISTANT_CONV = { 
  id: -1, 
  participantId: 0, 
  participantName: "AI Assistant", 
  participantAvatar: "https://cdn-icons-png.flaticon.com/512/4712/4712035.png", 
  lastMessage: "How can I help you today?", 
  updatedAt: new Date().toISOString() 
};

export async function fetchConversations() {
  const myId = Number(localStorage.getItem("userId"));
  useMessageStore.setState({ isLoading: true });
  try {
    const res = await api.get('/Conversation'); 
    let apiConversations = Array.isArray(res.data) ? res.data : (res.data?.data || []);
    
    // Auto-identify participant from Swagger objects (user1/user2)
    const profileLookups: number[] = [];
    apiConversations = apiConversations.map((conv: any) => {
      const isUser1 = Number(conv.user1Id) === myId;
      const otherUser = isUser1 ? conv.user2 : conv.user1;
      const otherId = isUser1 ? conv.user2Id : conv.user1Id;
      
      if (otherId) profileLookups.push(Number(otherId));

      return {
        ...conv,
        participantId: Number(otherId),
        participantName: otherUser?.fullName || otherUser?.name || "User",
        participantAvatar: otherUser?.avatarUrl || otherUser?.avatar || otherUser?.profileImage || otherUser?.userImage || otherUser?.image,
        lastMessage: conv.lastMessagePreview || "No messages",
        updatedAt: conv.lastMessageAt || conv.createdAt
      };
    });

    const unreadTotal = apiConversations.reduce((sum: number, conv: any) => sum + (conv.unreadCount || 0), 0);

    // Preserve temporary conversations (negative IDs except -1)
    const existingTempConvs = useMessageStore.getState().conversations.filter(c => c.id < -1);
    
    useMessageStore.setState({ 
      conversations: [AI_ASSISTANT_CONV, ...existingTempConvs, ...apiConversations], 
      unreadCount: unreadTotal,
      isLoading: false 
    });

    // Proactively fetch profiles in background if not already cached
    const currentProfiles = useMessageStore.getState().userProfiles;
    profileLookups.forEach(id => {
      if (!currentProfiles[id]) {
        fetchParticipantProfile(id);
      }
    });

  } catch (error) {


    console.error("Failed to fetch conversations, using fallback", error);
    useMessageStore.setState({ 
      conversations: [AI_ASSISTANT_CONV], 
      isLoading: false 
    });
  }
}

export async function fetchMessages(conversationId: number) {
  useMessageStore.setState({ isLoading: true });
  try {
    const res = await api.get(`/Message/by-conversation/${conversationId}`);
    const messagesData = Array.isArray(res.data) ? res.data : (res.data?.data || []);
    useMessageStore.setState({ messages: messagesData, isLoading: false });
  } catch (error) {
    console.error("Failed to fetch messages", error);
    useMessageStore.setState({ isLoading: false });
  }
}

export async function sendMessage(conversationId: number, content: string) {
  const previousMessages = useMessageStore.getState().messages;
  const myId = Number(localStorage.getItem("userId"));

  // Optimistic UI
  const optimisticMessage: Message = {
    id: Date.now(),
    content,
    senderId: myId,
    conversationId,
    createdAt: new Date().toISOString()
  };

  useMessageStore.setState({
    messages: [...previousMessages, optimisticMessage]
  });

  try {
    let actualId = conversationId;

    // If it's a new conversation (temporary negative ID)
    if (conversationId < 0) {
      const activeConv = useMessageStore.getState().activeConversation;
      const participantId = activeConv?.participantId || activeConv?.userId;
      
      if (participantId) {
        // 1. Create the conversation on backend
        const convRes = await api.post('/Conversation', { 
          user2Id: participantId // Assuming user2Id is the target in Swagger
        });
        actualId = convRes.data.id;
        
        // 2. Update the active conversation with the real ID
        const newConv = { ...activeConv, id: actualId };
        useMessageStore.setState({ activeConversation: newConv });
        
        // 3. Refresh list to replace the temporary one
        fetchConversations();
      }
    }

    // Now send the message with a real ID
    await api.post('/Message', { 
      conversationId: actualId, 
      content: content 
    });

    // Re-fetch to get real ID and server state
    fetchMessages(actualId);
  } catch (error) {
    console.error("Failed to send message", error);
    useMessageStore.setState({ messages: previousMessages });
  }
}


export async function draftAiMessage(prompt: string) {
  useMessageStore.setState({ isAiDrafting: true });
  try {
    const res = await api.post('/Ai/draft-message', null, { params: { prompt: prompt } });
    useMessageStore.setState({ isAiDrafting: false });
    return res.data?.draft || res.data; // Adjust based on real response
  } catch (error) {
    console.error("AI Draft failed", error);
    useMessageStore.setState({ isAiDrafting: false });
    return null;
  }
}
