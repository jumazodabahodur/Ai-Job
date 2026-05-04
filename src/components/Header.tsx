import { useState, useEffect } from "react";
import { Link, useLocation, useNavigate } from "react-router-dom";

import { Search, Home, Users, Calendar, Bell, MessageSquare, Plus, Bookmark, LogOut } from "lucide-react";

import { useProfile, fetchProfile, fetchMyProfile } from "../store/useProfile";
import { usePostStore } from "../store/usePostStore";
import { useSearchStore, searchUsers, closeSearch, preloadUsers } from "../store/useSearchStore";
import { logoutUser } from "../store/useAuthStore";
import { useLanguageStore } from "../store/useLanguageStore";
import { useMessageStore } from "../store/useMessageStore";
import { useThemeStore } from "../store/useThemeStore";
import LogoutModal from "./layout/LogoutModal";

import { BLANK_AVATAR } from "../lib/constants";
import { resolveImageUrl } from "../lib/imageUtils";



export default function Header() {
  const location = useLocation();
  const navigate = useNavigate();
  const myProfile = useProfile((state) => state.myProfile) || {};
  const { searchResults, isModalOpen, isLoading } = useSearchStore();
  const [isLogoutModalOpen, setIsLogoutModalOpen] = useState(false);
  const { language, setLanguage, t } = useLanguageStore();
  const userId = localStorage.getItem("userId");
  const { unreadCount } = useMessageStore();
  const theme = useThemeStore((state) => state.theme);

  useEffect(() => {
    if (userId && !myProfile.userId) {
      fetchMyProfile(userId);
    }
    // Предзагружаем список юзеров в фоне для быстрого поиска
    preloadUsers();
  }, [userId, myProfile.userId]);


  const handleUserClick = (userId: number) => {
    closeSearch();
    navigate(`/profile/${userId}`);
  };

  return (
    <nav className={`fixed top-0 left-0 right-0 h-[56px] border-b px-4 flex items-center justify-between z-[100] shadow-sm transition-colors duration-300 ${
      theme === 'dark' ? 'bg-[#242526] border-[#3e4042]' : 'bg-white border-gray-200'
    }`}>
      <div className="flex items-center gap-2">
        <Link to="/" className="text-[#1877f2] text-2xl font-black tracking-tighter">ConnectPlus</Link>
        
        {/* GLOBAL SEARCH */}
        <div className="relative ml-2">
          <div className="relative hidden md:block">
            <Search className="absolute left-3 top-2.5 text-gray-400" size={18} />
            <input 
              type="text" 
              placeholder={t('search')} 
              onChange={(e) => searchUsers(e.target.value)}

              onFocus={() => useSearchStore.setState({ isModalOpen: true })}
              className={`${
                theme === 'dark' ? 'bg-[#3a3b3c] text-white' : 'bg-[#f0f2f5]'
              } pl-10 pr-4 py-2 rounded-full outline-none w-[240px] focus:ring-2 focus:ring-[#1877f2]/20 transition-all text-[15px]`}
            />
          </div>

          {/* MINI MODAL (SEARCH RESULTS) */}
          {isModalOpen && (
            <>
              <div className="fixed inset-0 z-40" onClick={closeSearch}></div>
              <div className={`absolute top-[calc(100%+8px)] left-0 w-[320px] border rounded-xl shadow-2xl z-50 overflow-hidden animate-in fade-in slide-in-from-top-2 duration-200 ${
                theme === 'dark' ? 'bg-[#242526] border-[#3e4042]' : 'bg-white border-gray-200'
              }`}>
                <div className={`p-3 border-b flex justify-between items-center ${
                  theme === 'dark' ? 'border-[#3e4042] bg-[#1c1e21]' : 'border-gray-100 bg-gray-50'
                }`}>
                  <span className="text-[13px] font-bold text-gray-500 uppercase tracking-wider">Recent Searches</span>
                  {isLoading && <div className="w-4 h-4 border-2 border-[#1877f2] border-t-transparent rounded-full animate-spin"></div>}
                </div>
                
                <div className="max-h-[400px] overflow-y-auto p-1">
                  {searchResults.length === 0 ? (
                    <div className="p-8 text-center">
                      <Search size={32} className="text-gray-200 mx-auto mb-2" />
                      <p className="text-gray-400 text-[14px]">Try searching for people or jobs</p>
                    </div>
                  ) : (
                    searchResults.map((user) => (
                      <div 
                        key={user.id}
                        onClick={() => handleUserClick(user.id)}
                        className={`flex items-center gap-3 p-2 rounded-lg cursor-pointer transition-colors group ${
                          theme === 'dark' ? 'hover:bg-[#3a3b3c]' : 'hover:bg-gray-100'
                        }`}
                      >
                        <div className="w-10 h-10 rounded-full bg-gray-200 overflow-hidden border border-gray-100 shadow-sm">
                           <img src={resolveImageUrl(user.avatarUrl || user.avatar || user.profileImage || user.userImage || user.image) || BLANK_AVATAR} className="w-full h-full object-cover" alt="" />
                        </div>
                        <div className="flex-1">
                           <p className="font-bold text-[15px] group-hover:text-[#1877f2] transition-colors">{user.fullName}</p>
                           <p className="text-[12px] text-gray-500 truncate">{user.headline || "ConnectPlus Member"}</p>
                        </div>
                        <div className="w-8 h-8 rounded-full flex items-center justify-center text-gray-300 group-hover:bg-[#e7f3ff] group-hover:text-[#1877f2] transition-all">
                           <Users size={16} />
                        </div>
                      </div>
                    ))
                  )}
                </div>

                <div className={`p-3 text-center border-t transition-colors ${
                  theme === 'dark' ? 'border-[#3e4042] hover:bg-[#3a3b3c]' : 'border-gray-100 hover:bg-gray-50'
                }`}>
                  <span className="text-[#1877f2] font-semibold text-[14px]">See all results for your search</span>
                </div>
              </div>
            </>
          )}
        </div>
      </div>

      {/* NAVIGATION LINKS - Desktop Only */}
      <div className={`hidden lg:flex items-center gap-12 ${theme === 'dark' ? 'text-[#b0b3b8]' : 'text-[#65676b]'}`}>
        <Link to="/" className={`flex items-center gap-2 cursor-pointer h-[56px] px-2 transition-all ${location.pathname === '/' ? 'text-[#1877f2] border-b-[3px] border-[#1877f2]' : theme === 'dark' ? 'hover:bg-[#3a3b3c] rounded-lg py-2' : 'hover:bg-gray-100 rounded-lg py-2'}`}>
          <Home size={26} /> <span className="font-bold">{t('home')}</span>
        </Link>
        <div className={`flex items-center gap-2 cursor-pointer p-2 px-3 rounded-lg transition-colors ${theme === 'dark' ? 'hover:bg-[#3a3b3c]' : 'hover:bg-gray-100'}`}>
          <Calendar size={24} /> <span className="font-bold">{t('events')}</span>
        </div>
      </div>


      {/* UTILITY BUTTONS */}
      <div className="flex items-center gap-1.5 md:gap-2 text-[#050505]">
        {/* Language Switcher - Simplified on Mobile */}
        <div className={`hidden sm:flex items-center rounded-full p-1 mr-1 shadow-inner border transition-colors ${
          theme === 'dark' ? 'bg-[#1c1e21] border-[#3e4042]' : 'bg-[#f0f2f5] border-gray-200'
        }`}>
          {(['en', 'ru', 'tj'] as const).map((lang) => (
            <button
              key={lang}
              onClick={() => setLanguage(lang)}
              className={`px-2.5 py-1 rounded-full text-[12px] font-bold transition-all uppercase ${
                language === lang 
                  ? (theme === 'dark' ? 'bg-[#3a3b3c] text-[#1877f2] shadow-sm' : 'bg-white text-[#1877f2] shadow-sm scale-105') 
                  : 'text-gray-500 hover:text-gray-700'
              }`}
            >
              {lang}
            </button>
          ))}
        </div>

        <div 
          onClick={() => usePostStore.setState({ isCreateModalOpen: true })}
          className={`hidden md:flex p-2.5 rounded-full cursor-pointer transition-colors items-center justify-center shadow-sm ${
            theme === 'dark' ? 'bg-[#3a3b3c] hover:bg-[#4e4f50] text-white' : 'bg-[#e4e6eb] hover:bg-[#d8dadf]'
          }`}
        >
          <Plus size={20} />
        </div>
        
        <div className={`p-2.5 rounded-full cursor-pointer transition-colors shadow-sm relative ${
          theme === 'dark' ? 'bg-[#3a3b3c] hover:bg-[#4e4f50] text-white' : 'bg-[#e4e6eb] hover:bg-[#d8dadf]'
        }`}>
          <Bell size={20} />
          <div className="absolute top-1 right-1 w-2 h-2 bg-red-500 rounded-full border-2 border-white"></div>
        </div>
        
        <Link to="/messages" className={`hidden md:flex p-2.5 rounded-full cursor-pointer transition-colors shadow-sm relative ${
          theme === 'dark' ? 'bg-[#3a3b3c] hover:bg-[#4e4f50] text-white' : 'bg-[#e4e6eb] hover:bg-[#d8dadf]'
        }`}>
          <MessageSquare size={20} />
          {unreadCount > 0 && (
            <div className="absolute -top-1 -right-1 bg-red-500 text-white text-[10px] font-bold px-1.5 py-0.5 rounded-full border-2 border-white min-w-[18px] flex items-center justify-center shadow-sm">
              {unreadCount}
            </div>
          )}
        </Link>
        
        <div 
          onClick={() => setIsLogoutModalOpen(true)}
          className={`p-2.5 rounded-full cursor-pointer transition-colors shadow-sm flex items-center justify-center ${
            theme === 'dark' ? 'bg-red-900/20 text-red-400 hover:bg-red-900/30' : 'bg-red-50 text-red-600 hover:bg-red-100'
          }`}
          title="Logout"
        >
          <LogOut size={20} />
        </div>


        <Link to={`/profile/${myProfile.userId || localStorage.getItem("userId")}`} className={`w-9 h-9 md:w-10 md:h-10 rounded-full border-2 overflow-hidden ml-1 md:ml-2 cursor-pointer shadow-sm active:scale-95 transition-transform ${
          theme === 'dark' ? 'border-[#3a3b3c]' : 'border-white'
        }`}>
           <img src={resolveImageUrl(myProfile.avatarUrl || myProfile.avatar || myProfile.profileImage || myProfile.image || myProfile.photo || myProfile.userImage) || BLANK_AVATAR} alt="Avatar" className="w-full h-full object-cover" />
        </Link>
      </div>

      <LogoutModal 
        isOpen={isLogoutModalOpen} 
        onClose={() => setIsLogoutModalOpen(false)} 
        onConfirm={() => logoutUser(navigate)} 
        t={t}
      />
    </nav>


  );
}
