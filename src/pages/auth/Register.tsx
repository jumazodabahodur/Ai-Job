import { useForm } from "react-hook-form";
import { Link, useNavigate } from "react-router-dom";
import { useAuthStore, registerUser } from "../../store/useAuthStore";
import { useLanguageStore } from "../../store/useLanguageStore";


export default function Register() {
  const navigate = useNavigate();
  
  // Получаем состояние из Zustand (добавил :any для Typescript)
  const isLoading = useAuthStore((state: any) => state.isLoading);
  const error = useAuthStore((state: any) => state.error);
  const { t } = useLanguageStore();


  const { register, handleSubmit, watch, formState: { errors } } = useForm();

  // Следим за паролем для подтверждения
  const password = watch("password", "");

  const onSubmit = (data: any) => {
    // Формируем объект строго по твоей схеме RegisterDto из Swagger!
    const payload = {
      fullName: data.fullName,
      email: data.email,
      phoneNumber: data.phoneNumber || "", 
      password: data.password
    };
    
    // Вызываем чистую функцию регистрации
    registerUser(payload, navigate);
  };

  return (
    <div className="min-h-screen flex flex-col items-center justify-center bg-[#f0f2f5] p-4 font-sans text-[#050505]">
      <div className="mb-6 text-center">
        <h1 className="text-[32px] font-black text-[#1877f2] tracking-tighter">ConnectPlus</h1>
        <p className="text-[17px] font-semibold text-[#1c1e21] mt-1">{t('createNewAccount')}</p>
      </div>


      <div className="w-full max-w-[420px] bg-white p-6 rounded-xl shadow-md border border-[#ced0d4]">
        
        {/* Вывод ошибки с сервера */}
        {error && (
          <div className="mb-4 p-3 bg-red-50 text-red-600 border border-red-200 rounded-lg text-sm text-center font-medium">
            {error}
          </div>
        )}

        <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
          
          {/* Полное имя (fullName - Обязательно по Swagger) */}
          <div>
            <input
              {...register("fullName", { required: t('fullNameRequired') })}
              type="text"
              placeholder={t('fullName')}
              className="w-full px-4 py-3 rounded-lg border border-gray-300 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500 bg-[#f5f6f7] text-[15px]"
            />
            {errors.fullName && <p className="text-red-500 text-xs mt-1">{String(errors.fullName.message)}</p>}
          </div>


          {/* Email (email - Обязательно по Swagger) */}
          <div>
            <input
              {...register("email", { 
                required: t('emailRequired'),
                pattern: { value: /^[A-Z0-9._%+-]+@[A-Z0-9.-]+\.[A-Z]{2,}$/i, message: t('emailInvalid') }
              })}
              type="email"
              placeholder={t('email')}
              className="w-full px-4 py-3 rounded-lg border border-gray-300 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500 bg-[#f5f6f7] text-[15px]"
            />
            {errors.email && <p className="text-red-500 text-xs mt-1">{String(errors.email.message)}</p>}
          </div>


          {/* Номер телефона (phoneNumber - Опционально по Swagger) */}
          <div>
            <input
              {...register("phoneNumber")}
              type="tel"
              placeholder={t('phoneNumberOptional')}
              className="w-full px-4 py-3 rounded-lg border border-gray-300 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500 bg-[#f5f6f7] text-[15px]"
            />
          </div>


          {/* Пароль (password - Обязательно, minLength: 6) */}
          <div>
            <input
              {...register("password", { 
                required: t('passwordRequired'),
                minLength: { value: 6, message: t('passwordMinLength') }
              })}
              type="password"
              placeholder={t('newPassword')}
              className="w-full px-4 py-3 rounded-lg border border-gray-300 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500 bg-[#f5f6f7] text-[15px]"
            />
            {errors.password && <p className="text-red-500 text-xs mt-1">{String(errors.password.message)}</p>}
          </div>


          {/* Подтверждение пароля (только для проверки на фронтенде) */}
          <div>
            <input
              {...register("confirmPassword", { 
                required: t('confirmPasswordRequired'),
                validate: value => value === password || t('passwordsDoNotMatch')
              })}
              type="password"
              placeholder={t('confirmPassword')}
              className="w-full px-4 py-3 rounded-lg border border-gray-300 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500 bg-[#f5f6f7] text-[15px]"
            />
            {errors.confirmPassword && <p className="text-red-500 text-xs mt-1">{String(errors.confirmPassword.message)}</p>}
          </div>


          <p className="text-[11px] text-[#777] leading-tight">
            {t('termsNote')}
          </p>


          <button
            type="submit"
            disabled={isLoading}
            className="w-full bg-[#00a400] hover:bg-[#008d00] text-white font-bold py-3 rounded-lg transition-colors text-[17px] mt-2 disabled:opacity-70 shadow-sm"
          >
            {isLoading ? t('signingUp') : t('signUp')}
          </button>

        </form>

        <div className="mt-5 text-center">
          <Link to="/login" className="text-[#1877f2] text-sm hover:underline font-semibold">
            {t('alreadyHaveAccount')}
          </Link>
        </div>

      </div>
    </div>
  );
}