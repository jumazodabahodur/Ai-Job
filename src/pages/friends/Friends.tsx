import React, { useEffect, useState } from 'react';
import { useFollowStore, fetchConnections, fetchPendingConnections, respondToConnection, unfollowUser } from '../../store/useFollowStore';
import Header from '../../components/Header';
import Sidebar from '../../components/layout/Sidebar';
import { UserMinus, Check, X, User, MessageCircle, UserCheck } from 'lucide-react';
import { Link } from 'react-router-dom';
import { resolveImageUrl } from '../../lib/imageUtils';
import { BLANK_AVATAR } from '../../lib/constants';
import { useThemeStore } from '../../store/useThemeStore';
import { api } from '../../lib/axios';

export default function Friends() {
  const { connections, pendingRequests, isLoading } = useFollowStore();
  const myUserId = localStorage.getItem("userId");
  const theme = useThemeStore((state) => state.theme);
  // Cache of requester profiles fetched by ID when the nested object is missing
  const [requesterProfiles, setRequesterProfiles] = useState<Record<number, any>>({});

  useEffect(() => {
    fetchConnections();
    fetchPendingConnections();
  }, []);

  // Whenever pendingRequests changes, fetch profiles for any missing requesters
  useEffect(() => {
    pendingRequests.forEach(async (req) => {
      const requesterId = req.requesterId || req.requester?.id;
      if (!requesterId) return;
      if (req.requester) return; // already have the nested object
      if (requesterProfiles[requesterId]) return; // already fetched
      try {
        const res = await api.get(`/User/${requesterId}`);
        setRequesterProfiles(prev => ({ ...prev, [requesterId]: res.data }));
      } catch {
        // Mark as attempted so we don't retry
        setRequesterProfiles(prev => ({ ...prev, [requesterId]: { id: requesterId, fullName: `User #${requesterId}` } }));
      }
    });
  }, [pendingRequests]);

  const handleRespond = async (id: number, accept: boolean) => {
    await respondToConnection(id, accept);
  };

  const handleRemove = async (id: number) => {
    if (window.confirm("Are you sure you want to remove this connection?")) {
      await unfollowUser(id);
    }
  };

  return (
    <div className={`min-h-screen font-sans transition-colors duration-300 ${
      theme === 'dark' ? 'bg-[#18191a] text-[#e4e6eb]' : 'bg-[#f0f2f5] text-[#050505]'
    }`}>
      <Header />
      
      <div className="pt-[76px] flex justify-center max-w-[1600px] mx-auto px-4">
        <Sidebar activeTab="friends" />

        <main className="flex-1 max-w-[1000px] pb-20">
          <div className="flex flex-col gap-6">
            
            {/* PENDING REQUESTS */}
            {pendingRequests.length > 0 && (
              <section className={`${theme === 'dark' ? 'bg-[#242526] border-[#3e4042]' : 'bg-white border-slate-200'} rounded-xl shadow-sm border overflow-hidden`}>
                <div className={`p-4 border-b flex justify-between items-center ${theme === 'dark' ? 'border-[#3e4042] bg-[#1c1e21]' : 'border-slate-100 bg-slate-50/50'}`}>
                  <h2 className="text-xl font-bold flex items-center gap-2">
                    Friend Requests <span className="bg-red-500 text-white text-[12px] px-2 py-0.5 rounded-full">{pendingRequests.length}</span>
                  </h2>
                </div>
                <div className="p-4 grid grid-cols-1 md:grid-cols-2 gap-4">
                  {pendingRequests.map((req) => {
                    // Support both nested requester object and flat requesterId
                    const requesterId = req.requester?.id || req.requesterId;
                    const user = req.requester || requesterProfiles[requesterId] || null;
                    const displayName = user?.fullName || `User #${requesterId}`;
                    const displayAvatar = resolveImageUrl(user?.avatarUrl || user?.avatar) || BLANK_AVATAR;

                    return (
                      <div key={req.id} className={`flex items-center gap-4 p-4 rounded-xl border transition-shadow ${
                        theme === 'dark' ? 'bg-[#3a3b3c] border-[#4e4f50]' : 'bg-white border-slate-100 hover:shadow-md'
                      }`}>
                        <img 
                          src={displayAvatar}
                          className="w-16 h-16 rounded-full object-cover" 
                          alt="" 
                        />
                        <div className="flex-1 min-w-0">
                          <Link to={`/profile/${requesterId}`} className="font-bold text-[17px] hover:underline truncate block">
                            {displayName}
                          </Link>
                          <p className="text-[13px] text-gray-500 truncate flex items-center gap-1.5">
                            <UserCheck size={13} /> Wants to connect with you
                          </p>
                          <div className="flex gap-2 mt-3">
                            <button 
                              onClick={() => handleRespond(req.id, true)}
                              className="flex-1 bg-[#1877f2] text-white py-1.5 rounded-lg font-bold text-[14px] flex items-center justify-center gap-1 hover:bg-[#166fe5]"
                            >
                              <Check size={16} /> Confirm
                            </button>
                            <button 
                              onClick={() => handleRespond(req.id, false)}
                              className={`flex-1 py-1.5 rounded-lg font-bold text-[14px] flex items-center justify-center gap-1 transition-colors ${
                                theme === 'dark' ? 'bg-[#4e4f50] text-white hover:bg-[#5d5e5f]' : 'bg-gray-200 text-gray-700 hover:bg-gray-300'
                              }`}
                            >
                              <X size={16} /> Delete
                            </button>
                          </div>
                        </div>
                      </div>
                    );
                  })}
                </div>
              </section>
            )}

            {/* MY FRIENDS */}
            <section className={`${theme === 'dark' ? 'bg-[#242526] border-[#3e4042]' : 'bg-white border-slate-200'} rounded-xl shadow-sm border overflow-hidden`}>
              <div className={`p-4 border-b ${theme === 'dark' ? 'border-[#3e4042] bg-[#1c1e21]' : 'border-slate-100 bg-slate-50/50'}`}>
                <h2 className="text-xl font-bold">All Friends</h2>
              </div>
              
              {isLoading && connections.length === 0 ? (
                <div className="p-20 text-center">
                  <div className="w-10 h-10 border-4 border-[#1877f2] border-t-transparent rounded-full animate-spin mx-auto mb-4"></div>
                  <p className="text-gray-500">Loading your friends...</p>
                </div>
              ) : connections.length === 0 ? (
                <div className="p-20 text-center flex flex-col items-center">
                  <div className="w-20 h-20 bg-gray-100 rounded-full flex items-center justify-center mb-4 text-gray-300">
                    <User size={40} />
                  </div>
                  <h3 className="text-xl font-bold text-gray-700">No Friends Yet</h3>
                  <p className="text-gray-500 max-w-sm mt-2">When you connect with people, they will appear here. Try searching for people you know!</p>
                  <Link to="/" className="mt-6 bg-[#1877f2] text-white px-6 py-2 rounded-lg font-bold hover:bg-[#166fe5] transition-colors">
                    Find People
                  </Link>
                </div>
              ) : (
                <div className="p-4 grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                  {connections.map((conn) => {
                    // Determine which side is the "friend"
                    const friend = Number(conn.requesterId) === Number(myUserId) ? conn.addressee : conn.requester;
                    if (!friend) return null;

                    return (
                      <div key={conn.id} className={`group relative border rounded-2xl p-4 flex flex-col items-center text-center transition-all duration-300 ${
                        theme === 'dark' ? 'bg-[#3a3b3c] border-[#4e4f50] hover:shadow-xl hover:shadow-black/20' : 'bg-white border-slate-200 hover:shadow-xl'
                      }`}>
                        <Link to={`/profile/${friend.id}`} className="relative mb-4">
                          <img 
                            src={resolveImageUrl(friend.avatarUrl || friend.avatar) || BLANK_AVATAR} 
                            className="w-24 h-24 rounded-full object-cover border-4 border-white shadow-md" 
                            alt="" 
                          />
                          <div className="absolute bottom-1 right-1 w-5 h-5 bg-green-500 border-2 border-white rounded-full shadow-sm"></div>
                        </Link>
                        
                        <Link to={`/profile/${friend.id}`} className="font-bold text-[18px] hover:text-[#1877f2] transition-colors">
                          {friend.fullName}
                        </Link>
                        <p className="text-[13px] text-gray-500 h-10 line-clamp-2 mt-1 px-2">
                          {friend.headline || "ConnectPlus Member"}
                        </p>

                        <div className="flex gap-2 w-full mt-6">
                          <Link 
                            to="/messages"
                            className={`flex-1 py-2 rounded-xl font-bold text-[14px] flex items-center justify-center gap-1.5 transition-colors ${
                              theme === 'dark' ? 'bg-[#1877f2]/10 text-[#1877f2] hover:bg-[#1877f2]/20' : 'bg-[#e7f3ff] text-[#1877f2] hover:bg-[#dbebff]'
                            }`}
                          >
                            <MessageCircle size={18} /> Message
                          </Link>
                          <button 
                            onClick={() => handleRemove(conn.id)}
                            className={`p-2 rounded-xl transition-all ${
                              theme === 'dark' ? 'bg-[#4e4f50] text-gray-400 hover:text-red-400' : 'bg-gray-50 text-gray-400 hover:text-red-500 hover:bg-red-50'
                            }`}
                            title="Remove Friend"
                          >
                            <UserMinus size={20} />
                          </button>
                        </div>
                      </div>
                    );
                  })}
                </div>
              )}
            </section>
          </div>
        </main>
      </div>
    </div>
  );
}
