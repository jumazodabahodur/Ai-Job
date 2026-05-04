import { useState } from "react";
import { Moon, Sun, Monitor, Bell, Shield, User, Globe, HelpCircle } from "lucide-react";
import Header from "../../components/Header";
import Sidebar from "../../components/layout/Sidebar";
import { useThemeStore } from "../../store/useThemeStore";
import { useLanguageStore } from "../../store/useLanguageStore";

export default function Settings() {
  const { theme, setTheme, toggleTheme } = useThemeStore();
  const { t } = useLanguageStore();

  const settingsSections = [
    { id: 'account', label: 'Account Settings', icon: <User size={20} /> },
    { id: 'notifications', label: 'Notifications', icon: <Bell size={20} /> },
    { id: 'privacy', label: 'Privacy & Safety', icon: <Shield size={20} /> },
    { id: 'language', label: 'Language', icon: <Globe size={20} /> },
    { id: 'help', label: 'Help & Support', icon: <HelpCircle size={20} /> },
  ];

  return (
    <div className={`min-h-screen ${theme === 'dark' ? 'bg-[#18191a] text-white' : 'bg-[#f0f2f5] text-[#050505]'} transition-colors duration-300 font-sans`}>
      <Header />
      
      <div className="pt-[76px] flex justify-center max-w-[1600px] mx-auto px-4">
        {/* Sidebar */}
        <div className="hidden xl:block">
          <Sidebar activeTab="settings" />
        </div>

        {/* Main Content */}
        <main className="flex-1 max-w-[800px] md:ml-6 py-6">
          <div className={`${theme === 'dark' ? 'bg-[#242526] border-[#3e4042]' : 'bg-white border-slate-200'} rounded-xl shadow-sm border overflow-hidden`}>
            <div className={`p-6 border-b ${theme === 'dark' ? 'border-[#3e4042]' : 'border-gray-100'}`}>
              <h1 className="text-2xl font-bold">{t('settings')}</h1>
              <p className={`text-[15px] ${theme === 'dark' ? 'text-gray-400' : 'text-gray-500'} mt-1`}>Manage your account settings and preferences.</p>
            </div>

            <div className="p-6 space-y-8">
              {/* Appearance Section */}
              <section className="space-y-4">
                <div className="flex items-center gap-2 mb-2">
                  <Monitor size={20} className="text-[#1877f2]" />
                  <h2 className="text-lg font-bold">Appearance</h2>
                </div>
                
                <div className={`${theme === 'dark' ? 'bg-[#3a3b3c]' : 'bg-gray-50'} p-4 rounded-xl space-y-4`}>
                  <div className="flex items-center justify-between">
                    <div>
                      <p className="font-semibold">Theme Mode</p>
                      <p className={`text-sm ${theme === 'dark' ? 'text-gray-400' : 'text-gray-500'}`}>Customize how your interface looks.</p>
                    </div>
                  </div>

                  <div className="grid grid-cols-2 gap-4">
                    <button 
                      onClick={() => setTheme('light')}
                      className={`flex flex-col items-center gap-3 p-4 rounded-xl border-2 transition-all ${theme === 'light' ? 'border-[#1877f2] bg-[#e7f3ff] text-[#1877f2]' : 'border-transparent bg-white dark:bg-[#242526] hover:bg-gray-100 dark:hover:bg-[#4e4f50]'}`}
                    >
                      <Sun size={24} />
                      <span className="font-bold">Light Mode</span>
                    </button>
                    
                    <button 
                      onClick={() => setTheme('dark')}
                      className={`flex flex-col items-center gap-3 p-4 rounded-xl border-2 transition-all ${theme === 'dark' ? 'border-[#1877f2] bg-[#1877f2]/10 text-[#1877f2]' : 'border-transparent bg-white dark:bg-[#242526] hover:bg-gray-100 dark:hover:bg-[#4e4f50]'}`}
                    >
                      <Moon size={24} />
                      <span className="font-bold">Dark Mode</span>
                    </button>
                  </div>
                </div>
              </section>

              {/* Other Settings Placeholder */}
              <div className="space-y-1">
                {settingsSections.map(section => (
                  <button 
                    key={section.id}
                    className={`w-full flex items-center justify-between p-4 rounded-xl hover:bg-gray-100 dark:hover:bg-[#3a3b3c] transition-all group`}
                  >
                    <div className="flex items-center gap-3">
                      <div className={`p-2 rounded-full ${theme === 'dark' ? 'bg-[#3a3b3c] text-white' : 'bg-gray-100 text-gray-600'} group-hover:bg-[#1877f2] group-hover:text-white transition-colors`}>
                        {section.icon}
                      </div>
                      <span className="font-semibold">{section.label}</span>
                    </div>
                    <div className="text-gray-400">
                      <HelpCircle size={16} />
                    </div>
                  </button>
                ))}
              </div>
            </div>

            <div className={`p-6 ${theme === 'dark' ? 'bg-[#1c1e21]' : 'bg-gray-50'} border-t ${theme === 'dark' ? 'border-[#3e4042]' : 'border-gray-100'} flex items-center justify-between`}>
              <p className="text-sm text-gray-500">Last updated: May 2026</p>
              <button className="bg-[#1877f2] hover:bg-[#166fe5] text-white px-6 py-2 rounded-lg font-bold transition-all shadow-md">
                Save Changes
              </button>
            </div>
          </div>
        </main>
      </div>
    </div>
  );
}
