import { useEffect, useState } from "react";
import { 
  Search, Briefcase, Bell, MessageSquare, Bookmark, 
  MapPin, Filter, ChevronDown, Clock, Users,
  CheckCircle, Zap, LayoutGrid, List, Moon
} from "lucide-react";
import { Link } from "react-router-dom";
import { useJobStore, fetchJobs, searchJobs, fetchRecommendedJobs, type Job } from "../store/useJobStore";
import { useAuthStore } from "../store/useAuthStore";
import { useLanguageStore } from "../store/useLanguageStore";
import Header from "../components/Header";
import Sidebar from "../components/layout/Sidebar";
import JobDetailModal from "../components/jobs/JobDetailModal";
import { useThemeStore } from "../store/useThemeStore";


export default function Jobs() {
  const { jobs, recommendedJobs, isLoading } = useJobStore();
  const myUser = useAuthStore((state) => state.user);
  const { t } = useLanguageStore();
  const [searchQuery, setSearchQuery] = useState("");
  const [selectedJob, setSelectedJob] = useState<Job | null>(null);
  const theme = useThemeStore((state) => state.theme);
  const [isModalOpen, setIsModalOpen] = useState(false);


  useEffect(() => {
    fetchJobs();
    fetchRecommendedJobs();
  }, []);

  useEffect(() => {
    const delayDebounceFn = setTimeout(() => {
      if (searchQuery.trim()) {
        searchJobs(searchQuery);
      } else {
        fetchJobs();
      }
    }, 300);

    return () => clearTimeout(delayDebounceFn);
  }, [searchQuery]);

  const handleSearch = (e: React.FormEvent) => {
    e.preventDefault();
    searchJobs(searchQuery);
  };

  const getTimeAgo = (dateString: string) => {
    const date = new Date(dateString);
    const now = new Date();
    const diff = Math.abs(now.getTime() - date.getTime());
    const days = Math.floor(diff / (1000 * 60 * 60 * 24));
    if (days === 0) return "Today";
    return `${days} days ago`;
  };

  const getJobIcon = (id: number) => {
    const icons = [
      { icon: <LayoutGrid className="text-blue-600" size={24} />, bg: 'bg-blue-50' },
      { icon: <CheckCircle className="text-indigo-600" size={24} />, bg: 'bg-indigo-50' },
      { icon: <Zap className="text-orange-600" size={24} />, bg: 'bg-orange-50' },
      { icon: <Briefcase className="text-purple-600" size={24} />, bg: 'bg-purple-50' }
    ];
    return icons[id % icons.length];
  };

  return (
    <div className={`min-h-screen font-sans transition-colors duration-300 ${
      theme === 'dark' ? 'bg-[#18191a] text-[#e4e6eb]' : 'bg-[#f0f2f5] text-[#050505]'
    }`}>
      <Header />
      
      <div className="max-w-[1600px] mx-auto pt-[80px] px-6 pb-20">
        <div className="flex justify-center gap-8">
          
          <Sidebar activeTab="jobs" />

          {/* MAIN CONTENT */}
          <main className="flex-1 max-w-[800px] space-y-8">
            <div className="flex items-center justify-between">
              <div>
                <h1 className={`text-[28px] font-black tracking-tight ${theme === 'dark' ? 'text-white' : 'text-slate-900'}`}>Jobs for you</h1>
                <p className={`${theme === 'dark' ? 'text-gray-400' : 'text-slate-400'} text-[15px]`}>Based on your profile and search history</p>
              </div>
              <button className={`flex items-center gap-2 px-5 py-2.5 rounded-2xl border font-bold text-[14px] transition-all ${
                theme === 'dark' ? 'bg-[#242526] border-[#3e4042] text-white hover:bg-[#3a3b3c]' : 'bg-white border-slate-200 text-slate-600 hover:shadow-md'
              }`}>
                <Filter size={18} /> Filter
              </button>
            </div>

            {/* AI RECOMMENDED JOBS (NEW SECTION) */}
            {recommendedJobs.length > 0 && (
              <div className="space-y-4">
                <div className="flex items-center gap-2 text-[#1877f2]">
                  <Zap size={20} fill="currentColor" />
                  <h2 className="text-[18px] font-black tracking-tight uppercase">AI Match: Recommended for you</h2>
                </div>
                <div className="flex gap-4 overflow-x-auto pb-4 scrollbar-hide">
                  {recommendedJobs.map((job) => (
                    <div 
                      key={job.id} 
                      onClick={() => {
                        setSelectedJob(job);
                        setIsModalOpen(true);
                      }}
                      className="w-[280px] shrink-0 bg-gradient-to-br from-indigo-600 to-blue-700 rounded-[24px] p-6 text-white cursor-pointer hover:scale-[1.02] transition-all shadow-xl shadow-blue-500/20"
                    >
                      <div className="bg-white/20 w-12 h-12 rounded-xl flex items-center justify-center mb-4 backdrop-blur-md">
                        <Briefcase size={24} />
                      </div>
                      <h3 className="font-bold text-[17px] mb-1 line-clamp-1">{job.title}</h3>
                      <p className="text-white/80 text-[14px] mb-4">{job.organization?.name || "Global Systems"}</p>
                      <div className="flex items-center justify-between">
                        <span className="text-[12px] bg-white/20 px-2 py-1 rounded-md font-bold">98% Match</span>
                        <span className="text-[12px] font-medium opacity-80">{job.location}</span>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {/* SEARCH BAR (Optional addition to match context) */}
            <form onSubmit={handleSearch} className="relative group">
              <Search className="absolute left-4 top-3.5 text-slate-300 group-focus-within:text-[#1877f2] transition-colors" size={20} />
              <input 
                type="text" 
                placeholder="Search by job title, keyword or company..." 
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className={`w-full border-2 border-transparent focus:border-[#1877f2]/10 pl-12 pr-4 py-3.5 rounded-3xl outline-none shadow-sm text-[16px] transition-all ${
                  theme === 'dark' ? 'bg-[#242526] text-white' : 'bg-white'
                }`}
              />
            </form>

            <div className="space-y-4">
              {isLoading ? (
                <div className="space-y-4">
                  {[1, 2, 3].map(i => (
                    <div key={i} className={`h-40 rounded-[32px] animate-pulse border shadow-sm ${theme === 'dark' ? 'bg-[#242526] border-[#3e4042]' : 'bg-white border-slate-50'}`}></div>
                  ))}
                </div>
              ) : jobs.length === 0 ? (
                <div className={`rounded-[32px] p-20 text-center border ${theme === 'dark' ? 'bg-[#242526] border-[#3e4042]' : 'bg-white border-slate-100'}`}>
                  <Briefcase size={64} className="mx-auto mb-6 text-slate-100" />
                  <h3 className="text-xl font-bold text-slate-400">No jobs found</h3>
                </div>
              ) : (
                jobs.map((job) => {
                  const iconStyle = getJobIcon(job.id);
                  return (
                    <div key={job.id} className={`rounded-[32px] p-8 border shadow-sm transition-all group relative overflow-hidden ${
                      theme === 'dark' ? 'bg-[#242526] border-[#3e4042] hover:shadow-indigo-500/10' : 'bg-white border-slate-100 hover:shadow-xl hover:shadow-indigo-500/5'
                    }`}>
                      <div className="flex gap-6">
                        <div className={`w-16 h-16 rounded-2xl flex items-center justify-center shrink-0 ${
                          theme === 'dark' ? 'bg-[#3a3b3c]' : iconStyle.bg
                        }`}>
                          {iconStyle.icon}
                        </div>
                        <div className="flex-1 min-w-0">
                          <div className="flex justify-between items-start">
                            <div>
                              <h2 className="text-[20px] font-bold text-[#1877f2] mb-1 group-hover:underline cursor-pointer">
                                {job.title}
                              </h2>
                              <p className={`font-bold mb-4 ${theme === 'dark' ? 'text-gray-300' : 'text-slate-700'}`}>{job.organization?.name || "Global Systems"}</p>
                            </div>
                            <button className="text-slate-300 hover:text-[#1877f2] transition-colors">
                              <Bookmark size={24} />
                            </button>
                          </div>
                          
                          <div className="flex flex-wrap gap-x-6 gap-y-2 text-slate-400 text-[14px]">
                            <div className="flex items-center gap-1.5">
                              <MapPin size={16} /> {job.location || "Remote"}
                            </div>
                            <div className="flex items-center gap-1.5">
                              <Clock size={16} /> {job.employmentType || "Full-time"} • {job.salary || "$120k - $160k"}
                            </div>
                            <div className="flex items-center gap-1.5 text-emerald-500 font-bold">
                              <Zap size={16} fill="currentColor" /> Actively recruiting
                            </div>
                          </div>
                        </div>
                      </div>

                      <div className={`mt-8 pt-6 border-t flex items-center justify-between ${theme === 'dark' ? 'border-[#3e4042]' : 'border-slate-50'}`}>
                        <div className={`text-[13px] font-medium ${theme === 'dark' ? 'text-gray-500' : 'text-slate-400'}`}>
                          {getTimeAgo(job.createdAt)} • <span className={`${theme === 'dark' ? 'text-white' : 'text-slate-900'} font-bold`}>45 applicants</span>
                        </div>
                        <button 
                          onClick={() => {
                            setSelectedJob(job);
                            setIsModalOpen(true);
                          }}
                          className="bg-[#1877f2] hover:bg-[#166fe5] text-white px-8 py-3 rounded-2xl font-bold transition-all shadow-lg shadow-blue-500/20 active:scale-95"
                        >
                          View Details
                        </button>
                      </div>

                    </div>
                  );
                })
              )}
            </div>

            <div className="text-center pt-8">
              <button className="text-[#1877f2] font-bold flex items-center gap-2 mx-auto hover:underline">
                Show more jobs <ChevronDown size={20} />
              </button>
            </div>
          </main>
        </div>
      </div>

      <JobDetailModal 
        isOpen={isModalOpen} 
        onClose={() => setIsModalOpen(false)} 
        job={selectedJob} 
      />

      <footer className={`py-12 border-t text-center text-[13px] ${theme === 'dark' ? 'border-[#3e4042] text-gray-500' : 'border-slate-100 text-slate-400'}`}>
        © 2026 AI-JOB Platform. All rights reserved.
      </footer>
    </div>
  );
}
