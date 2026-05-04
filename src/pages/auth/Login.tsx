import { useState, useEffect } from "react";
import { useForm } from "react-hook-form";
import { Link, useNavigate } from "react-router-dom";
import { useAuthStore, loginUser } from "../../store/useAuthStore";
import { useLanguageStore } from "../../store/useLanguageStore";


export default function Login() {
  const navigate = useNavigate();
  const isLoading = useAuthStore((state: any) => state.isLoading);
  const error = useAuthStore((state: any) => state.error);
  const { t } = useLanguageStore();


  const { register, handleSubmit, formState: { errors } } = useForm();

  const onSubmit = (data: any) => {
    // ВАЖНО: вызываем функцию логина и передаем данные и navigate
    loginUser(data, navigate);
  };

  const [serverStatus, setServerStatus] = useState<'checking' | 'online' | 'offline'>('checking');

  useEffect(() => {
    fetch('http://37.27.29.18:8001/api/Auth/login', { method: 'OPTIONS' })
      .then(() => setServerStatus('online'))
      .catch(() => setServerStatus('offline'));
  }, []);

  return (
    <div className="min-h-screen flex flex-col items-center justify-center bg-[#f0f2f5] p-4">
      <div className="w-full max-w-[400px] bg-white p-6 rounded-xl shadow-md border border-[#ced0d4]">
        
        <div className="mb-4 text-center">
          <span className={`text-xs px-2 py-1 rounded-full ${
            serverStatus === 'online' ? 'bg-green-100 text-green-700' : 
            serverStatus === 'offline' ? 'bg-red-100 text-red-700' : 
            'bg-gray-100 text-gray-700'
          }`}>
            Backend: {serverStatus === 'online' ? 'Online' : serverStatus === 'offline' ? 'Offline (Check Server)' : 'Checking...'}
          </span>
        </div>
        
        {error && (
          <div className="mb-4 p-3 bg-red-50 text-red-600 border border-red-200 rounded-lg text-sm text-center font-medium">
            {error}
          </div>
        )}

        <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
          <div>
            <input
              {...register("email", { required: t('emailRequired') })}
              type="email"
              placeholder={t('email')}
              className="w-full px-4 py-3 rounded-lg border border-gray-300 focus:outline-none focus:ring-2 focus:ring-blue-500 bg-[#f5f6f7]"
            />

            {errors.email && <p className="text-red-500 text-xs mt-1">{String(errors.email.message)}</p>}
          </div>

          <div>
            <input
              {...register("password", { required: t('passwordRequired') })}
              type="password"
              placeholder={t('password')}
              className="w-full px-4 py-3 rounded-lg border border-gray-300 focus:outline-none focus:ring-2 focus:ring-blue-500 bg-[#f5f6f7]"
            />

            {errors.password && <p className="text-red-500 text-xs mt-1">{String(errors.password.message)}</p>}
          </div>

          <button
            type="submit"
            disabled={isLoading}
            className="w-full bg-[#1877f2] hover:bg-[#166fe5] text-white font-bold py-3 rounded-lg transition-colors text-[20px] disabled:opacity-70"
          >
            {isLoading ? t('loggingIn') : t('login')}
          </button>

        </form>

        <div className="mt-6 border-t border-[#dadde1] pt-6 text-center">
          <Link to="/register">
            <button className="bg-[#42b72a] hover:bg-[#36a420] text-white font-bold py-3 px-6 rounded-lg transition-colors text-[17px]">
              {t('createNewAccount')}
            </button>
          </Link>
        </div>

      </div>
    </div>
  );
}