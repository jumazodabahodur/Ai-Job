import { useState, useEffect } from "react";
import { X, Search, ChevronRight, Loader2 } from "lucide-react";
import { useSearchStore, searchUsers, closeSearch } from "../../store/useSearchStore";
import { useMessageStore, fetchParticipantProfile } from "../../store/useMessageStore";
import { useLanguageStore } from "../../store/useLanguageStore";
import { resolveImageUrl } from "../../lib/imageUtils";
import { BLANK_AVATAR } from "../../lib/constants";
import { useThemeStore } from "../../store/useThemeStore";

export default function NewChatModal({ isOpen, onClose }: { isOpen: boolean, onClose: () => void }) {
  const [query, setQuery] = useState("");
  const { searchResults, isLoading } = useSearchStore();
  const { conversations, setActiveConversation } = useMessageStore();
  const { t } = useLanguageStore();
  const theme = useThemeStore((state) => state.theme);

  // Сбрасываем поиск при закрытии
  useEffect(() => {
    if (!isOpen) {
      setQuery("");
      closeSearch();
    }
  }, [isOpen]);

  // Debounced поиск через API
  useEffect(() => {
    const timer = setTimeout(() => {
      if (query.length > 1) {
        searchUsers(query);
      }
    }, 250);
    return () => clearTimeout(timer);
  }, [query]);



  const handleStartChat = (user: any) => {
    const existing = conversations.find(c => Number(c.participantId || c.userId) === Number(user.id));
    
    if (existing) {
      setActiveConversation(existing);
    } else {
      const tempConv: any = {
        id: Date.now() * -1,
        participantId: user.id,
        participantName: user.fullName,
        participantAvatar: user.avatarUrl,
        lastMessage: "Start a new conversation",
        updatedAt: new Date().toISOString()
      };
      
      useMessageStore.getState().userProfiles[user.id] = {
        fullName: user.fullName,
        avatarUrl: user.avatarUrl,
        headline: user.headline
      };

      setActiveConversation(tempConv);
    }
    
    onClose();
    closeSearch();
    setQuery("");
  };


  const displayUsers = searchResults;
  const userProfiles = useMessageStore((state) => state.userProfiles);

  // Correct way to trigger background fetches for the current list of users
  useEffect(() => {
    if (isOpen && displayUsers.length > 0) {
      displayUsers.forEach(user => {
        if (!userProfiles[user.id]) {
          fetchParticipantProfile(user.id);
        }
      });
    }
  }, [isOpen, displayUsers, userProfiles]);

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 bg-slate-900/40 z-[110] flex items-center justify-center p-4 backdrop-blur-[2px]">
      <div className={`w-full max-w-[480px] rounded-[32px] shadow-2xl flex flex-col overflow-hidden animate-in fade-in zoom-in duration-200 transition-colors ${
        theme === 'dark' ? 'bg-[#242526]' : 'bg-white'
      }`}>
        {/* Header */}
        <div className="flex items-center justify-between p-6 pb-2">
          <h2 className={`text-[20px] font-bold ${theme === 'dark' ? 'text-white' : 'text-slate-900'}`}>New Message</h2>
          <button 
            onClick={() => { onClose(); setQuery(""); closeSearch(); }}
            className={`p-1 rounded-full transition-colors ${theme === 'dark' ? 'hover:bg-[#3a3b3c]' : 'hover:bg-slate-100'}`}
          >
            <X size={20} className="text-slate-400" />
          </button>
        </div>

        {/* Search Input */}
        <div className="p-6 pt-4">
          <div className="relative group">
            <Search className="absolute left-4 top-3.5 text-slate-400 group-focus-within:text-[#6366f1] transition-colors" size={20} />
            <input 
              autoFocus
              type="text" 
              placeholder="Search by name or email..." 
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              className={`w-full border-2 focus:border-[#6366f1] pl-12 pr-4 py-3 rounded-2xl outline-none transition-all text-[15px] placeholder:text-slate-400 ${
                theme === 'dark' ? 'bg-[#3a3b3c] border-[#4e4f50] text-white' : 'bg-white border-slate-100'
              }`}
            />
            {isLoading && <Loader2 className="absolute right-4 top-3.5 text-[#6366f1] animate-spin" size={20} />}
          </div>
        </div>

        {/* Results */}
        <div className="flex-1 overflow-y-auto max-h-[440px] px-4 pb-6">
        <div className="space-y-1">
            {/* Пустое состояние — подсказка */}
            {query.length === 0 && !isLoading && (
              <div className="py-10 text-center text-slate-400">
                <Search size={32} className="mx-auto mb-3 opacity-20" />
                <p className="text-[14px] font-medium">Type a name to search users</p>
              </div>
            )}

            {/* Спиннер при загрузке */}
            {isLoading && (
              <div className="py-8 flex justify-center">
                <Loader2 size={24} className="animate-spin text-[#1877f2]" />
              </div>
            )}

            {/* Результаты */}
            {!isLoading && displayUsers.map((user) => {
              const cachedProfile = userProfiles[Number(user.id)] || userProfiles[String(user.id)];

              return (
                <div 
                  key={user.id}
                  onClick={() => handleStartChat(user)}
                  className={`flex items-center gap-4 p-3 rounded-2xl cursor-pointer transition-all group ${
                    theme === 'dark' ? 'hover:bg-[#3a3b3c]' : 'hover:bg-[#eff3ff]'
                  }`}
                >
                  {(() => {
                    const avatar = resolveImageUrl(
                      cachedProfile?.avatarUrl || 
                      cachedProfile?.avatar || 
                      cachedProfile?.profileImage ||
                      cachedProfile?.image ||
                      cachedProfile?.userImage ||
                      user.avatarUrl || 
                      user.avatar ||
                      user.profileImage ||
                      user.image ||
                      user.userImage
                    );
                    return (
                      <img 
                        src={avatar || BLANK_AVATAR} 
                        className={`w-12 h-12 rounded-full object-cover shadow-sm border ${
                          theme === 'dark' ? 'border-[#4e4f50]' : 'border-slate-100'
                        }`} 
                        alt="" 
                      />
                    );
                  })()}
                  <div className="flex-1 min-w-0">
                    <p className={`font-bold text-[15px] ${theme === 'dark' ? 'text-white' : 'text-slate-900'}`}>{cachedProfile?.fullName || user.fullName}</p>
                    <p className="text-[13px] text-slate-400 truncate">
                      {cachedProfile?.headline || user.headline || user.email || "ConnectPlus Member"}
                    </p>
                  </div>
                  <ChevronRight size={18} className="text-slate-300 group-hover:text-[#6366f1] transition-colors" />
                </div>
              );
            })}

            {/* Не найдено */}
            {!isLoading && query.length > 1 && searchResults.length === 0 && (
              <div className="py-12 text-center text-slate-400">
                <p>No results found for "{query}"</p>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
