import { Link, useLocation } from "react-router-dom";
import { 
  Newspaper, Users, Clock, Bookmark, Settings, MessageSquare, 
  Briefcase, Bell, LayoutGrid
} from "lucide-react";
import { useProfile } from "../../store/useProfile";
import { useLanguageStore } from "../../store/useLanguageStore";
import { BLANK_AVATAR } from "../../lib/constants";
import { resolveImageUrl } from "../../lib/imageUtils";
import { useThemeStore } from "../../store/useThemeStore";

interface SidebarProps {
  activeTab?: string;
}

export default function Sidebar({ activeTab }: SidebarProps) {
  const location = useLocation();
  const myProfile = useProfile((state) => state.myProfile) || {};
  const userId = myProfile.userId || localStorage.getItem("userId") || '';
  const { t } = useLanguageStore();
  const theme = useThemeStore((state) => state.theme);

  const menuItems = [
    { id: 'feed', label: t('newsFeed'), icon: <Newspaper size={24} />, path: '/', color: 'text-[#1877f2]' },
    { id: 'friends', label: t('friends'), icon: <Users size={24} />, path: '/friends', color: 'text-[#3b5998]' },
    { id: 'memories', label: t('memories'), icon: <Clock size={24} />, path: '/memories', color: 'text-[#1877f2]' },
    { id: 'messages', label: t('messages'), icon: <MessageSquare size={24} />, path: '/messages', color: 'text-[#10b981]' },
    { id: 'jobs', label: t('jobs'), icon: <Briefcase size={24} />, path: '/jobs', color: 'text-[#f59e0b]' },
    { id: 'settings', label: t('settings'), icon: <Settings size={24} />, path: '/settings', color: 'text-[#8c939d]' },
  ];

  return (
    <aside className="hidden xl:block w-[300px] flex-shrink-0 px-2 sticky top-[76px] h-[calc(100vh-76px)] overflow-y-auto custom-scrollbar">
      <Link 
        to={`/profile/${userId}`} 
        className={`flex items-center gap-3 p-2 rounded-xl transition-colors mb-2 group ${
          theme === 'dark' ? 'hover:bg-[#3a3b3c]' : 'hover:bg-[#e4e6eb]'
        }`}
      >
        <div className="relative">
          <img 
            src={resolveImageUrl(myProfile.avatarUrl || myProfile.avatar || myProfile.profileImage) || BLANK_AVATAR} 
            className="w-10 h-10 rounded-full object-cover shadow-sm border border-gray-100" 
            alt=""
          />
          <div className="absolute bottom-0 right-0 w-3 h-3 bg-green-500 border-2 border-white rounded-full"></div>
        </div>
        <div>
          <p className={`font-semibold text-[15px] transition-colors ${theme === 'dark' ? 'text-[#e4e6eb] group-hover:text-[#1877f2]' : 'group-hover:text-[#1877f2]'}`}>
            {myProfile.fullName || "User Name"}
          </p>
          <p className={`text-[13px] ${theme === 'dark' ? 'text-[#b0b3b8]' : 'text-[#65676b]'}`}>{t('viewProfile')}</p>
        </div>
      </Link>

      <div className="space-y-1">
        {menuItems.map((item) => {
          const isActive = activeTab === item.id || location.pathname === item.path;
          return (
            <Link 
              key={item.id}
              to={item.path}
              className={`flex items-center gap-3 p-3 rounded-xl font-medium transition-all cursor-pointer ${
                isActive 
                  ? (theme === 'dark' ? 'bg-[#1877f2]/10 text-[#1877f2] font-semibold' : 'bg-[#e7f3ff] text-[#1877f2] font-semibold')
                  : (theme === 'dark' ? 'hover:bg-[#3a3b3c] text-[#e4e6eb]' : 'hover:bg-[#e4e6eb] text-[#050505]')
              }`}
            >
              <div className={isActive ? 'text-[#1877f2]' : item.color}>
                {item.icon}
              </div>
              <span>{item.label}</span>
            </Link>
          );
        })}
      </div>

      <div className={`mt-4 pt-4 border-t px-3 ${theme === 'dark' ? 'border-[#3e4042]' : 'border-gray-200'}`}>
        <p className={`text-[12px] ${theme === 'dark' ? 'text-[#b0b3b8]' : 'text-[#65676b]'}`}>
          Privacy · Terms · Advertising · Ad Choices · Cookies · More · ConnectPlus © 2026
        </p>
      </div>
    </aside>
  );
}
