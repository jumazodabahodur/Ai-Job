import { useEffect, useState, useRef } from "react";
import { 
  Search, MoreHorizontal, SquarePen, Phone, Video, Info, 
  Image as ImageIcon, Paperclip, Mic, Gift, Smile, Send, Bot,
  Home, Compass, MessageSquare, Bell, Settings, Bookmark, PlusCircle, Trash2
} from "lucide-react";
import { Link } from "react-router-dom";
import { useMessageStore, fetchConversations, fetchMessages, sendMessage, draftAiMessage } from "../../store/useMessageStore";
import { useProfile } from "../../store/useProfile";
import { useLanguageStore } from "../../store/useLanguageStore";
import { usePostStore } from "../../store/usePostStore";
import { useAuthStore } from "../../store/useAuthStore";


import { BLANK_AVATAR } from "../../lib/constants";
import { resolveImageUrl } from "../../lib/imageUtils";
import Header from "../../components/Header";
import Sidebar from "../../components/layout/Sidebar";
import NewChatModal from "../../components/messages/NewChatModal";
import { useThemeStore } from "../../store/useThemeStore";

export default function Messages() {
  const conversations = useMessageStore((state) => state.conversations);
  const activeConversation = useMessageStore((state) => state.activeConversation);
  const activeParticipantProfile = useMessageStore((state) => state.activeParticipantProfile);
  const userProfiles = useMessageStore((state) => state.userProfiles);
  const setActiveConversation = useMessageStore((state) => state.setActiveConversation);
  const sendAiMessage = useMessageStore((state) => state.sendAiMessage);
  const messages = useMessageStore((state) => state.messages);
  const isLoading = useMessageStore((state) => state.isLoading);
  const isAiDrafting = useMessageStore((state) => state.isAiDrafting);
  const myProfile = useProfile((state) => state.profile) || {};
  const myUser = useAuthStore((state) => state.user);
  const myId = Number(localStorage.getItem("userId"));
  const { t } = useLanguageStore();
  const theme = useThemeStore((state) => state.theme);



  const [inputText, setInputText] = useState("");
  const [searchQuery, setSearchQuery] = useState("");
  const [isNewChatModalOpen, setIsNewChatModalOpen] = useState(false);
  const messagesEndRef = useRef<HTMLDivElement>(null);


  useEffect(() => {
    fetchConversations();
  }, []);

  useEffect(() => {
    if (activeConversation && activeConversation.id > 0) {
      fetchMessages(activeConversation.id);
    }
  }, [activeConversation]);

  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages]);

  const handleSendMessage = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!inputText.trim() || !activeConversation) return;

    const convName = activeConversation.participantName || activeConversation.fullName || activeConversation.name || "";
    if (activeConversation.id === -1 || convName === "AI Assistant") {
      const prompt = inputText;
      setInputText("");
      await sendAiMessage(prompt);
    } else {
      sendMessage(activeConversation.id, inputText);
      setInputText("");
    }
  };

  const handleAiDraft = async () => {
    const draft = await draftAiMessage("Write a friendly professional follow-up message");
    if (draft) {
      setInputText(draft);
    }
  };
  
  const filteredConversations = conversations.filter(conv => {
    const name = (conv.participantName || conv.fullName || conv.name || "").toLowerCase();
    return name.includes(searchQuery.toLowerCase());
  });

  return (

    <div className={`flex flex-col h-screen overflow-hidden font-sans transition-colors duration-300 ${
      theme === 'dark' ? 'bg-[#18191a] text-[#e4e6eb]' : 'bg-[#f0f2f5] text-[#050505]'
    }`}>
      <Header />
      <div className="flex flex-1 pt-[56px] max-w-[1600px] mx-auto w-full overflow-hidden">
        {/* 1. LEFT SIDEBAR (Global Navigation) */}
        <Sidebar activeTab="messages" />


        {/* 2. CONVERSATIONS LIST */}
        <aside className={`w-[400px] border-r flex flex-col shrink-0 transition-colors ${
          theme === 'dark' ? 'bg-[#242526] border-[#3e4042]' : 'bg-white border-slate-100'
        }`}>
          <div className="p-10 pb-6 flex items-center justify-between">
            <h2 className={`text-[24px] font-bold tracking-tight ${theme === 'dark' ? 'text-white' : 'text-slate-900'}`}>Messages</h2>

            <button 
              onClick={() => setIsNewChatModalOpen(true)}
              className="w-12 h-12 bg-[#1877f2] hover:bg-[#166fe5] text-white rounded-2xl flex items-center justify-center shadow-lg shadow-[#1877f2]/30 transition-all active:scale-90"
            >
              <PlusCircle size={24} />
            </button>
          </div>

          <div className="px-10 mb-8">
            <div className="relative group">
              <Search className="absolute left-4 top-3 text-slate-300 group-focus-within:text-[#1877f2] transition-colors" size={20} />
              <input 
                type="text" 
                placeholder="Search conversations..." 
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="w-full bg-slate-50/80 border-2 border-transparent focus:border-[#1877f2]/10 focus:bg-white pl-12 pr-4 py-3 rounded-2xl outline-none transition-all text-[15px] placeholder:text-slate-300"
              />
            </div>
          </div>



          <div className="flex-1 overflow-y-auto px-6 space-y-1">
            {filteredConversations.length === 0 ? (
              <div className="p-12 text-center text-slate-200">
                <Search size={48} className="mx-auto mb-4 opacity-10" />
                <p className="text-[15px]">No conversations yet</p>
              </div>
            ) : (
              filteredConversations.map((conv) => {
                const profile = userProfiles[Number(conv.participantId || conv.userId)];
                const fullName = profile?.fullName || conv.participantName || "User";
                
                // Prioritize all possible image fields from profile and conversation object
                const avatarUrl = profile?.avatarUrl || profile?.avatar || profile?.profileImage || profile?.userImage || conv.participantAvatar || conv.avatarUrl;
                const resolvedAvatar = resolveImageUrl(avatarUrl);
                
                const initial = fullName.charAt(0).toUpperCase();
                const colors = ['bg-blue-100 text-blue-600', 'bg-purple-100 text-purple-600', 'bg-pink-100 text-pink-600', 'bg-indigo-100 text-indigo-600'];
                const colorClass = colors[Number(conv.participantId || conv.id) % colors.length];

                return (
                  <div 
                    key={conv.id}
                    onClick={() => setActiveConversation(conv)}
                    className={`flex items-center gap-5 p-4 rounded-[24px] cursor-pointer transition-all duration-200 ${
                      activeConversation?.id === conv.id 
                        ? (theme === 'dark' ? 'bg-[#1877f2]/10 shadow-sm' : 'bg-[#eff3ff] shadow-sm') 
                        : (theme === 'dark' ? 'hover:bg-[#3a3b3c]' : 'hover:bg-slate-50')
                    }`}
                  >
                    <div className="relative shrink-0">
                      {resolvedAvatar ? (
                        <img src={resolvedAvatar} className="w-14 h-14 rounded-2xl object-cover shadow-sm" alt="" />
                      ) : (
                        <div className={`w-14 h-14 rounded-2xl flex items-center justify-center font-bold text-[22px] ${colorClass}`}>
                          {initial}
                        </div>
                      )}
                    </div>

                    <div className="flex-1 min-w-0">
                      <div className="flex justify-between items-center mb-0.5">
                        <p className={`font-bold text-[16px] truncate ${
                          activeConversation?.id === conv.id 
                            ? 'text-[#1877f2]' 
                            : (theme === 'dark' ? 'text-white' : 'text-slate-900')
                        }`}>
                          {fullName}
                        </p>
                        <span className="text-[12px] text-slate-400 font-medium">16:58</span>
                      </div>
                      <p className={`text-[14px] truncate ${activeConversation?.id === conv.id ? 'text-slate-600' : 'text-slate-400'}`}>
                        {conv.lastMessage || "Tap to chat..."}
                      </p>
                    </div>
                  </div>
                );
              })
            )}
          </div>
        </aside>



        {/* 3. CHAT WINDOW */}
        <main className={`flex-1 flex flex-col transition-colors ${theme === 'dark' ? 'bg-[#1c1e21]' : 'bg-white'}`}>
          {activeConversation ? (
            <>
              {/* Chat Header */}
              <header className={`h-[72px] px-4 border-b flex items-center justify-between shrink-0 ${
                theme === 'dark' ? 'border-[#3e4042]' : 'border-gray-200'
              }`}>
                <div className="flex items-center gap-3">
                  {(() => {
                    const avatarUrl = activeParticipantProfile?.avatarUrl || 
                                     activeParticipantProfile?.avatar || 
                                     activeParticipantProfile?.profileImage || 
                                     activeParticipantProfile?.userImage || 
                                     activeConversation.participantAvatar || 
                                     activeConversation.avatarUrl;
                    const resolvedAvatar = resolveImageUrl(avatarUrl);
                    const initial = (activeParticipantProfile?.fullName || activeConversation.participantName || "U").charAt(0).toUpperCase();

                    if (activeConversation.id === -1) {
                      return <img src={resolvedAvatar || BLANK_AVATAR} className="w-10 h-10 rounded-full object-cover shadow-sm" alt="" />;
                    }

                    return (
                      <Link to={`/profile/${activeConversation.participantId || activeConversation.id}`}>
                        {resolvedAvatar ? (
                          <img src={resolvedAvatar} className="w-10 h-10 rounded-full object-cover shadow-sm hover:opacity-80 transition-opacity" alt="" />
                        ) : (
                          <div className="w-10 h-10 rounded-full bg-blue-100 text-blue-600 flex items-center justify-center font-bold text-sm">
                            {initial}
                          </div>
                        )}
                      </Link>
                    );
                  })()}

                  <div>
                    {activeConversation.id === -1 ? (
                      <h3 className={`font-bold leading-tight ${theme === 'dark' ? 'text-white' : 'text-slate-900'}`}>
                        {activeConversation.participantName || activeConversation.fullName || activeConversation.name || "User"}
                      </h3>
                    ) : (
                      <Link 
                        to={`/profile/${activeConversation.participantId || activeConversation.id}`}
                        className={`font-bold leading-tight hover:text-[#1877f2] transition-colors ${
                          theme === 'dark' ? 'text-white' : 'text-slate-900'
                        }`}
                      >
                        {activeParticipantProfile?.fullName || activeConversation.participantName || activeConversation.fullName || activeConversation.name || "User"}
                      </Link>
                    )}
                    <p className={`text-[12px] font-medium ${theme === 'dark' ? 'text-green-400' : 'text-green-500'}`}>{t('activeNow')}</p>
                  </div>



                </div>
                <div className="flex items-center gap-3 text-[#1877f2]">
                  <div className={`p-2 rounded-full cursor-pointer transition-colors ${theme === 'dark' ? 'hover:bg-[#3a3b3c]' : 'hover:bg-gray-100'}`}><Phone size={20} /></div>
                  <div className={`p-2 rounded-full cursor-pointer transition-colors ${theme === 'dark' ? 'hover:bg-[#3a3b3c]' : 'hover:bg-gray-100'}`}><Video size={20} /></div>
                  <div className={`p-2 rounded-full cursor-pointer transition-colors ${theme === 'dark' ? 'hover:bg-[#3a3b3c]' : 'hover:bg-gray-100'}`}><Info size={20} /></div>
                </div>
              </header>

              {/* Messages Area */}
              <div className="flex-1 overflow-y-auto p-4 space-y-4 bg-[#f8f9fa]">
                {messages.map((msg, idx) => {
                  const isMe = msg.senderId === myId;
                  const profile = userProfiles[msg.senderId];
                  return (
                    <div key={msg.id || idx} className={`flex ${isMe ? 'justify-end' : 'justify-start'} items-end gap-2 animate-in fade-in slide-in-from-bottom-1 duration-300 group`}>
                      {!isMe && (
                        msg.senderId === 0 ? (
                          <div className={`w-8 h-8 rounded-full flex items-center justify-center shrink-0 mb-1 border ${
                            theme === 'dark' ? 'bg-[#1c1e21] border-[#1877f2]/20' : 'bg-[#ebf5ff] border-[#1877f2]/10'
                          }`}>
                            <Bot size={18} className="text-[#1877f2]" />
                          </div>
                        ) : (
                          <Link to={`/profile/${msg.senderId}`}>
                            <img src={resolveImageUrl(profile?.avatarUrl || profile?.avatar || profile?.profileImage || profile?.image) || BLANK_AVATAR} className="w-8 h-8 rounded-full object-cover shrink-0 mb-1 hover:opacity-80 transition-opacity" alt="" />
                          </Link>
                        )
                      )}


                      <div className={`relative max-w-[70%] p-3 rounded-2xl shadow-sm ${
                        isMe 
                          ? 'bg-[#1877f2] text-white rounded-br-none' 
                          : (theme === 'dark' ? 'bg-[#242526] text-white rounded-bl-none border border-[#3e4042]' : 'bg-white text-slate-800 rounded-bl-none border border-gray-100')
                      }`}>
                        <p className="text-[15px] leading-relaxed">{msg.content}</p>
                        <p className={`text-[10px] mt-1 opacity-70 text-right`}>12:46 PM</p>
                        
                        {isMe && (
                          <button 
                            onClick={() => {
                              if (window.confirm("Delete this message?")) {
                                const { deleteMessage } = useMessageStore.getState();
                                deleteMessage(msg.id);
                              }
                            }}
                            className="absolute -left-8 top-1/2 -translate-y-1/2 p-1.5 text-gray-300 hover:text-red-500 opacity-0 group-hover:opacity-100 transition-all"
                          >
                            <Trash2 size={14} />
                          </button>
                        )}
                      </div>
                    </div>
                  );
                })}
                <div ref={messagesEndRef} />
              </div>

              {/* Chat Input */}
              <footer className={`p-4 border-t transition-colors ${theme === 'dark' ? 'border-[#3e4042]' : 'border-gray-200'}`}>
                {isAiDrafting && (
                  <div className="mb-2 text-[12px] text-[#1877f2] flex items-center gap-2 animate-pulse">
                    <Bot size={14} /> AI Assistant is drafting a reply...
                  </div>
                )}
                <form onSubmit={handleSendMessage} className="flex items-center gap-2">
                  <div className="flex items-center gap-1 text-gray-400">
                    <div className={`p-2 rounded-full cursor-pointer transition-colors ${theme === 'dark' ? 'hover:bg-[#3a3b3c]' : 'hover:bg-gray-100'}`}><PlusCircle size={20} /></div>
                    <div className={`p-2 rounded-full cursor-pointer transition-colors ${theme === 'dark' ? 'hover:bg-[#3a3b3c]' : 'hover:bg-gray-100'}`}><ImageIcon size={20} /></div>
                    <div className={`p-2 rounded-full cursor-pointer transition-colors ${theme === 'dark' ? 'hover:bg-[#3a3b3c]' : 'hover:bg-gray-100'}`}><Paperclip size={20} /></div>
                  </div>
                  <div className="flex-1 relative">
                    <input 
                      type="text" 
                      value={inputText}
                      onChange={(e) => setInputText(e.target.value)}
                      placeholder="Type a message..." 
                      className={`w-full px-4 py-2.5 rounded-full outline-none focus:ring-2 focus:ring-[#1877f2]/20 transition-all text-[15px] ${
                        theme === 'dark' ? 'bg-[#242526] text-white placeholder-gray-500' : 'bg-[#f0f2f5]'
                      }`}
                    />
                    <div className="absolute right-3 top-2 flex items-center gap-1">
                       <div 
                        onClick={handleAiDraft}
                        className="p-1 text-[#1877f2] hover:bg-blue-50 rounded-md cursor-pointer transition-colors"
                       >
                         <Bot size={18} />
                       </div>
                       <div className="p-1 text-gray-400 hover:bg-gray-100 rounded-md cursor-pointer transition-colors"><Smile size={18} /></div>
                    </div>
                  </div>
                  <button type="submit" className="p-3 bg-[#1877f2] text-white rounded-full hover:bg-[#166fe5] shadow-md transition-all active:scale-95">
                    <Send size={20} />
                  </button>
                </form>
              </footer>
            </>
          ) : (
            <div className="flex-1 flex flex-col items-center justify-center p-12 text-center">
              <div className="relative mb-12">
                <div className={`w-32 h-32 rounded-full flex items-center justify-center animate-pulse ${
                  theme === 'dark' ? 'bg-[#1877f2]/10' : 'bg-[#1877f2]/5'
                }`}>
                  <MessageSquare size={56} className="text-[#1877f2] opacity-20" />
                </div>
                <div className={`absolute -bottom-2 -right-2 w-12 h-12 rounded-full shadow-xl flex items-center justify-center ${
                  theme === 'dark' ? 'bg-[#242526]' : 'bg-white'
                }`}>
                  <span className="text-2xl">👋</span>
                </div>
              </div>
              <h2 className={`text-[32px] font-black mb-4 tracking-tight ${theme === 'dark' ? 'text-white' : 'text-slate-900'}`}>Your Inbox is Ready</h2>
              <p className="text-slate-400 max-w-[440px] mb-12 text-[17px] leading-relaxed">
                Select a conversation from the left or start a new one with your professional contacts.
              </p>
              <button 
                onClick={() => setIsNewChatModalOpen(true)}
                className="bg-[#0f172a] hover:bg-black text-white px-12 py-5 rounded-[24px] font-bold text-[16px] transition-all shadow-2xl shadow-slate-900/20 active:scale-95"
              >
                Start New Conversation
              </button>
            </div>
          )}
        </main>

        {/* 4. INFO PANEL (RIGHT) */}
        {activeConversation && (
          <aside className={`w-[320px] border-l hidden lg:flex flex-col p-6 overflow-y-auto transition-colors ${
            theme === 'dark' ? 'bg-[#242526] border-[#3e4042]' : 'bg-white border-gray-200'
          }`}>
            <div className="flex flex-col items-center text-center mb-8">
              {(() => {
                const avatarUrl = activeParticipantProfile?.avatarUrl || 
                                 activeParticipantProfile?.avatar || 
                                 activeParticipantProfile?.profileImage || 
                                 activeParticipantProfile?.userImage || 
                                 activeConversation.participantAvatar || 
                                 activeConversation.avatarUrl;
                const resolvedAvatar = resolveImageUrl(avatarUrl);
                const initial = (activeParticipantProfile?.fullName || activeConversation.participantName || "U").charAt(0).toUpperCase();

                if (activeConversation.id === -1) {
                  return <img src={resolvedAvatar || BLANK_AVATAR} className="w-24 h-24 rounded-full object-cover mb-4 shadow-lg border-4 border-white" alt="" />;
                }

                return (
                  <Link to={`/profile/${activeConversation.participantId || activeConversation.id}`}>
                    {resolvedAvatar ? (
                      <img src={resolvedAvatar} className={`w-24 h-24 rounded-full object-cover mb-4 shadow-lg border-4 hover:opacity-80 transition-opacity ${
                        theme === 'dark' ? 'border-[#3a3b3c]' : 'border-white'
                      }`} alt="" />
                    ) : (
                      <div className={`w-24 h-24 rounded-full flex items-center justify-center font-bold text-3xl mb-4 shadow-lg border-4 ${
                        theme === 'dark' ? 'bg-[#1877f2]/10 text-[#1877f2] border-[#3a3b3c]' : 'bg-blue-100 text-blue-600 border-white'
                      }`}>
                        {initial}
                      </div>
                    )}
                  </Link>
                );
              })()}

              
              {activeConversation.id === -1 ? (
                <h3 className={`text-lg font-bold leading-tight ${theme === 'dark' ? 'text-white' : 'text-slate-900'}`}>
                  {activeConversation.participantName || activeConversation.fullName || activeConversation.name || "User"}
                </h3>
              ) : (
                <Link 
                  to={`/profile/${activeConversation.participantId || activeConversation.id}`}
                  className={`text-lg font-bold leading-tight hover:text-[#1877f2] transition-colors ${
                    theme === 'dark' ? 'text-white' : 'text-slate-900'
                  }`}
                >
                  {activeParticipantProfile?.fullName || activeConversation.participantName || activeConversation.fullName || activeConversation.name || "User"}
                </Link>
              )}

              <p className="text-[13px] text-gray-500 mb-4 mt-1">{activeParticipantProfile?.headline || "Product Designer"}</p>
              
              {activeConversation.id !== -1 && (
                <Link 
                  to={`/profile/${activeConversation.participantId || activeConversation.id}`}
                  className={`font-semibold px-6 py-2 rounded-lg transition-colors text-[14px] ${
                    theme === 'dark' ? 'bg-[#3a3b3c] text-white hover:bg-[#4e4f50]' : 'bg-[#f0f2f5] hover:bg-[#e4e6eb] text-slate-700'
                  }`}
                >
                  {t('viewProfile')}
                </Link>
              )}
            </div>


            <div className="space-y-6">
              <div>
                <h4 className="text-[14px] font-bold text-gray-400 uppercase tracking-wider mb-4">Shared Media</h4>
                <div className="grid grid-cols-3 gap-2">
                  <div className={`aspect-square rounded-lg overflow-hidden border ${theme === 'dark' ? 'bg-[#3a3b3c] border-[#4e4f50]' : 'bg-gray-100 border-gray-100'}`}><img src="https://picsum.photos/200/200?random=1" className="w-full h-full object-cover" /></div>
                  <div className={`aspect-square rounded-lg overflow-hidden border ${theme === 'dark' ? 'bg-[#3a3b3c] border-[#4e4f50]' : 'bg-gray-100 border-gray-100'}`}><img src="https://picsum.photos/200/200?random=2" className="w-full h-full object-cover" /></div>
                  <div className={`aspect-square rounded-lg overflow-hidden border ${theme === 'dark' ? 'bg-[#3a3b3c] border-[#4e4f50]' : 'bg-gray-100 border-gray-100'}`}><img src="https://picsum.photos/200/200?random=3" className="w-full h-full object-cover" /></div>
                </div>
              </div>

              <div className="space-y-1">
                <h4 className="text-[14px] font-bold text-gray-400 uppercase tracking-wider mb-4">Options</h4>
                <div className={`flex items-center gap-3 p-2 rounded-lg cursor-pointer transition-colors text-[15px] font-medium ${
                  theme === 'dark' ? 'text-gray-300 hover:bg-[#3a3b3c]' : 'text-slate-700 hover:bg-gray-50'
                }`}>
                  <Bell size={20} className="text-gray-400" /> Mute Conversation
                </div>
                <div className={`flex items-center gap-3 p-2 rounded-lg cursor-pointer transition-colors text-[15px] font-medium ${
                  theme === 'dark' ? 'text-gray-300 hover:bg-[#3a3b3c]' : 'text-slate-700 hover:bg-gray-50'
                }`}>
                  <Search size={20} className="text-gray-400" /> Search in Conversation
                </div>
                <div className={`flex items-center gap-3 p-2 rounded-lg cursor-pointer transition-colors text-[15px] font-medium text-red-500 ${
                  theme === 'dark' ? 'hover:bg-[#3a3b3c]' : 'hover:bg-gray-50'
                }`}>
                  <Bot size={20} className="text-red-400" /> Block AI
                </div>
              </div>
            </div>
          </aside>
        )}
      </div>
      <NewChatModal 
        isOpen={isNewChatModalOpen} 
        onClose={() => setIsNewChatModalOpen(false)} 
      />
    </div>
  );
}
