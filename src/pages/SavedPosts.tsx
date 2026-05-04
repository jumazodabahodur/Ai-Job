import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { 
  Search, Home, Users, Calendar, Bell, MessageSquare, 
  Clock, Settings, Bookmark, Grid, Video, FileText, ShoppingBag,
  MoreHorizontal, Share2, MessageCircle, ThumbsUp
} from "lucide-react";
import { usePostStore, fetchSavedPosts } from "../store/usePostStore";
import { useProfile } from "../store/useProfile";
import { useLanguageStore } from "../store/useLanguageStore";
import PostItem from "../components/PostItem";
import Header from "../components/Header";
import Sidebar from "../components/layout/Sidebar";

import { BLANK_AVATAR } from "../lib/constants";

export default function SavedPosts() {
  const savedPosts = usePostStore((state) => state.savedPosts);
  const isLoading = usePostStore((state) => state.isLoading);
  const myProfile = useProfile((state) => state.profile) || {};
  const { t } = useLanguageStore();
  const [filter, setFilter] = useState("All");


  useEffect(() => {
    fetchSavedPosts();
  }, []);

  const categories = [
    { name: "All", label: t('all'), icon: <Grid size={18} /> },
    { name: "Posts", label: t('posts'), icon: <FileText size={18} /> },
    { name: "Videos", label: t('videos'), icon: <Video size={18} /> },
    { name: "Articles", label: t('articles'), icon: <FileText size={18} /> },
    { name: "Products", label: t('products'), icon: <ShoppingBag size={18} /> },
  ];


  return (
    <div className="min-h-screen bg-[#f0f2f5] font-sans text-[#050505]">
      <Header />

      <div className="pt-[56px] max-w-[1600px] mx-auto flex gap-6 p-4 justify-center">
        
        <Sidebar activeTab="saved" />

        {/* MAIN CONTENT */}
        <main className="flex-1 max-w-[680px]">
          <div className="mb-6">
            <h2 className="text-xl font-bold mb-4">{t('savedItems')}</h2>

            
            {/* CATEGORY FILTERS */}
            <div className="flex bg-white p-1 rounded-xl shadow-sm border border-[#ced0d4] mb-6">
              {categories.map((cat) => (
                <button 
                  key={cat.name}
                  onClick={() => setFilter(cat.name)}
                  className={`flex-1 flex items-center justify-center gap-2 py-2.5 rounded-lg font-semibold text-[14px] transition-all ${
                    filter === cat.name ? 'bg-gray-100 text-[#1877f2]' : 'text-gray-500 hover:bg-gray-50'
                  }`}
                >
                  {cat.icon} {cat.label}

                </button>
              ))}
            </div>

            {/* SAVED POSTS LIST */}
            <div className="space-y-4">
              {isLoading ? (
                <div className="text-center p-8 bg-white rounded-xl border border-[#ced0d4]">
                   <div className="w-8 h-8 border-4 border-[#1877f2] border-t-transparent rounded-full animate-spin mx-auto mb-2"></div>
                   <p className="text-gray-500 font-medium">{t('loadingSavedItems')}</p>
                </div>
              ) : savedPosts.length === 0 ? (
                <div className="text-center p-12 bg-white rounded-xl border border-[#ced0d4] shadow-sm">
                   <Bookmark size={48} className="text-gray-300 mx-auto mb-4" />
                   <h3 className="text-lg font-bold mb-1">{t('noSavedItemsYet')}</h3>
                   <p className="text-gray-500 text-[14px]">{t('saveItemsHelp')}</p>
                </div>

              ) : (
                savedPosts.map((post) => (
                  <PostItem key={post.id} post={post} myProfile={myProfile} />
                ))
              )}
            </div>
          </div>
        </main>

      </div>
    </div>
  );
}
