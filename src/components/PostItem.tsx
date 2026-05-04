import { useState } from "react";
import { ThumbsUp, MessageCircle, Repeat, MoreHorizontal, Bookmark } from "lucide-react";
import { Link } from "react-router-dom";
import { likePost, repostPost, addComment, fetchComments, savePost } from "../store/usePostStore";
import { useLanguageStore } from "../store/useLanguageStore";
import { BLANK_AVATAR } from "../lib/constants";
import { resolveImageUrl } from "../lib/imageUtils";
import { useThemeStore } from "../store/useThemeStore";


export default function PostItem({ post, myProfile }: { post: any, myProfile: any }) {
  const [showComments, setShowComments] = useState(false);
  const [commentText, setCommentText] = useState("");
  const [comments, setComments] = useState<any[]>([]);
  const [loadingComments, setLoadingComments] = useState(false);
  const { t } = useLanguageStore();
  const theme = useThemeStore((state) => state.theme);


  const handleLike = () => {
    likePost(post.id);
  };

  const handleRepost = () => {
    repostPost(post.id);
  };

  const handleToggleComments = async () => {
    if (!showComments) {
      setLoadingComments(true);
      setShowComments(true);
      const fetched = await fetchComments(post.id);
      setComments(fetched);
      setLoadingComments(false);
    } else {
      setShowComments(false);
    }
  };

  const handleSave = () => {
    savePost(post.id);
  };

  const handleSubmitComment = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!commentText.trim()) return;
    
    const text = commentText;
    const tempId = Date.now();
    const optimisticComment = {
      id: tempId,
      content: text,
      authorName: myProfile?.fullName || "Me",
      authorImageUrl: myProfile?.avatarUrl || BLANK_AVATAR,
      createdAt: new Date().toISOString()
    };

    setComments(prev => [...prev, optimisticComment]);
    setCommentText("");

    try {
      await addComment(post.id, text);
      // Optional: Refresh to get the real ID from the server
      const fetched = await fetchComments(post.id);
      setComments(fetched);
    } catch (error) {
      // Revert comments on error
      setComments(prev => prev.filter(c => c.id !== tempId));
      console.error("Failed to add comment", error);
    }
  };

  // Safe fallback formatting
  const isMyPost = post.userId === myProfile?.userId;
  
  // If it's a repost, the current post is the "container", originalPost is the content
  const isRepost = !!post.originalPost;
  const displayPost = isRepost ? post.originalPost : post;

  // Check ALL possible avatar fields from the backend
  const rawAvatar = resolveImageUrl(
    isRepost 
      ? (post.originalPost?.authorImageUrl || post.originalPost?.user?.avatarUrl)
      : (post.authorImageUrl || post.user?.avatarUrl || post.authorAvatar || post.profileImage)
  );
    
  const avatar = rawAvatar || BLANK_AVATAR;
  const dateObj = new Date(post.createdAt);
  const timeString = isNaN(dateObj.getTime()) ? t('justNow') : dateObj.toLocaleDateString();

  return (
    <div className={`pt-3 pb-1 rounded-xl shadow-sm border mb-4 overflow-hidden transition-colors duration-300 ${
      theme === 'dark' ? 'bg-[#242526] border-[#3e4042] text-[#e4e6eb]' : 'bg-white border-[#ced0d4] text-[#050505]'
    }`}>
      {/* Repost Header */}
      {isRepost && (
        <div className={`px-4 pb-2 mb-2 border-b flex items-center gap-2 text-[13px] ${theme === 'dark' ? 'border-[#3e4042] text-[#b0b3b8]' : 'border-gray-50 text-[#65676b]'}`}>
          <Repeat size={14} />
          <span className={`font-bold ${theme === 'dark' ? 'text-white' : 'text-black'}`}>{post.authorName || post.user?.fullName || "User"}</span>
          <span>reposted this</span>
        </div>
      )}

      {/* Post Header */}
      <div className="flex justify-between px-4 mb-3">
        <div className="flex gap-2 items-center">
          <Link to={`/profile/${displayPost.userId || displayPost.user?.id}`}>
            <img src={avatar} className="w-10 h-10 rounded-full object-cover shadow-sm hover:opacity-90 transition-opacity" />
          </Link>
          <div>
            <Link to={`/profile/${displayPost.userId || displayPost.user?.id}`} className="hover:underline">
              <p className="font-semibold text-[15px]">{displayPost.authorName || displayPost.user?.fullName || "Unknown User"}</p>
            </Link>
            <p className={`text-[13px] ${theme === 'dark' ? 'text-[#b0b3b8]' : 'text-[#65676b]'}`}>{timeString} • 🌍</p>
          </div>
        </div>
        <MoreHorizontal size={20} className={`${theme === 'dark' ? 'text-[#b0b3b8]' : 'text-[#65676b]'} cursor-pointer`} />
      </div>

      {/* Post Content */}
      <p className="px-4 mb-3 text-[15px] whitespace-pre-wrap">{displayPost.content}</p>
      
      {/* Post Image */}
      {displayPost.imageUrl && (
        <img src={resolveImageUrl(displayPost.imageUrl)} className={`w-full border-y max-h-[600px] object-cover ${theme === 'dark' ? 'border-[#3e4042]' : 'border-[#ced0d4]'}`} />
      )}

      {/* Stats row */}
      {(post.likeCount > 0 || post.commentCount > 0 || post.repostCount > 0) && (
        <div className={`px-4 py-2.5 flex justify-between text-[15px] border-b mx-4 ${theme === 'dark' ? 'border-[#3e4042] text-[#b0b3b8]' : 'border-[#ced0d4] text-[#65676b]'}`}>
          <div className="flex items-center gap-1">
            {post.likeCount > 0 && (
              <>
                <div className="bg-[#1877f2] rounded-full p-1 border border-white z-20">
                  <ThumbsUp size={10} color="white" fill="white"/>
                </div>
                <span className="ml-1">{post.likeCount}</span>
              </>
            )}
          </div>
          <div className="flex gap-3">
            {post.commentCount > 0 && <span className="cursor-pointer hover:underline" onClick={handleToggleComments}>{post.commentCount} {t('commentsCount')}</span>}
            {post.repostCount > 0 && <span>{post.repostCount} reposts</span>}
          </div>

        </div>
      )}

      {/* Action Buttons */}
      <div className={`flex justify-around p-1 mt-1 font-semibold mx-4 ${theme === 'dark' ? 'text-[#b0b3b8]' : 'text-[#65676b]'}`}>
        <button 
          onClick={handleLike} 
          className={`flex-1 py-2 rounded-md transition-colors flex justify-center items-center gap-2 ${theme === 'dark' ? 'hover:bg-[#3a3b3c]' : 'hover:bg-[#f2f2f2]'} ${post.likedByMe ? 'text-[#1877f2]' : ''}`}
        >
          <ThumbsUp size={20} className={post.likedByMe ? 'fill-current' : ''} /> {t('like')}
        </button>

        <button 
          onClick={handleToggleComments} 
          className={`flex-1 py-2 rounded-md transition-colors flex justify-center items-center gap-2 ${theme === 'dark' ? 'hover:bg-[#3a3b3c]' : 'hover:bg-[#f2f2f2]'}`}
        >
          <MessageCircle size={20} /> {t('comment')}
        </button>

        <button 
          onClick={handleRepost} 
          className={`flex-1 py-2 rounded-md transition-colors flex justify-center items-center gap-2 ${theme === 'dark' ? 'hover:bg-[#3a3b3c]' : 'hover:bg-[#f2f2f2]'} ${post.repostedByMe ? 'text-[#00ba7c]' : ''}`}
        >
          <Repeat size={20} className={post.repostedByMe ? 'stroke-[3px]' : ''} /> Repost
        </button>

        <button 
          onClick={handleSave} 
          className={`flex-1 py-2 rounded-md transition-colors flex justify-center items-center gap-2 ${theme === 'dark' ? 'hover:bg-[#3a3b3c]' : 'hover:bg-[#f2f2f2]'} ${post.isSaved ? 'text-[#1877f2]' : ''}`}
        >
          <Bookmark size={20} className={post.isSaved ? 'fill-current' : ''} /> {t('save')}
        </button>

      </div>

      {/* Comments Section */}
      {showComments && (
        <div className={`px-4 pb-3 pt-1 border-t mx-4 mt-1 ${theme === 'dark' ? 'border-[#3e4042]' : 'border-[#ced0d4]'}`}>
          {/* Comment List */}
          {loadingComments ? (
            <div className={`text-center text-sm my-2 ${theme === 'dark' ? 'text-[#b0b3b8]' : 'text-gray-500'}`}>{t('loadingComments')}</div>
          ) : (

            <div className="space-y-3 mt-3 mb-4">
              {comments.length === 0 ? (
                <div className="text-sm text-gray-500">{t('noCommentsYet')}</div>
              ) : (

                comments.map((c) => (
                  <div key={c.id} className="flex gap-2 mb-2">
                    <Link to={`/profile/${c.userId || c.authorId || post.userId}`}>
                      <img src={resolveImageUrl(c.authorImageUrl || c.authorAvatar) || BLANK_AVATAR} className="w-8 h-8 rounded-full object-cover mt-1 hover:opacity-90 transition-opacity" />
                    </Link>
                    <div className={`${theme === 'dark' ? 'bg-[#3a3b3c]' : 'bg-[#f0f2f5]'} rounded-2xl px-3 py-2 max-w-[85%]`}>
                      <Link to={`/profile/${c.userId || c.authorId || post.userId}`} className="hover:underline">
                        <p className={`font-semibold text-[13px] ${theme === 'dark' ? 'text-white' : 'text-black'}`}>{c.authorName || "User"}</p>
                      </Link>
                      <p className="text-[14px] leading-tight">{c.content}</p>
                    </div>
                  </div>
                ))
              )}
            </div>
          )}

          {/* Add Comment Input */}
          <form onSubmit={handleSubmitComment} className="flex gap-2 items-center">
            <img src={resolveImageUrl(myProfile.avatarUrl || myProfile.avatar) || BLANK_AVATAR} className="w-8 h-8 rounded-full object-cover" />
            <input 
              type="text" 
              value={commentText}
              onChange={(e) => setCommentText(e.target.value)}
              placeholder={t('writeAComment')} 
              className={`flex-1 rounded-full px-4 py-2 outline-none text-[14px] transition-colors ${
                theme === 'dark' ? 'bg-[#3a3b3c] hover:bg-[#4e4f50] text-white placeholder-[#b0b3b8]' : 'bg-[#f0f2f5] hover:bg-[#e4e6eb]'
              }`}
            />

          </form>
        </div>
      )}
    </div>
  );
}
