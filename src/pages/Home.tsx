import { useEffect, useState } from "react";
import { Swiper, SwiperSlide } from "swiper/react";
import { Mousewheel, Virtual } from "swiper/modules";

// Swiper styles
import "swiper/css";
import "swiper/css/virtual";
import { Link, useLocation } from "react-router-dom";
import { 
  Search, Home as HomeIcon, Users, Calendar, Bell, MessageSquare, 
  Image as ImageIcon, Smile, 
  Newspaper, Clock, Settings, Plus, Bookmark
} from "lucide-react";

// Теперь путь верный: выходим из pages и заходим в store
import { usePostStore, fetchFeed } from "../store/usePostStore";
import { useProfile, fetchMyProfile } from "../store/useProfile";
import { fetchConversations } from "../store/useMessageStore";
import { useFollowStore, fetchConnections } from "../store/useFollowStore";
import { useLanguageStore } from "../store/useLanguageStore";
import PostItem from "../components/PostItem";
import Header from "../components/Header";
import Stories from "../components/Stories";
import Sidebar from "../components/layout/Sidebar";
import { BLANK_AVATAR } from "../lib/constants";
import { resolveImageUrl } from "../lib/imageUtils";
import { useThemeStore } from "../store/useThemeStore";

export default function Home() {
const location = useLocation();
const posts = usePostStore((state: any) => state.posts);
const [visibleCount, setVisibleCount] = useState(3);
const isLoading = usePostStore((state: any) => state.isLoading);
const myProfile = useProfile((state: any) => state.myProfile) || {};
const connections = useFollowStore((state) => state.connections);
const userId = myProfile.userId || localStorage.getItem("userId") || '';
const { t } = useLanguageStore();
const theme = useThemeStore((state) => state.theme);

  useEffect(() => {
    fetchFeed();
    if (userId) fetchMyProfile(userId);
    fetchConversations(); // Background Hydration for Messages
    fetchConnections(); // Real Contacts
  }, [userId]);

  return (
    <div className={`min-h-screen font-sans transition-colors duration-300 ${
      theme === 'dark' ? 'bg-[#18191a] text-[#e4e6eb]' : 'bg-[#f0f2f5] text-[#050505]'
    }`}>
      
      <Header />

      {/* CONTENT */}
      <div className="pt-[76px] flex justify-center max-w-[1600px] mx-auto">
        
        {/* LEFT COLUMN - Desktop Only */}
        <div className="hidden lg:block">
          <Sidebar activeTab="feed" />
        </div>

        {/* FEED (CENTER) */}
        <main className="w-full max-w-[680px] px-0 sm:px-4">
          <Stories />
          <div className={`${theme === 'dark' ? 'bg-[#242526] border-[#3e4042]' : 'bg-white border-[#ced0d4]'} p-4 rounded-none sm:rounded-xl shadow-sm border mb-4`}>
            <div className={`flex gap-2 items-center border-b pb-3 ${theme === 'dark' ? 'border-[#3e4042]' : 'border-[#ced0d4]'}`}>
              <img src={resolveImageUrl(myProfile.avatarUrl) || BLANK_AVATAR} className="w-10 h-10 rounded-full object-cover" />
              <input 
                onClick={() => usePostStore.setState({ isCreateModalOpen: true })}
                readOnly
                placeholder={t('whatsOnYourMind')} 
                className={`flex-1 rounded-full px-4 py-2.5 outline-none transition-colors cursor-pointer ${
                  theme === 'dark' ? 'bg-[#3a3b3c] hover:bg-[#4e4f50] text-white' : 'bg-[#f0f2f5] hover:bg-[#e4e6eb]'
                }`}
              />

            </div>
            <div className="flex justify-around pt-2">
              <button className={`flex items-center gap-2 flex-1 justify-center py-2 rounded-lg font-semibold transition-colors ${theme === 'dark' ? 'hover:bg-[#3a3b3c] text-[#b0b3b8]' : 'hover:bg-[#f2f2f2] text-[#65676b]'}`}>
                <ImageIcon className="text-[#45bd62]" size={24}/> <span>{t('photo')}</span>
              </button>
              <button className={`flex items-center gap-2 flex-1 justify-center py-2 rounded-lg font-semibold transition-colors ${theme === 'dark' ? 'hover:bg-[#3a3b3c] text-[#b0b3b8]' : 'hover:bg-[#f2f2f2] text-[#65676b]'}`}>
                <Smile className="text-[#f7b928]" size={24}/> <span>{t('feeling')}</span>
              </button>
            </div>

          </div>

          {isLoading && <div className="text-center p-4">{t('loadingPosts')}</div>}

          {posts.length === 0 && !isLoading && <div className="text-center p-4 text-gray-500">{t('noPostsYet')}</div>}

          
          {/* POSTS FEED - Normal Scroll */}
          <div className="space-y-4">
            {(Array.isArray(posts) ? posts : []).slice(0, visibleCount).map((post: any) => (
              <PostItem key={post.id} post={post} myProfile={myProfile} />
            ))}
          </div>

          {visibleCount < posts.length && (
            <button 
              onClick={() => setVisibleCount(posts.length)}
              className={`w-full mt-4 font-semibold py-3 rounded-xl border transition-colors shadow-sm mb-10 ${
                theme === 'dark' ? 'bg-[#242526] border-[#3e4042] text-[#1877f2] hover:bg-[#3a3b3c]' : 'bg-white border-[#ced0d4] text-[#1877f2] hover:bg-[#f2f2f2]'
              }`}
            >
              {t('seeMorePosts')}
            </button>
          )}

        </main>

        {/* RIGHT COLUMN */}
        <aside className="hidden lg:block w-[300px] flex-shrink-0 px-2 sticky top-[76px] h-[calc(100vh-76px)] overflow-y-auto custom-scrollbar">
          <h3 className={`font-semibold mb-3 px-2 ${theme === 'dark' ? 'text-[#b0b3b8]' : 'text-[#65676b]'}`}>{t('contacts')}</h3>

          {connections.length === 0 ? (
            <p className="px-2 text-[14px] text-gray-500 italic">No contacts found</p>
          ) : (
            connections.slice(0, 10).map((conn) => {
              const otherUser = Number(conn.requesterId) === Number(userId) ? conn.addressee : conn.requester;
              if (!otherUser) return null;
              
              const avatar = resolveImageUrl(otherUser.avatarUrl || otherUser.avatar || otherUser.profileImage || otherUser.userImage) || BLANK_AVATAR;
              
              return (
                <Link 
                  to={`/profile/${otherUser.id}`}
                  key={conn.id} 
                  className={`flex items-center gap-3 p-2 rounded-xl cursor-pointer transition-colors relative ${
                    theme === 'dark' ? 'hover:bg-[#3a3b3c]' : 'hover:bg-[#e4e6eb]'
                  }`}
                >
                  <div className="relative">
                    <img src={avatar} className="w-9 h-9 rounded-full object-cover" />
                    <div className="absolute bottom-0 right-0 w-2.5 h-2.5 bg-green-500 border-2 border-white rounded-full"></div>
                  </div>
                  <p className="font-medium text-[15px]">{otherUser.fullName || otherUser.name || "User"}</p>
                </Link>
              );
            })
          )}
        </aside>

      </div>
    </div>
  );
}