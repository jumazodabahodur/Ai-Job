import { X, MapPin, Clock, Briefcase, DollarSign, Globe, Shield, Zap, Bookmark, Send, Plus } from "lucide-react";
import type { Job } from "../../store/useJobStore";
import { fetchSkillGap, draftCoverLetter } from "../../store/useJobStore";

interface JobDetailModalProps {
  job: Job | null;
  isOpen: boolean;
  onClose: () => void;
}

export default function JobDetailModal({ job, isOpen, onClose }: JobDetailModalProps) {
  if (!isOpen || !job) return null;

  return (
    <div className="fixed inset-0 z-[110] flex items-center justify-center p-4">
      <div className="absolute inset-0 bg-slate-900/60 backdrop-blur-sm animate-in fade-in duration-300" onClick={onClose}></div>
      
      <div className="bg-white w-full max-w-[800px] max-h-[90vh] rounded-[40px] shadow-2xl relative z-10 overflow-hidden flex flex-col animate-in zoom-in-95 duration-300">
        {/* HEADER */}
        <div className="relative h-32 bg-gradient-to-r from-[#4f46e5] to-[#7c3aed] shrink-0">
          <button 
            onClick={onClose}
            className="absolute top-6 right-6 p-2 bg-white/20 hover:bg-white/30 rounded-full text-white transition-all z-20"
          >
            <X size={20} />
          </button>
          
          <div className="absolute -bottom-10 left-10 w-20 h-20 bg-white rounded-3xl shadow-xl flex items-center justify-center border-4 border-white overflow-hidden">
            <div className="w-full h-full bg-indigo-50 flex items-center justify-center text-[#4f46e5]">
              <Briefcase size={32} />
            </div>
          </div>
        </div>

        <div className="px-10 pt-14 pb-8 overflow-y-auto">
          <div className="flex justify-between items-start mb-8">
            <div>
              <h2 className="text-[32px] font-black text-slate-900 leading-tight mb-2">{job.title}</h2>
              <div className="flex items-center gap-4">
                <span className="font-bold text-[#4f46e5] text-lg">{job.organization?.name || "Global Systems"}</span>
                <span className="w-1.5 h-1.5 rounded-full bg-slate-300"></span>
                <div className="flex items-center gap-1.5 text-emerald-500 font-bold">
                  <Zap size={16} fill="currentColor" /> Actively recruiting
                </div>
              </div>
            </div>
            <button className="p-3 bg-slate-50 hover:bg-slate-100 rounded-2xl text-slate-400 hover:text-[#4f46e5] transition-all">
              <Bookmark size={24} />
            </button>
          </div>

          <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-10">
            {[
              { icon: <MapPin size={18} />, label: "Location", value: job.location || "Remote" },
              { icon: <Clock size={18} />, label: "Job Type", value: job.employmentType || "Full-time" },
              { icon: <DollarSign size={18} />, label: "Salary", value: job.salary || "$120k - $160k" },
              { icon: <Globe size={18} />, label: "Work Style", value: "Hybrid" },
            ].map((item, idx) => (
              <div key={idx} className="bg-slate-50 p-4 rounded-3xl border border-slate-100">
                <div className="text-slate-400 mb-1 flex items-center gap-1.5 text-[12px] font-bold uppercase tracking-wider">
                  {item.icon} {item.label}
                </div>
                <div className="text-slate-900 font-bold">{item.value}</div>
              </div>
            ))}
          </div>

          <div className="space-y-8">
            <div>
              <h3 className="text-xl font-bold text-slate-900 mb-4 flex items-center gap-2">
                <Shield size={20} className="text-[#4f46e5]" /> About the role
              </h3>
              <p className="text-slate-600 leading-relaxed text-[16px]">
                {job.description || "We are looking for a passionate professional to join our world-class team. You will be responsible for building next-generation features and scaling our platform to millions of users worldwide."}
              </p>
            </div>

            <div>
              <h3 className="text-xl font-bold text-slate-900 mb-4">Requirements</h3>
              <ul className="space-y-3">
                {[
                  "5+ years of experience in relevant field",
                  "Strong communication and leadership skills",
                  "Ability to work in a fast-paced environment",
                  "Problem-solving mindset and attention to detail"
                ].map((req, idx) => (
                  <li key={idx} className="flex items-start gap-3 text-slate-600">
                    <div className="mt-1.5 w-1.5 h-1.5 rounded-full bg-[#4f46e5] shrink-0"></div>
                    {req}
                  </li>
                ))}
              </ul>
            </div>
          </div>
        </div>

        {/* FOOTER ACTIONS */}
        <div className="p-8 bg-slate-50 border-t border-slate-100 flex items-center justify-between shrink-0">
          <div className="flex -space-x-3">
            {[1, 2, 3].map(i => (
              <img key={i} src={`https://i.pravatar.cc/150?u=${i}`} className="w-10 h-10 rounded-full border-4 border-white object-cover" />
            ))}
            <div className="w-10 h-10 rounded-full bg-slate-200 border-4 border-white flex items-center justify-center text-[11px] font-bold text-slate-500">
              +12
            </div>
            <span className="ml-6 text-[13px] text-slate-500 font-medium self-center">connections work here</span>
          </div>
          
          <div className="flex gap-3">
            <button 
              onClick={async () => {
                const analysis = await fetchSkillGap(job.id);
                if (analysis) {
                  alert("AI Skill Analysis:\n\n" + (analysis.missingSkills?.join(", ") || "You are a perfect match!"));
                }
              }}
              className="px-6 py-4 bg-white border-2 border-indigo-100 text-[#4f46e5] hover:bg-indigo-50 rounded-2xl font-bold transition-all flex items-center gap-2"
            >
              <Zap size={18} fill="currentColor" /> AI Analysis
            </button>
            <button 
              onClick={async () => {
                const draft = await draftCoverLetter(job.id);
                if (draft) {
                  alert("AI Drafted Cover Letter:\n\n" + (draft.content || draft));
                }
              }}
              className="px-6 py-4 bg-white border-2 border-indigo-100 text-[#4f46e5] hover:bg-indigo-50 rounded-2xl font-bold transition-all flex items-center gap-2"
            >
              <Plus size={18} /> AI Draft
            </button>
            <button className="px-8 py-4 bg-[#4f46e5] hover:bg-[#4338ca] text-white rounded-2xl font-bold transition-all shadow-lg shadow-indigo-500/20 active:scale-95 flex items-center gap-2">
              <Send size={18} /> Apply Now
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
