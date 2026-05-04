import { useEffect, useState, useMemo } from "react";
import { useParams, Link, useLocation, useNavigate } from "react-router-dom";

import { 
  Camera, Edit2, Search, Home, Users, Calendar, Bell, 
  MessageSquare, Plus, MoreHorizontal, Briefcase, 
  Video, Image as ImageIcon, Smile, SlidersHorizontal, LogOut, Trash2, Grid, ThumbsUp, MessageCircle, Bookmark, MapPin, Repeat, GraduationCap, Globe, X
} from "lucide-react";


// Убедись, что путь к store правильный
import { useProfile, fetchProfile, fetchMyProfile, updateProfile, uploadAvatar, updateUser } from "../../store/useProfile";
import { usePostStore, fetchUserPosts, clearUserPosts, deletePost } from "../../store/usePostStore";
import { useMessageStore } from "../../store/useMessageStore";
import { useSkillStore, searchSkills } from "../../store/useSkillStore";
import { logoutUser } from "../../store/useAuthStore";
import { useLanguageStore } from "../../store/useLanguageStore";
import { followUser, unfollowUser, checkFollowStatus, useFollowStore, fetchConnections, fetchPendingConnections, respondToConnection } from "../../store/useFollowStore";
import LogoutModal from "../../components/layout/LogoutModal";
import Sidebar from "../../components/layout/Sidebar";

import PostItem from "../../components/PostItem";
import PostDetailModal from "../../components/PostDetailModal";

import Header from "../../components/Header";
import { BLANK_AVATAR } from "../../lib/constants";
import { resolveImageUrl } from "../../lib/imageUtils";
import { useThemeStore } from "../../store/useThemeStore";


export default function UserProfile() {
  const { id } = useParams();
  const location = useLocation();
  const navigate = useNavigate();

  
  const profile = useProfile((state: any) => state.profile);
  const isLoading = useProfile((state: any) => state.isLoading);
  const userPosts = usePostStore((state: any) => state.userPosts);
  const searchResults = useSkillStore((state) => state.searchResults);
  const isSkillsLoading = useSkillStore((state) => state.isLoading);
  const [visibleCount, setVisibleCount] = useState(3);
  const [isLogoutModalOpen, setIsLogoutModalOpen] = useState(false);
  const [connectionStatus, setConnectionStatus] = useState<'none' | 'connected' | 'pending_sent' | 'pending_received'>('none');
  const [followLoading, setFollowLoading] = useState(false);
  const [isEditModalOpen, setIsEditModalOpen] = useState(false);
  const [postToDelete, setPostToDelete] = useState<number | null>(null);
  const [activeTab, setActiveTab] = useState<'posts' | 'saved' | 'reposts' | 'tagged'>('posts');
  const [selectedPost, setSelectedPost] = useState<any>(null);
  const { t } = useLanguageStore();
  const theme = useThemeStore((state) => state.theme);

  const myUserId = localStorage.getItem("userId");

  const myProfile = useProfile((state: any) => state.myProfile) || {}; // Fixed: use myProfile state
  const { connections, pendingRequests } = useFollowStore();

  // Unified repost detection helper
  const checkIsRepost = (p: any) => !!(p.originalPost || p.originalPostId || p.parentPostId || p.sharedPostId || p.isRepost || p.type === 'repost' || p.sharedPost);

  // Memoized lists to ensure they are always in sync
  const { originalUserPosts, repostedPosts, savedPostsList } = useMemo(() => {
    const posts = userPosts.filter((p: any) => !checkIsRepost(p));
    const reposts = userPosts.filter((p: any) => checkIsRepost(p));
    
    // For saved posts
    const savedIds = JSON.parse(localStorage.getItem('savedPostIds') || '[]');
    const allFeedPosts = usePostStore.getState().posts;
    const saved = allFeedPosts.filter((p: any) => savedIds.includes(p.id));

    return { 
      originalUserPosts: posts, 
      repostedPosts: reposts, 
      savedPostsList: saved 
    };
  }, [userPosts, activeTab]);

  useEffect(() => {
    if (id) {
      fetchProfile(id);
      if (myUserId) fetchMyProfile(myUserId);
      fetchUserPosts(id);
      fetchConnections();
      fetchPendingConnections();
      
      if (myUserId && myUserId !== id) {
        checkFollowStatus(id).then(setConnectionStatus);
      }

      // Read tab from query param
      const params = new URLSearchParams(window.location.search);
      const tab = params.get('tab');
      if (tab === 'saved') setActiveTab('saved');
      else if (tab === 'posts') setActiveTab('posts');
      else if (tab === 'reposts') setActiveTab('reposts');
    }
    // Synchronous Guard: Cleanup posts when switching profiles or unmount
    return () => clearUserPosts();
  }, [id, myUserId, window.location.search]);

  const handleFollowToggle = async () => {
    if (!id) return;
    setFollowLoading(true);
    
    if (connectionStatus === 'none') {
      const success = await followUser(id);
      if (success) setConnectionStatus('pending_sent');
    } else if (connectionStatus === 'connected') {
      // Find the connection ID to delete
      const conn = connections.find(c => 
        (Number(c.requesterId) === Number(id) || Number(c.addresseeId) === Number(id))
      );
      if (conn) {
        const success = await unfollowUser(conn.id);
        if (success) setConnectionStatus('none');
      }
    } else if (connectionStatus === 'pending_received') {
      // Find the pending request ID to accept
      const req = pendingRequests.find(c => Number(c.requesterId) === Number(id));
      if (req) {
        const success = await respondToConnection(req.id, true);
        if (success) setConnectionStatus('connected');
      }
    }

    setFollowLoading(false);
  };
  
  const [isDeletingAvatar, setIsDeletingAvatar] = useState(false);
  const [isEditingName, setIsEditingName] = useState(false);
  const [newName, setNewName] = useState("");
  const [isUploading, setIsUploading] = useState(false);

  const handleAvatarUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file || !id) return;

    setIsUploading(true);
    const imageUrl = await uploadAvatar(file);
    
    if (imageUrl) {
      await updateProfile(id, { 
        ...profile,
        avatarUrl: imageUrl 
      });
    }
    setIsUploading(false);
  };

  const handleNameUpdate = async () => {
    if (!id || !newName.trim()) return;
    const success = await updateUser(id, { fullName: newName.trim() });
    if (success) {
      setIsEditingName(false);
    }
  };

  const handleDeleteAvatar = async () => {
    if (!id || !profile) return;
    if (!window.confirm("Are you sure you want to delete your profile picture?")) return;
    
    setIsDeletingAvatar(true);
    const success = await updateProfile(id, { 
      ...profile,
      avatarUrl: "" // Reset to blank
    });
    setIsDeletingAvatar(false);
  };


  if (isLoading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-[#f0f2f5]">
        <div className="flex flex-col items-center gap-4">
          <div className="w-12 h-12 border-4 border-[#1877f2] border-t-transparent rounded-full animate-spin"></div>
          <div className="text-[14px] font-semibold text-gray-500 tracking-wide uppercase">Loading Profile...</div>
        </div>
      </div>
    );
  }

  const userAvatar = resolveImageUrl(profile?.avatarUrl || profile?.avatar || profile?.profileImage || profile?.image) || BLANK_AVATAR;

  return (
    <div className={`min-h-screen font-sans transition-colors duration-300 ${
      theme === 'dark' ? 'bg-[#18191a] text-[#e4e6eb]' : 'bg-[#f0f2f5] text-[#050505]'
    }`}>
        <Header />
        
        <div className="pt-[76px] flex justify-center max-w-[1600px] mx-auto px-4">
          
          {/* LEFT SIDEBAR - Desktop Only */}
          <div className="hidden xl:block">
            <Sidebar activeTab="profile" />
          </div>

          {/* MAIN PROFILE CARD */}
          <div className={`flex-1 max-w-[935px] rounded-none sm:rounded-xl shadow-sm border overflow-hidden mb-20 ${
            theme === 'dark' ? 'bg-[#242526] border-[#3e4042]' : 'bg-white border-slate-200'
          }`}>
            <div className="px-4 md:px-12">
              {/* INSTAGRAM STYLE HEADER (Inside Card) */}
              <header className={`flex flex-col md:flex-row items-center md:items-start gap-6 md:gap-20 py-6 md:py-10 border-b ${
                theme === 'dark' ? 'border-[#3e4042]' : 'border-slate-50'
              }`}>
            {/* Avatar Section */}
            <div className="relative group shrink-0">
              <div className="w-[100px] h-[100px] md:w-[168px] md:h-[168px] rounded-full p-1 border-2 border-gray-100 relative z-10">
                <img
                  src={userAvatar}
                  className={`w-full h-full rounded-full object-cover ${isUploading ? 'opacity-50' : ''}`}
                  alt="Avatar" />
                {isUploading && (
                  <div className="absolute inset-0 flex items-center justify-center z-20">
                     <div className="w-8 h-8 border-4 border-[#1877f2] border-t-transparent rounded-full animate-spin"></div>
                  </div>
                )}
                {myUserId === id && (
                  <label className="absolute inset-0 flex items-center justify-center bg-black/20 opacity-0 group-hover:opacity-100 transition-opacity rounded-full cursor-pointer z-20">
                    <Camera size={32} className="text-white" />
                    <input type="file" className="hidden" accept="image/*" onChange={handleAvatarUpload} />
                  </label>
                )}
              </div>
            </div>

            {/* Info Section */}
            <div className="flex-1 flex flex-col gap-6 w-full">
              <div className="flex flex-col md:flex-row items-center gap-4">
                <h1 className={`text-[28px] font-light ${theme === 'dark' ? 'text-white' : 'text-slate-900'}`}>{profile?.fullName || "User"}</h1>
                <div className="flex gap-2">
                  {myUserId === id ? (
                    <>
                      <button 
                        onClick={() => setIsEditModalOpen(true)}
                        className={`px-4 py-1.5 rounded-lg font-semibold text-[14px] transition-colors ${
                          theme === 'dark' ? 'bg-[#3a3b3c] hover:bg-[#4e4f50] text-white' : 'bg-[#efefef] hover:bg-[#dbdbdb] text-black'
                        }`}
                      >
                        Edit Profile
                      </button>
                      <button className={`px-4 py-1.5 rounded-lg font-semibold text-[14px] transition-colors ${
                        theme === 'dark' ? 'bg-[#3a3b3c] hover:bg-[#4e4f50] text-white' : 'bg-[#efefef] hover:bg-[#dbdbdb] text-black'
                      }`}>
                        View Archive
                      </button>
                    </>
                  ) : (
                    <>
                      <button
                        onClick={handleFollowToggle}
                        disabled={followLoading || connectionStatus === 'pending_sent'}
                        className={`${
                          connectionStatus === 'connected' 
                            ? (theme === 'dark' ? 'bg-[#3a3b3c] text-white' : 'bg-[#efefef] text-black') 
                            : connectionStatus === 'pending_sent' 
                            ? (theme === 'dark' ? 'bg-[#1c1e21] text-gray-600' : 'bg-gray-100 text-gray-400') 
                            : 'bg-[#0095f6] text-white'
                        } px-6 py-1.5 rounded-lg font-semibold text-[14px] hover:opacity-90 transition-all min-w-[120px]`}
                      >
                        {followLoading ? (
                          <div className="w-4 h-4 border-2 border-current border-t-transparent rounded-full animate-spin mx-auto"></div>
                        ) : connectionStatus === 'connected' ? (
                          'Connected'
                        ) : connectionStatus === 'pending_sent' ? (
                          'Requested'
                        ) : connectionStatus === 'pending_received' ? (
                          'Accept Request'
                        ) : (
                          'Follow'
                        )}
                      </button>
                      <button 
                        onClick={() => {
                          useMessageStore.getState().startConversationWithUser({
                            ...profile,
                            id: id
                          });
                          navigate('/messages');
                        }}
                        className={`px-6 py-1.5 rounded-lg font-semibold text-[14px] transition-all flex items-center gap-2 ${
                          theme === 'dark' ? 'bg-[#3a3b3c] hover:bg-[#4e4f50] text-white' : 'bg-[#efefef] hover:bg-[#dbdbdb] text-black'
                        }`}
                      >
                        <MessageSquare size={16} />
                        Message
                      </button>
                    </>
                  )}
                </div>
              </div>

              {/* Stats — use myProfile (live) when viewing own profile for instant count updates */}
              <div className={`flex justify-around md:justify-start gap-4 md:gap-10 border-y md:border-none py-3 md:py-0 ${
                theme === 'dark' ? 'border-[#3e4042]' : 'border-slate-100'
              }`}>
                <div className="text-[14px] md:text-[16px] text-center md:text-left"><span className="font-bold block md:inline">{userPosts.length}</span> posts</div>
                <div className="text-[14px] md:text-[16px] text-center md:text-left">
                  <span className="font-bold block md:inline">
                    {myUserId === id
                      ? (myProfile?.followersCount ?? profile?.followersCount ?? 0)
                      : (profile?.followersCount || 0)}
                  </span> followers
                </div>
                <div className="text-[14px] md:text-[16px] text-center md:text-left">
                  <span className="font-bold block md:inline">
                    {myUserId === id
                      ? (myProfile?.followingCount ?? profile?.followingCount ?? 0)
                      : (profile?.followingCount || 0)}
                  </span> following
                </div>
              </div>

              {/* Bio & Facebook-style Intro */}
              <div className="space-y-4 text-center md:text-left mt-2">
                <div>
                  <p className="font-bold text-[16px] mb-1">{profile?.headline || "ConnectPlus Member"}</p>
                  <p className={`text-[15px] whitespace-pre-wrap leading-relaxed ${theme === 'dark' ? 'text-gray-400' : 'text-slate-700'}`}>
                    {profile?.bio || "No bio information provided yet."}
                  </p>
                </div>

                <div className={`flex flex-col gap-3 pt-4 border-t ${theme === 'dark' ? 'border-[#3e4042]' : 'border-slate-50'}`}>
                  <h3 className="font-bold text-[17px]">Intro</h3>
                  
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-x-8 gap-y-3">
                    <div className="flex items-center gap-3 text-[15px]">
                      <Briefcase size={20} className="text-slate-400" />
                      <span className={theme === 'dark' ? 'text-gray-400' : 'text-slate-600'}>Works at <span className={`font-semibold ${theme === 'dark' ? 'text-white' : 'text-slate-900'}`}>{profile?.company || "Not specified"}</span></span>
                    </div>

                    <div className="flex items-center gap-3 text-[15px]">
                      <GraduationCap size={20} className="text-slate-400" />
                      <span className={theme === 'dark' ? 'text-gray-400' : 'text-slate-600'}>Studied at <span className={`font-semibold ${theme === 'dark' ? 'text-white' : 'text-slate-900'}`}>{profile?.education || "Not specified"}</span></span>
                    </div>

                    <div className="flex items-center gap-3 text-[15px]">
                      <Home size={20} className="text-slate-400" />
                      <span className={theme === 'dark' ? 'text-gray-400' : 'text-slate-600'}>Lives in <span className={`font-semibold ${theme === 'dark' ? 'text-white' : 'text-slate-900'}`}>{profile?.location || "Not specified"}</span></span>
                    </div>

                    <div className="flex items-center gap-3 text-[15px]">
                      <MapPin size={20} className="text-slate-400" />
                      <span className={theme === 'dark' ? 'text-gray-400' : 'text-slate-600'}>From <span className={`font-semibold ${theme === 'dark' ? 'text-white' : 'text-slate-900'}`}>{profile?.homeTown || profile?.location || "Not specified"}</span></span>
                    </div>

                    <div className="flex items-center gap-3 text-[15px] col-span-full">
                      <Globe size={20} className="text-slate-400" />
                      <span className={`hover:underline cursor-pointer font-medium ${theme === 'dark' ? 'text-[#1877f2]' : 'text-[#00376b]'}`}>
                        {profile?.website || "No website"}
                      </span>
                    </div>
                  </div>
                </div>

                {/* SKILLS */}
                {profile?.skills && profile.skills.length > 0 && (
                  <div className={`pt-4 border-t ${theme === 'dark' ? 'border-[#3e4042]' : 'border-slate-50'}`}>
                    <h3 className="font-bold text-[17px] mb-3">Skills</h3>
                    <div className="flex flex-wrap gap-2">
                      {profile.skills.map((skill: string) => (
                        <span
                          key={skill}
                          className={`px-3 py-1.5 rounded-full text-[13px] font-semibold transition-colors ${
                            theme === 'dark'
                              ? 'bg-[#1877f2]/15 text-[#1877f2] hover:bg-[#1877f2]/25'
                              : 'bg-blue-50 text-[#1877f2] hover:bg-blue-100'
                          }`}
                        >
                          {skill}
                        </span>
                      ))}
                    </div>
                  </div>
                )}
              </div>
            </div>
          </header>

          {/* HIGHLIGHTS / STORIES MOCK */}
          <div className={`flex gap-6 py-10 overflow-x-auto border-b no-scrollbar ${theme === 'dark' ? 'border-[#3e4042]' : 'border-gray-100'}`}>
            {[
              { id: 1, name: 'Work', img: 'https://images.unsplash.com/photo-1497366216548-37526070297c' },
              { id: 2, name: 'Skills', img: 'https://images.unsplash.com/photo-1517245386807-bb43f82c33c4' },
              { id: 3, name: 'Travel', img: 'https://images.unsplash.com/photo-1469474968028-56623f02e42e' },
            ].map(story => (
              <div key={story.id} className="flex flex-col items-center gap-2 shrink-0 cursor-pointer group">
                <div className={`w-[77px] h-[77px] rounded-full p-[3px] border transition-colors ${
                  theme === 'dark' ? 'border-[#3e4042] group-hover:border-[#1877f2]' : 'border-gray-200 group-hover:border-gray-400'
                }`}>
                  <img src={story.img} className="w-full h-full rounded-full object-cover" alt="" />
                </div>
                <span className={`text-[12px] font-medium ${theme === 'dark' ? 'text-gray-400' : ''}`}>{story.name}</span>
              </div>
            ))}
            {myUserId === id && (
              <div className="flex flex-col items-center gap-2 shrink-0 cursor-pointer">
                <div className={`w-[77px] h-[77px] rounded-full border flex items-center justify-center transition-colors ${
                  theme === 'dark' ? 'border-[#3e4042] bg-[#1c1e21] hover:bg-[#3a3b3c]' : 'border-gray-200 bg-gray-50 hover:bg-gray-100'
                }`}>
                  <Plus size={32} className="text-gray-300" />
                </div>
                <span className={`text-[12px] font-medium ${theme === 'dark' ? 'text-gray-400' : ''}`}>New</span>
              </div>
            )}
          </div>

          {/* TABS */}
          <div className={`flex justify-center gap-8 md:gap-16 -mt-px border-t md:border-none ${theme === 'dark' ? 'border-[#3e4042]' : 'border-slate-100'}`}>
            {[
              { id: 'posts', name: 'POSTS', icon: <Grid size={16} mdSize={12} /> },
              { id: 'saved', name: 'SAVED', icon: <Bookmark size={16} mdSize={12} /> },
              { id: 'reposts', name: 'REPOSTS', icon: <Repeat size={16} mdSize={12} /> },
              { id: 'tagged', name: 'TAGGED', icon: <Users size={16} mdSize={12} /> },
            ].map((tab) => (
              <button 
                key={tab.id}
                onClick={() => setActiveTab(tab.id as any)}
                className={`flex items-center gap-1.5 py-3 md:py-4 text-[10px] md:text-[12px] font-bold tracking-widest transition-all ${
                  activeTab === tab.id 
                    ? (theme === 'dark' ? 'text-[#1877f2] border-t-2 border-[#1877f2]' : 'text-black border-t border-black') 
                    : (theme === 'dark' ? 'text-gray-500 border-t border-transparent hover:text-white' : 'text-gray-400 border-t border-transparent hover:text-black')
                }`}
              >
                <span className="hidden md:inline">{tab.name}</span>
                <span className="md:hidden">
                   {tab.id === 'posts' ? <Grid size={24} /> : tab.id === 'saved' ? <Bookmark size={24} /> : tab.id === 'reposts' ? <Repeat size={24} /> : <Users size={24} />}
                </span>
              </button>
            ))}
          </div>

          {/* POSTS GRID / SAVED GRID / REPOSTS GRID */}
          <div className="grid grid-cols-3 gap-[2px] md:gap-8 mt-1 pb-20 sm:px-4">
            {(() => {
              let displayPosts: any[] = [];
              if (activeTab === 'posts') displayPosts = originalUserPosts;
              else if (activeTab === 'saved') displayPosts = savedPostsList;
              else if (activeTab === 'reposts') displayPosts = repostedPosts;
              else displayPosts = [];

              if (displayPosts.length === 0 && !isLoading) {
                return (
                  <div className="col-span-3 text-center py-20">
                    <div className="w-16 h-16 border-2 border-black rounded-full flex items-center justify-center mx-auto mb-4">
                       {activeTab === 'saved' ? <Bookmark size={32} /> : activeTab === 'reposts' ? <Repeat size={32} /> : activeTab === 'tagged' ? <Users size={32} /> : <Camera size={32} />}
                    </div>
                    <h3 className="text-[24px] font-black">
                      {activeTab === 'saved' ? "No Saved Posts" : activeTab === 'reposts' ? "No Reposts Yet" : activeTab === 'tagged' ? "No Tagged Posts" : "No Posts Yet"}
                    </h3>
                  </div>
                );
              }
              return displayPosts.map((post: any) => {
                const isRepost = !!post.originalPost || !!post.originalPostId || !!post.parentPostId || !!post.sharedPostId || !!post.isRepost || post.type === 'repost' || !!post.repost;
                const displayContent = isRepost ? (post.originalPost || post) : post;
                
                return (
                  <div 
                    key={post.id} 
                    onClick={() => setSelectedPost(post)}
                    className={`aspect-square relative group cursor-pointer overflow-hidden rounded-lg shadow-sm ${
                      theme === 'dark' ? 'bg-[#3a3b3c]' : 'bg-gray-100'
                    }`}
                  >
                    {displayContent.imageUrl ? (
                      <img src={resolveImageUrl(displayContent.imageUrl)} className="w-full h-full object-cover" alt="" />
                    ) : (
                      <div className="w-full h-full flex items-center justify-center p-4 text-center text-[12px] text-gray-400 bg-gray-50">
                        {displayContent.content || "Reposted Content"}
                      </div>
                    )}
                    {/* Overlay on hover */}
                    <div className="absolute inset-0 bg-black/40 opacity-0 group-hover:opacity-100 transition-opacity flex flex-col items-center justify-center gap-4 text-white font-bold">
                      <div className="flex items-center gap-6">
                        <div className="flex items-center gap-1.5"><ThumbsUp size={20} fill="white" /> {displayContent.likeCount || 0}</div>
                        <div className="flex items-center gap-1.5"><MessageCircle size={20} fill="white" /> {displayContent.commentCount || 0}</div>
                      </div>
                      
                      {myUserId === id && (
                        <button 
                          onClick={(e) => {
                            e.stopPropagation();
                            setPostToDelete(post.id);
                          }}
                          className="mt-2 p-2 bg-red-500 hover:bg-red-600 rounded-full transition-colors shadow-lg"
                        >
                          <Trash2 size={18} />
                        </button>
                      )}
                    </div>
                  </div>
                );
              });
            })()}
          </div>
        </div>

        <PostDetailModal
          post={selectedPost}
          isOpen={!!selectedPost}
          onClose={() => setSelectedPost(null)}
          myProfile={myProfile}
        />

        <LogoutModal
          isOpen={isLogoutModalOpen}
          onClose={() => setIsLogoutModalOpen(false)}
          onConfirm={() => logoutUser(navigate)} 
        />

        {/* Edit Profile Modal */}
        {isEditModalOpen && (
          <EditProfileModal 
            profile={profile} 
            theme={theme}
            onClose={() => setIsEditModalOpen(false)} 
            onSave={async (newData) => {
              const success = await updateProfile(id!, newData);
              if (success) setIsEditModalOpen(false);
            }}
          />
        )}

        {/* Delete Confirmation Modal */}
        {postToDelete !== null && (
          <DeleteConfirmModal 
            theme={theme}
            onClose={() => setPostToDelete(null)}
            onConfirm={async () => {
              await deletePost(postToDelete);
              setPostToDelete(null);
            }}
          />
        )}
      </div>
    </div>
    </div>
  );
}

function EditProfileModal({ profile, theme, onClose, onSave }: { profile: any, theme: string, onClose: () => void, onSave: (data: any) => Promise<void> }) {
  const [formData, setFormData] = useState({
    headline: profile?.headline || "",
    bio: profile?.bio || "",
    company: profile?.company || "",
    education: profile?.education || "",
    location: profile?.location || "",
    homeTown: profile?.homeTown || "",
    website: profile?.website || "",
    skills: (profile?.skills as string[] | undefined) || [],
  });
  const [isSaving, setIsSaving] = useState(false);
  const [skillQuery, setSkillQuery] = useState("");
  const [skillResults, setSkillResults] = useState<{id: number; name: string}[]>([]);
  const [isSkillSearching, setIsSkillSearching] = useState(false);

  // Debounced skill search
  useEffect(() => {
    if (!skillQuery.trim()) { setSkillResults([]); return; }
    const timer = setTimeout(async () => {
      setIsSkillSearching(true);
      try {
        const { api } = await import('../../lib/axios');
        const res = await api.get('/Skill/search', { params: { name: skillQuery } });
        setSkillResults(res.data || []);
      } catch { setSkillResults([]); }
      setIsSkillSearching(false);
    }, 300);
    return () => clearTimeout(timer);
  }, [skillQuery]);

  const addSkill = (name: string) => {
    if (!formData.skills.includes(name)) {
      setFormData(prev => ({ ...prev, skills: [...prev.skills, name] }));
    }
    setSkillQuery("");
    setSkillResults([]);
  };

  const removeSkill = (name: string) => {
    setFormData(prev => ({ ...prev, skills: prev.skills.filter((s: string) => s !== name) }));
  };

  const handleSave = async () => {
    setIsSaving(true);
    await onSave(formData);
    setIsSaving(false);
  };

  return (
    <div className="fixed inset-0 bg-black/60 z-[200] flex items-center justify-center p-4 backdrop-blur-sm">
      <div className={`w-full max-w-md rounded-xl shadow-2xl overflow-hidden animate-in fade-in zoom-in duration-200 ${
        theme === 'dark' ? 'bg-[#242526]' : 'bg-white'
      }`}>
        <div className={`px-6 py-4 border-b flex justify-between items-center ${
          theme === 'dark' ? 'border-[#3e4042] bg-[#1c1e21]' : 'border-gray-100 bg-gray-50/50'
        }`}>
          <h2 className={`text-xl font-bold ${theme === 'dark' ? 'text-white' : 'text-gray-800'}`}>Edit Profile</h2>
          <button onClick={onClose} className="text-gray-400 hover:text-gray-600 transition-colors">
            <X size={24} />
          </button>
        </div>
        
        <div className="p-6 space-y-4 max-h-[70vh] overflow-y-auto custom-scrollbar">
          <div className="space-y-1">
            <label className={`text-sm font-semibold ${theme === 'dark' ? 'text-gray-400' : 'text-gray-600'}`}>Headline</label>
            <input 
              type="text" 
              className={`w-full border rounded-lg px-3 py-2 focus:ring-2 focus:ring-[#1877f2] outline-none transition-all ${
                theme === 'dark' ? 'bg-[#3a3b3c] border-[#4e4f50] text-white' : 'bg-white border-gray-200'
              }`}
              value={formData.headline}
              onChange={e => setFormData({...formData, headline: e.target.value})}
              placeholder="E.g. Software Engineer at Google"
            />
          </div>

          <div className="space-y-1">
            <label className={`text-sm font-semibold ${theme === 'dark' ? 'text-gray-400' : 'text-gray-600'}`}>Bio</label>
            <textarea 
              className={`w-full border rounded-lg px-3 py-2 focus:ring-2 focus:ring-[#1877f2] outline-none transition-all min-h-[80px] ${
                theme === 'dark' ? 'bg-[#3a3b3c] border-[#4e4f50] text-white' : 'bg-white border-gray-200'
              }`}
              value={formData.bio}
              onChange={e => setFormData({...formData, bio: e.target.value})}
              placeholder="Tell people about yourself..."
            />
          </div>

          <div className={`grid grid-cols-1 gap-4 pt-2 border-t ${theme === 'dark' ? 'border-[#3e4042]' : 'border-gray-50'}`}>
            <div className="space-y-1">
              <label className={`text-sm font-semibold ${theme === 'dark' ? 'text-gray-400' : 'text-gray-600'}`}>Company</label>
              <div className="relative">
                <Briefcase size={16} className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" />
                <input 
                  type="text" 
                  className={`w-full border rounded-lg pl-10 pr-3 py-2 focus:ring-2 focus:ring-[#1877f2] outline-none transition-all ${
                    theme === 'dark' ? 'bg-[#3a3b3c] border-[#4e4f50] text-white' : 'bg-white border-gray-200'
                  }`}
                  value={formData.company}
                  onChange={e => setFormData({...formData, company: e.target.value})}
                />
              </div>
            </div>

            <div className="space-y-1">
              <label className="text-sm font-semibold text-gray-600">Education</label>
              <div className="relative">
                <GraduationCap size={16} className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" />
                <input 
                  type="text" 
                  className="w-full border border-gray-200 rounded-lg pl-10 pr-3 py-2 focus:ring-2 focus:ring-[#1877f2] outline-none transition-all"
                  value={formData.education}
                  onChange={e => setFormData({...formData, education: e.target.value})}
                />
              </div>
            </div>

            <div className="space-y-1">
              <label className="text-sm font-semibold text-gray-600">Current City</label>
              <div className="relative">
                <Home size={16} className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" />
                <input 
                  type="text" 
                  className="w-full border border-gray-200 rounded-lg pl-10 pr-3 py-2 focus:ring-2 focus:ring-[#1877f2] outline-none transition-all"
                  value={formData.location}
                  onChange={e => setFormData({...formData, location: e.target.value})}
                />
              </div>
            </div>

            <div className="space-y-1">
              <label className="text-sm font-semibold text-gray-600">Website</label>
              <div className="relative">
                <Globe size={16} className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" />
                <input 
                  type="text" 
                  className="w-full border border-gray-200 rounded-lg pl-10 pr-3 py-2 focus:ring-2 focus:ring-[#1877f2] outline-none transition-all"
                  value={formData.website}
                  onChange={e => setFormData({...formData, website: e.target.value})}
                  placeholder="https://example.com"
                />
              </div>
            </div>

            {/* SKILLS */}
            <div className="space-y-2">
              <label className={`text-sm font-semibold ${theme === 'dark' ? 'text-gray-400' : 'text-gray-600'}`}>Skills</label>

              {/* Selected skill tags */}
              {formData.skills.length > 0 && (
                <div className="flex flex-wrap gap-2 mb-2">
                  {formData.skills.map((skill: string) => (
                    <span
                      key={skill}
                      className={`inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-[13px] font-semibold ${
                        theme === 'dark' ? 'bg-[#1877f2]/20 text-[#1877f2]' : 'bg-blue-50 text-[#1877f2]'
                      }`}
                    >
                      {skill}
                      <button
                        type="button"
                        onClick={() => removeSkill(skill)}
                        className="hover:text-red-400 transition-colors leading-none"
                      >
                        <X size={12} />
                      </button>
                    </span>
                  ))}
                </div>
              )}

              {/* Debounced search input */}
              <div className="relative">
                <Search size={15} className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" />
                <input
                  type="text"
                  value={skillQuery}
                  onChange={e => setSkillQuery(e.target.value)}
                  placeholder="Search and add skills..."
                  className={`w-full border rounded-lg pl-9 pr-8 py-2 text-sm focus:ring-2 focus:ring-[#1877f2] outline-none transition-all ${
                    theme === 'dark' ? 'bg-[#3a3b3c] border-[#4e4f50] text-white placeholder-gray-500' : 'bg-white border-gray-200'
                  }`}
                />
                {isSkillSearching && (
                  <div className="absolute right-3 top-1/2 -translate-y-1/2 w-4 h-4 border-2 border-[#1877f2] border-t-transparent rounded-full animate-spin" />
                )}
                {skillResults.length > 0 && (
                  <div className={`absolute top-full left-0 right-0 mt-1 rounded-lg border shadow-lg z-10 overflow-hidden ${
                    theme === 'dark' ? 'bg-[#242526] border-[#4e4f50]' : 'bg-white border-gray-200'
                  }`}>
                    {skillResults.map(skill => (
                      <button
                        key={skill.id}
                        type="button"
                        onMouseDown={() => addSkill(skill.name)}
                        className={`w-full text-left px-4 py-2.5 text-sm font-medium transition-colors ${
                          theme === 'dark' ? 'hover:bg-[#3a3b3c] text-white' : 'hover:bg-blue-50 text-slate-700'
                        }`}
                      >
                        {skill.name}
                      </button>
                    ))}
                  </div>
                )}
              </div>
            </div>
          </div>
        </div>

        <div className={`px-6 py-4 border-t flex justify-end gap-3 ${
          theme === 'dark' ? 'bg-[#1c1e21] border-[#3e4042]' : 'bg-gray-50 border-gray-100'
        }`}>
          <button 
            onClick={onClose}
            className={`px-4 py-2 font-semibold rounded-lg transition-colors ${
              theme === 'dark' ? 'text-gray-400 hover:bg-[#3a3b3c]' : 'text-gray-600 hover:bg-gray-200'
            }`}
          >
            Cancel
          </button>
          <button 
            onClick={handleSave}
            disabled={isSaving}
            className="px-6 py-2 bg-[#1877f2] text-white font-semibold rounded-lg hover:bg-[#166fe5] transition-all disabled:opacity-50 flex items-center gap-2"
          >
            {isSaving ? <div className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin"></div> : "Save Changes"}
          </button>
        </div>
      </div>
    </div>
  );
}

function DeleteConfirmModal({ theme, onClose, onConfirm }: { theme: string, onClose: () => void, onConfirm: () => Promise<void> }) {
  const [isDeleting, setIsDeleting] = useState(false);

  const handleConfirm = async () => {
    setIsDeleting(true);
    await onConfirm();
    setIsDeleting(false);
  };

  return (
    <div className="fixed inset-0 bg-black/70 z-[250] flex items-center justify-center p-4 backdrop-blur-sm">
      <div className={`w-full max-w-sm rounded-2xl shadow-2xl overflow-hidden animate-in fade-in zoom-in duration-200 ${
        theme === 'dark' ? 'bg-[#242526]' : 'bg-white'
      }`}>
        <div className="p-8 text-center">
          <div className="w-20 h-20 bg-red-50 rounded-full flex items-center justify-center mx-auto mb-6">
            <Trash2 size={40} className="text-red-500" />
          </div>
          <h2 className={`text-2xl font-bold mb-2 ${theme === 'dark' ? 'text-white' : 'text-gray-900'}`}>Delete Post?</h2>
          <p className={`${theme === 'dark' ? 'text-gray-400' : 'text-gray-500'} mb-8 text-[15px]`}>
            This action cannot be undone. Are you sure you want to permanently remove this content?
          </p>
          
          <div className="flex flex-col gap-3">
            <button 
              onClick={handleConfirm}
              disabled={isDeleting}
              className="w-full py-3.5 bg-red-500 text-white font-bold rounded-xl hover:bg-red-600 transition-all disabled:opacity-50 flex items-center justify-center gap-2"
            >
              {isDeleting ? <div className="w-5 h-5 border-2 border-white border-t-transparent rounded-full animate-spin"></div> : "Yes, Delete It"}
            </button>
            <button 
              onClick={onClose}
              className={`w-full py-3.5 font-bold rounded-xl transition-all ${
                theme === 'dark' ? 'bg-[#3a3b3c] text-white hover:bg-[#4e4f50]' : 'bg-gray-100 text-gray-700 hover:bg-gray-200'
              }`}
            >
              Cancel
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}