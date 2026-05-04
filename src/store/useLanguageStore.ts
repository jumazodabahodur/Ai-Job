import { create } from 'zustand';

type Language = 'en' | 'ru' | 'tj';

interface Translation {
  [key: string]: {
    en: string;
    ru: string;
    tj: string;
  };
}

export const translations: Translation = {
  // Common
  home: { en: 'Home', ru: 'Главная', tj: 'Асосӣ' },
  messages: { en: 'Messages', ru: 'Сообщения', tj: 'Паёмҳо' },
  notifications: { en: 'Notifications', ru: 'Уведомления', tj: 'Огоҳиҳо' },
  search: { en: 'Search', ru: 'Поиск', tj: 'Ҷустуҷӯ' },
  logout: { en: 'Logout', ru: 'Выйти', tj: 'Баромад' },
  profile: { en: 'Profile', ru: 'Профиль', tj: 'Профил' },
  settings: { en: 'Settings', ru: 'Настройки', tj: 'Танзимот' },
  saved: { en: 'Saved', ru: 'Сохраненные', tj: 'Захирашуда' },
  events: { en: 'Events', ru: 'События', tj: 'Чорабиниҳо' },
  createPost: { en: 'Create Post', ru: 'Создать пост', tj: 'Эҷоди пост' },
  confirmLogout: { en: 'Confirm Logout', ru: 'Подтвердите выход', tj: 'Тасдиқи баромад' },
  logoutWarning: { en: 'Are you sure you want to log out?', ru: 'Вы уверены, что хотите выйти?', tj: 'Оё шумо мутмаин ҳастед, ки мехоҳед бароед?' },
  cancel: { en: 'Cancel', ru: 'Отмена', tj: 'Лағв' },
  yesLogout: { en: 'Yes, Log out', ru: 'Да, выйти', tj: 'Бале, баромадан' },
  // Messages
  searchMessenger: { en: 'Search Messenger', ru: 'Поиск в Messenger', tj: 'Ҷустуҷӯ дар Messenger' },
  activeNow: { en: 'Active now', ru: 'В сети', tj: 'Дар шабака' },
  viewProfile: { en: 'View Profile', ru: 'Посмотреть профиль', tj: 'Дидани профил' },
  typeMessage: { en: 'Type a message...', ru: 'Напишите сообщение...', tj: 'Паём нависед...' },
  // Profile
  follow: { en: 'Follow', ru: 'Подписаться', tj: 'Обуна шудан' },
  following: { en: 'Following', ru: 'Вы подписаны', tj: 'Обуна шудед' },
  followers: { en: 'followers', ru: 'подписчиков', tj: 'обуначиён' },
  followingCount: { en: 'following', ru: 'подписок', tj: 'обунаҳо' },
  editProfile: { en: 'Edit Profile', ru: 'Редактировать', tj: 'Вироиш' },
  addToStory: { en: 'Add to Story', ru: 'Добавить в сторис', tj: 'Ба сторис илова кунед' },
  newsFeed: { en: 'News Feed', ru: 'Лента новостей', tj: 'Навори хабарҳо' },
  friends: { en: 'Friends', ru: 'Друзья', tj: 'Дӯстон' },
  memories: { en: 'Memories', ru: 'Воспоминания', tj: 'Хотираҳо' },
  savedPosts: { en: 'Saved Posts', ru: 'Сохраненные', tj: 'Захирашудаҳо' },
  whatsOnYourMind: { en: "What's on your mind?", ru: "Что у вас нового?", tj: "Дар фикри чӣ ҳастед?" },
  photo: { en: 'Photo', ru: 'Фото', tj: 'Акс' },
  feeling: { en: 'Feeling', ru: 'Чувства', tj: 'Эҳсосот' },
  loadingPosts: { en: 'Loading posts...', ru: 'Загрузка постов...', tj: 'Боргирии постҳо...' },
  noPostsYet: { en: 'No posts yet.', ru: 'Постов пока нет.', tj: 'Ҳанӯз пост нест.' },
  seeMorePosts: { en: 'See More Posts', ru: 'Показать еще', tj: 'Дидани постҳои бештар' },
  contacts: { en: 'Contacts', ru: 'Контакты', tj: 'Тамосҳо' },
  intro: { en: 'Intro', ru: 'О себе', tj: 'Дар бора' },
  skills: { en: 'Skills', ru: 'Навыки', tj: 'Маҳоратҳо' },
  searchSkills: { en: 'Search skills...', ru: 'Поиск навыков...', tj: 'Ҷустуҷӯи маҳоратҳо...' },
  photos: { en: 'Photos', ru: 'Фотографии', tj: 'Аксҳо' },
  seeAllPhotos: { en: 'See all photos', ru: 'Все фото', tj: 'Ҳамаи аксҳо' },
  seeAllFriends: { en: 'See all friends', ru: 'Все друзья', tj: 'Ҳамаи дӯстон' },
  showMore: { en: 'Show More', ru: 'Показать больше', tj: 'Бештар нишон диҳед' },
  timeline: { en: 'Timeline', ru: 'Лента', tj: 'Хатти вақт' },
  about: { en: 'About', ru: 'О себе', tj: 'Дар бора' },
  more: { en: 'More', ru: 'Ещё', tj: 'Бештар' },
  liveVideo: { en: 'Live Video', ru: 'Прямой эфир', tj: 'Видеои зинда' },
  filters: { en: 'Filters', ru: 'Фильтры', tj: 'Филтрҳо' },
  posts: { en: 'Posts', ru: 'Посты', tj: 'Постҳо' },
  like: { en: 'Like', ru: 'Нравится', tj: 'Маъқул' },
  comment: { en: 'Comment', ru: 'Комментировать', tj: 'Шарҳ' },
  share: { en: 'Share', ru: 'Поделиться', tj: 'Мубодила' },
  login: { en: 'Login', ru: 'Вход', tj: 'Вуруд' },
  email: { en: 'Email', ru: 'Электронная почта', tj: 'Почтаи электронӣ' },
  password: { en: 'Password', ru: 'Пароль', tj: 'Рамз' },
  save: { en: 'Save', ru: 'Сохранить', tj: 'Захира' },
  loadingComments: { en: 'Loading comments...', ru: 'Загрузка комментариев...', tj: 'Боргирии шарҳҳо...' },
  noCommentsYet: { en: 'No comments yet. Be the first!', ru: 'Комментариев пока нет. Будьте первым!', tj: 'Ҳанӯз шарҳ нест. Аввалин бошед!' },
  writeAComment: { en: 'Write a comment...', ru: 'Напишите комментарий...', tj: 'Шарҳ нависед...' },
  justNow: { en: 'Just now', ru: 'Только что', tj: 'Ҳозир' },
  commentsCount: { en: 'comments', ru: 'комментариев', tj: 'шарҳҳо' },
  sharesCount: { en: 'shares', ru: 'репостов', tj: 'репостҳо' },
  editCoverPhoto: { en: 'Edit Cover Photo', ru: 'Сменить обложку', tj: 'Вироиши акси рӯйпӯш' },
  public: { en: 'Public', ru: 'Для всех', tj: 'Оммавӣ' },
  addPhoto: { en: 'Add Photo', ru: 'Добавить фото', tj: 'Акс илова кунед' },
  post: { en: 'Post', ru: 'Опубликовать', tj: 'Пост кардан' },
  emailRequired: { en: 'Email is required', ru: 'Введите email', tj: 'Почтаи электронӣ лозим аст' },
  passwordRequired: { en: 'Password is required', ru: 'Введите пароль', tj: 'Рамз лозим аст' },
  loggingIn: { en: 'Logging in...', ru: 'Вход...', tj: 'Вуруд...' },
  createNewAccount: { en: 'Create new account', ru: 'Создать новый аккаунт', tj: 'Эҷоди ҳисоби нав' },
  fullName: { en: 'Full Name', ru: 'Полное имя', tj: 'Ному насаб' },
  fullNameRequired: { en: 'Full name is required', ru: 'Введите ваше полное имя', tj: 'Ному насаб лозим аст' },
  emailInvalid: { en: 'Invalid email format', ru: 'Неверный формат email', tj: 'Формати нодурусти почта' },
  phoneNumberOptional: { en: 'Phone number (optional)', ru: 'Номер телефона (опционально)', tj: 'Рақами телефон (ихтиёрӣ)' },
  newPassword: { en: 'New password', ru: 'Новый пароль', tj: 'Рамзи нав' },
  passwordMinLength: { en: 'Password must be at least 6 characters', ru: 'Пароль должен быть минимум 6 символов', tj: 'Рамз бояд камаш 6 аломат бошад' },
  confirmPassword: { en: 'Confirm password', ru: 'Подтвердите пароль', tj: 'Тасдиқи рамз' },
  confirmPasswordRequired: { en: 'Confirm your password', ru: 'Подтвердите пароль', tj: 'Рамзро тасдиқ кунед' },
  passwordsDoNotMatch: { en: 'Passwords do not match', ru: 'Пароли не совпадают', tj: 'Рамзҳо мувофиқат намекунанд' },
  signUp: { en: 'Sign Up', ru: 'Регистрация', tj: 'Бақайдгирӣ' },
  signingUp: { en: 'Signing up...', ru: 'Регистрация...', tj: 'Бақайдгирӣ...' },
  alreadyHaveAccount: { en: 'Already have an account? Log in', ru: 'Уже есть аккаунт? Войти', tj: 'Ҳисоб доред? Вуруд' },
  termsNote: { en: 'People who use our service may have uploaded your contact information to ConnectPlus. By clicking Sign Up, you agree to our Terms.', ru: 'Люди, использующие наш сервис, могли загрузить вашу контактную информацию. Нажимая «Зарегистрироваться», вы соглашаетесь с нашими Условиями.', tj: 'Одамоне, ки аз хидмати мо истифода мебаранд, метавонанд маълумоти тамоси шуморо ба ConnectPlus бор карда бошанд. Бо клик кардани Бақайдгирӣ, шумо ба Шартҳои мо розӣ мешавед.' },
  savedItems: { en: 'Saved Items', ru: 'Сохраненные', tj: 'Захирашудаҳо' },
  loadingSavedItems: { en: 'Loading your saved items...', ru: 'Загрузка сохраненных...', tj: 'Боргирии захирашудаҳо...' },
  noSavedItemsYet: { en: 'No saved items yet', ru: 'Сохраненных элементов пока нет', tj: 'Ҳанӯз чизи захирашуда нест' },
  saveItemsHelp: { en: 'Items you save will appear here for easy access.', ru: 'Сохраненные элементы появятся здесь для быстрого доступа.', tj: 'Чизҳои захиракардаи шумо дар ин ҷо пайдо мешаванд.' },
  groups: { en: 'Groups', ru: 'Группы', tj: 'Гурӯҳҳо' },
  marketplace: { en: 'Marketplace', ru: 'Маркетплейс', tj: 'Бозор' },
  all: { en: 'All', ru: 'Все', tj: 'Ҳама' },
  articles: { en: 'Articles', ru: 'Статьи', tj: 'Мақолаҳо' },
  products: { en: 'Products', ru: 'Продукты', tj: 'Маҳсулот' },
  videos: { en: 'Videos', ru: 'Видео', tj: 'Видеоҳо' },
  newChat: { en: 'New Message', ru: 'Новое сообщение', tj: 'Паёми нав' },
  searchUsers: { en: 'Search users...', ru: 'Поиск пользователей...', tj: 'Ҷустуҷӯи корбарон...' },
  startChat: { en: 'Start Chat', ru: 'Начать чат', tj: 'Оғози чат' },
  posting: { en: 'Posting', ru: 'Публикация', tj: 'Дар ҳоли нашр' },
};








interface LanguageState {
  language: Language;
  setLanguage: (lang: Language) => void;
  t: (key: string) => string;
}

export const useLanguageStore = create<LanguageState>()((set, get) => ({
  language: (localStorage.getItem('language') as Language) || 'en',
  setLanguage: (lang: Language) => {
    localStorage.setItem('language', lang);
    set({ language: lang });
  },
  t: (key: string) => {
    const { language } = get();
    return translations[key] ? translations[key][language] : key;
  },
}));
