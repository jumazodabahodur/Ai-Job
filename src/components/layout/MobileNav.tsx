import React from 'react';
import { Link, useLocation } from 'react-router-dom';
import { Home, Users, PlusSquare, MessageSquare, User } from 'lucide-react';
import { useProfile } from '../../store/useProfile';
import { usePostStore } from '../../store/usePostStore';
import { useMessageStore } from '../../store/useMessageStore';

export default function MobileNav() {
  const location = useLocation();
  const myProfile = useProfile((state: any) => state.myProfile) || {};
  const { unreadCount } = useMessageStore();
  const userId = myProfile.userId || localStorage.getItem("userId");

  const navItems = [
    { id: 'home', icon: <Home size={26} />, path: '/' },
    { id: 'friends', icon: <Users size={26} />, path: '/friends' },
    { id: 'create', icon: <PlusSquare size={28} />, path: '#', action: () => usePostStore.setState({ isCreateModalOpen: true }) },
    { id: 'messages', icon: <MessageSquare size={26} />, path: '/messages', badge: unreadCount },
    { id: 'profile', icon: <User size={26} />, path: `/profile/${userId}` },
  ];

  return (
    <div className="lg:hidden fixed bottom-0 left-0 right-0 bg-white border-t border-gray-200 px-6 py-2 flex justify-between items-center z-[150] pb-safe shadow-[0_-2px_10px_rgba(0,0,0,0.05)]">
      {navItems.map((item) => {
        const isActive = location.pathname === item.path;
        
        if (item.action) {
          return (
            <button 
              key={item.id}
              onClick={item.action}
              className="p-2 text-gray-500 active:scale-90 transition-transform"
            >
              {item.icon}
            </button>
          );
        }

        return (
          <Link 
            key={item.id}
            to={item.path}
            className={`p-2 transition-all relative ${isActive ? 'text-[#1877f2]' : 'text-gray-500'}`}
          >
            {item.icon}
            {item.badge && item.badge > 0 && (
              <div className="absolute top-1 right-1 bg-red-500 text-white text-[10px] font-bold px-1 rounded-full border border-white min-w-[16px] flex items-center justify-center">
                {item.badge}
              </div>
            )}
            {isActive && <div className="absolute -bottom-1 left-1/2 -translate-x-1/2 w-1 h-1 bg-[#1877f2] rounded-full"></div>}
          </Link>
        );
      })}
    </div>
  );
}
