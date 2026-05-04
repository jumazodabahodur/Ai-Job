import { useRef } from "react";
import { X, Image as ImageIcon } from "lucide-react";
import { usePostStore, createPost } from "../store/usePostStore";
import { useProfile } from "../store/useProfile";
import { useLanguageStore } from "../store/useLanguageStore";
import { BLANK_AVATAR } from "../lib/constants";
import { compressImage, resolveImageUrl } from "../lib/imageUtils";


export default function CreatePostModal() {
  const isOpen = usePostStore((state: any) => state.isCreateModalOpen);
  const isPosting = usePostStore((state: any) => state.isPosting);
  const content = usePostStore((state: any) => state.modalContent);
  const imageUrl = usePostStore((state: any) => state.modalImageUrl);
  const myProfile = useProfile((state: any) => state.profile) || {};
  const fileInputRef = useRef<HTMLInputElement>(null);
  const { t } = useLanguageStore();


  if (!isOpen) return null;

  const handleImageChange = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      try {
        const compressedBase64 = await compressImage(file);
        
        // Check if the resulting base64 is too large (approx 1MB limit for safety)
        if (compressedBase64.length > 1000000) {
           alert(t('imageTooLarge') || "Image is too large even after compression. Please choose a smaller file.");
           return;
        }
        
        usePostStore.setState({ modalImageUrl: compressedBase64 });
      } catch (error) {
        console.error("Image compression failed", error);
        // Fallback to original reader if compression fails for some reason
        const reader = new FileReader();
        reader.onloadend = () => {
          usePostStore.setState({ modalImageUrl: reader.result as string });
        };
        reader.readAsDataURL(file);
      }
    }
  };

  const handleClose = () => {
    usePostStore.setState({ isCreateModalOpen: false });
  };

  const handlePost = async () => {
    if (!content.trim() && !imageUrl.trim()) return;
    await createPost(content, imageUrl);
  };

  return (
    <div className="fixed inset-0 bg-black/50 z-[100] flex items-center justify-center p-4">
      <div className="bg-white w-full max-w-[500px] rounded-xl shadow-xl flex flex-col">
        {/* Header */}
        <div className="flex items-center justify-between p-4 border-b border-[#ced0d4]">
          <h2 className="text-[20px] font-bold mx-auto">{t('createPost')}</h2>

          <button 
            onClick={handleClose}
            className="w-9 h-9 bg-[#e4e6eb] hover:bg-[#d8dadf] rounded-full flex items-center justify-center transition-colors absolute right-4"
          >
            <X size={20} className="text-[#65676b]" />
          </button>
        </div>

        {/* User Info */}
        <div className="flex items-center gap-2 p-4">
          <img src={resolveImageUrl(myProfile.avatarUrl || myProfile.avatar || myProfile.profileImage) || BLANK_AVATAR} className="w-10 h-10 rounded-full object-cover" alt="User" />
          <div>
            <p className="font-semibold text-[15px]">{myProfile.fullName || "User"}</p>
            <div className="bg-[#e4e6eb] text-[#050505] text-[13px] font-semibold px-2 py-0.5 rounded-md inline-block mt-0.5">
              {t('public')} 🌍
            </div>
          </div>

        </div>

        {/* Content Input */}
        <div className="px-4 overflow-y-auto max-h-[40vh]">
          <textarea
            value={content}
            onChange={(e) => usePostStore.setState({ modalContent: e.target.value })}
            placeholder={t('whatsOnYourMind')}
            className="w-full text-[24px] outline-none resize-none min-h-[120px] placeholder-gray-500"
          />

          {imageUrl && (
            <div className="relative mt-2">
              <img src={imageUrl} className="w-full rounded-lg object-cover max-h-[300px]" alt="Attachment" />
              <button 
                onClick={() => usePostStore.setState({ modalImageUrl: "" })}
                className="absolute top-2 right-2 bg-white p-1 rounded-full shadow-md"
              >
                <X size={16} />
              </button>
            </div>
          )}
        </div>

        {/* Image Input Trigger */}
        {!imageUrl && (
          <div className="px-4 pb-2">
            <div 
              className="flex items-center justify-center gap-2 border border-[#ced0d4] rounded-lg p-2 cursor-pointer hover:bg-[#f0f2f5] transition-colors"
              onClick={() => fileInputRef.current?.click()}
            >
              <ImageIcon className="text-[#45bd62]" size={20} />
              <span className="font-semibold text-[#65676b] text-[15px]">{t('addPhoto')}</span>

              <input 
                type="file" 
                ref={fileInputRef} 
                onChange={handleImageChange} 
                accept="image/*" 
                className="hidden" 
              />
            </div>
          </div>
        )}

        {/* Footer */}
        <div className="p-4 pt-2">
          <button 
            onClick={handlePost}
            disabled={isPosting || (!content.trim() && !imageUrl.trim())}
            className="w-full bg-[#1877f2] hover:bg-[#166fe5] disabled:bg-[#e4e6eb] disabled:text-[#bcc0c4] text-white font-semibold py-2 rounded-lg transition-colors text-[15px] flex items-center justify-center gap-2"
          >
            {isPosting ? (
              <>
                <div className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin"></div>
                {t('posting')}...
              </>
            ) : t('post')}
          </button>

        </div>
      </div>
    </div>
  );
}
