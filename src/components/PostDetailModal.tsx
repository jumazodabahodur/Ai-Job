import { X, ThumbsUp, MessageCircle, Bookmark, Repeat, Send } from "lucide-react";
import { useEffect, useState } from "react";
import { resolveImageUrl } from "../lib/imageUtils";
import { BLANK_AVATAR } from "../lib/constants";
import { fetchComments, addComment, likePost, repostPost } from "../store/usePostStore";

interface PostDetailModalProps {
  post: any;
  isOpen: boolean;
  onClose: () => void;
  myProfile: any;
}

export default function PostDetailModal({ post, isOpen, onClose, myProfile }: PostDetailModalProps) {
  const [comments, setComments] = useState<any[]>([]);
  const [newComment, setNewComment] = useState("");
  const [isSubmitting, setIsSubmitting] = useState(false);

  useEffect(() => {
    if (isOpen && post) {
      fetchComments(post.id).then(setComments);
    }
  }, [isOpen, post]);

  if (!isOpen || !post) return null;

  const handleAddComment = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newComment.trim() || isSubmitting) return;

    setIsSubmitting(true);
    await addComment(post.id, newComment);
    const updatedComments = await fetchComments(post.id);
    setComments(updatedComments);
    setNewComment("");
    setIsSubmitting(false);
  };

  return (
    <div className="fixed inset-0 z-[120] flex items-center justify-center p-4 md:p-10">
      <div className="absolute inset-0 bg-black/80 backdrop-blur-sm" onClick={onClose}></div>
      
      <div className="bg-white w-full max-w-[1200px] h-full max-h-[900px] rounded-r-lg flex flex-col md:flex-row relative z-10 overflow-hidden shadow-2xl">
        {/* IMAGE SECTION */}
        <div className="flex-[1.5] bg-black flex items-center justify-center border-r border-gray-100">
          {post.imageUrl ? (
            <img src={resolveImageUrl(post.imageUrl)} className="max-w-full max-h-full object-contain" alt="" />
          ) : (
            <div className="text-white text-xl p-10 text-center">{post.content}</div>
          )}
        </div>

        {/* SIDEBAR SECTION (Author, Comments, Actions) */}
        <div className="flex-1 flex flex-col bg-white">
          {/* Header */}
          <div className="p-4 border-b border-gray-100 flex items-center justify-between">
            <div className="flex items-center gap-3">
              <img src={resolveImageUrl(post.user?.avatarUrl) || BLANK_AVATAR} className="w-8 h-8 rounded-full object-cover" />
              <span className="font-bold text-[14px]">{post.user?.fullName || "User"}</span>
            </div>
            <button onClick={onClose} className="p-1 hover:bg-gray-100 rounded-full">
              <X size={20} />
            </button>
          </div>

          {/* Comments Area */}
          <div className="flex-1 overflow-y-auto p-4 space-y-4 custom-scrollbar">
            {/* Post Caption as first comment */}
            <div className="flex gap-3">
              <img src={resolveImageUrl(post.user?.avatarUrl) || BLANK_AVATAR} className="w-8 h-8 rounded-full object-cover shrink-0" />
              <div className="text-[14px]">
                <span className="font-bold mr-2">{post.user?.fullName || "User"}</span>
                {post.content}
              </div>
            </div>

            {/* Real Comments */}
            {comments.map((comment) => (
              <div key={comment.id} className="flex gap-3">
                <img src={resolveImageUrl(comment.user?.avatarUrl) || BLANK_AVATAR} className="w-8 h-8 rounded-full object-cover shrink-0" />
                <div className="text-[14px]">
                  <span className="font-bold mr-2">{comment.user?.fullName || "User"}</span>
                  {comment.content}
                </div>
              </div>
            ))}
          </div>

          {/* Actions */}
          <div className="p-4 border-t border-gray-100 space-y-3">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-4">
                <button onClick={() => likePost(post.id)} className="hover:opacity-60 transition-opacity">
                  <ThumbsUp size={24} color={post.likedByMe ? "#f3425f" : "currentColor"} fill={post.likedByMe ? "#f3425f" : "none"} />
                </button>
                <button onClick={() => repostPost(post.id)} className="hover:opacity-60 transition-opacity">
                  <Repeat size={24} color={post.repostedByMe ? "#00ba7c" : "currentColor"} className={post.repostedByMe ? 'stroke-[3px]' : ''} />
                </button>
              </div>
              <Bookmark size={24} />
            </div>
            <div className="font-bold text-[14px]">{post.likeCount || 0} likes</div>
            <div className="text-[10px] text-gray-400 uppercase tracking-tighter">
              {new Date(post.createdAt).toLocaleDateString()}
            </div>
          </div>

          {/* Add Comment */}
          <form onSubmit={handleAddComment} className="p-4 border-t border-gray-100 flex items-center gap-3">
            <input 
              type="text" 
              placeholder="Add a comment..."
              value={newComment}
              onChange={(e) => setNewComment(e.target.value)}
              className="flex-1 outline-none text-[14px]"
            />
            <button 
              disabled={!newComment.trim() || isSubmitting}
              className="text-[#0095f6] font-bold text-[14px] disabled:opacity-30"
            >
              Post
            </button>
          </form>
        </div>
      </div>
    </div>
  );
}
