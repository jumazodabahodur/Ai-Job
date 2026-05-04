import React from 'react';
import { Plus } from 'lucide-react';
import { useProfile } from '../store/useProfile';
import { BLANK_AVATAR } from '../lib/constants';
import { resolveImageUrl } from '../lib/imageUtils';

export default function Stories() {
  const myProfile = useProfile((state: any) => state.myProfile) || {};
  
  // Demo stories data
  const demoStories = [
    { id: 1, name: 'Alice Smith', avatar: 'https://i.pravatar.cc/150?u=1', active: true },
    { id: 2, name: 'Bob Johnson', avatar: 'https://i.pravatar.cc/150?u=2', active: true },
    { id: 3, name: 'Emma Wilson', avatar: 'https://i.pravatar.cc/150?u=3', active: true },
    { id: 4, name: 'Tech News', avatar: 'https://i.pravatar.cc/150?u=4', active: false },
    { id: 5, name: 'David Lee', avatar: 'https://i.pravatar.cc/150?u=5', active: true },
    { id: 6, name: 'Sarah Parker', avatar: 'https://i.pravatar.cc/150?u=6', active: false },
    { id: 7, name: 'Chris Evans', avatar: 'https://i.pravatar.cc/150?u=7', active: true },
    { id: 8, name: 'Julia Roberts', avatar: 'https://i.pravatar.cc/150?u=8', active: true },
  ];

  return (
    <div className="mb-6 overflow-hidden">
      <div className="flex gap-2 overflow-x-auto no-scrollbar pb-2 scroll-smooth">
        {/* Your Story Card */}
        <div className="relative w-[110px] h-[190px] md:w-[135px] md:h-[235px] shrink-0 cursor-pointer group rounded-xl overflow-hidden shadow-sm border border-slate-200 bg-white">
          <div className="h-3/4 overflow-hidden">
            <img 
              src={resolveImageUrl(myProfile.avatarUrl || myProfile.avatar || myProfile.profileImage) || BLANK_AVATAR} 
              className="w-full h-full object-cover group-hover:scale-110 transition-transform duration-500"
              alt="My Story"
            />
          </div>
          <div className="absolute top-[65%] left-1/2 -translate-x-1/2 w-10 h-10 bg-[#1877f2] border-4 border-white rounded-full flex items-center justify-center text-white shadow-lg z-10">
            <Plus size={24} strokeWidth={3} />
          </div>
          <div className="h-1/4 flex items-end justify-center pb-2">
            <span className="text-[13px] font-bold text-slate-800">Create Story</span>
          </div>
        </div>

        {/* Other Stories Cards */}
        {demoStories.map((story) => (
          <div key={story.id} className="relative w-[110px] h-[190px] md:w-[135px] md:h-[235px] shrink-0 cursor-pointer group rounded-xl overflow-hidden shadow-md">
            {/* Background Image (Demo uses avatar for now) */}
            <img 
              src={story.avatar} 
              className="absolute inset-0 w-full h-full object-cover group-hover:scale-110 transition-transform duration-500 brightness-90"
              alt={story.name}
            />
            {/* User Avatar on top left */}
            <div className={`absolute top-3 left-3 w-10 h-10 p-[3px] rounded-full z-20 ${
              story.active ? 'bg-[#1877f2] border-2 border-[#1877f2]' : 'bg-slate-300'
            }`}>
              <img 
                src={story.avatar} 
                className="w-full h-full rounded-full object-cover border-2 border-white"
                alt={story.name}
              />
            </div>
            {/* Gradient Overlay for name readability */}
            <div className="absolute inset-0 bg-gradient-to-t from-black/60 via-transparent to-transparent"></div>
            {/* User Name */}
            <div className="absolute bottom-3 left-3 right-3 z-20">
              <p className="text-white text-[13px] font-bold truncate drop-shadow-md">
                {story.name}
              </p>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
