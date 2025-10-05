export type Language = 'en' | 'es';

interface Translations {
  [key: string]: {
    en: string;
    es: string;
  };
}

const translations: Translations = {
  'app.title': {
    en: 'EasyBaby',
    es: 'EasyBaby',
  },
  'app.tagline': {
    en: 'Your private feeding tracker',
    es: 'Tu rastreador privado de alimentación',
  },
  'auth.signIn': {
    en: 'Sign In',
    es: 'Iniciar Sesión',
  },
  'auth.signUp': {
    en: 'Sign Up',
    es: 'Registrarse',
  },
  'auth.email': {
    en: 'Email',
    es: 'Correo Electrónico',
  },
  'auth.password': {
    en: 'Password',
    es: 'Contraseña',
  },
  'auth.forgotPassword': {
    en: 'Forgot password?',
    es: '¿Olvidaste tu contraseña?',
  },
  'feed.startFeed': {
    en: 'Start Feed',
    es: 'Iniciar Alimentación',
  },
  'feed.endFeed': {
    en: 'End Feed',
    es: 'Terminar Alimentación',
  },
  'feed.recentFeeds': {
    en: 'Recent Feeds',
    es: 'Alimentaciones Recientes',
  },
  'feed.notes': {
    en: 'Notes',
    es: 'Notas',
  },
  'feed.duration': {
    en: 'Duration',
    es: 'Duración',
  },
  'settings.title': {
    en: 'Settings',
    es: 'Configuración',
  },
  'settings.exportData': {
    en: 'Export Data',
    es: 'Exportar Datos',
  },
  'settings.deleteAllData': {
    en: 'Delete All Data',
    es: 'Eliminar Todos los Datos',
  },
  'settings.signOut': {
    en: 'Sign Out',
    es: 'Cerrar Sesión',
  },
  'premium.upgrade': {
    en: 'Upgrade to Premium',
    es: 'Actualizar a Premium',
  },
  'premium.analytics': {
    en: 'Analytics',
    es: 'Análisis',
  },
  'baby.addBaby': {
    en: 'Add Baby',
    es: 'Agregar Bebé',
  },
  'baby.babyName': {
    en: 'Baby Name',
    es: 'Nombre del Bebé',
  },
};

let currentLanguage: Language = 'en';

export function setLanguage(lang: Language): void {
  currentLanguage = lang;
  localStorage.setItem('app_language', lang);
  document.documentElement.lang = lang;
}

export function getLanguage(): Language {
  const stored = localStorage.getItem('app_language') as Language;
  if (stored && (stored === 'en' || stored === 'es')) {
    return stored;
  }

  const browserLang = navigator.language.split('-')[0];
  return browserLang === 'es' ? 'es' : 'en';
}

export function t(key: string): string {
  const translation = translations[key];
  if (!translation) {
    console.warn(`Missing translation for key: ${key}`);
    return key;
  }
  return translation[currentLanguage] || translation.en;
}

export function formatDateTime(date: Date | string, locale?: string): string {
  const dateObj = typeof date === 'string' ? new Date(date) : date;
  const lang = locale || currentLanguage;

  return dateObj.toLocaleString(lang === 'es' ? 'es-ES' : 'en-US', {
    year: 'numeric',
    month: 'short',
    day: 'numeric',
    hour: 'numeric',
    minute: '2-digit',
    hour12: lang === 'en',
  });
}

export function formatDate(date: Date | string, locale?: string): string {
  const dateObj = typeof date === 'string' ? new Date(date) : date;
  const lang = locale || currentLanguage;

  return dateObj.toLocaleDateString(lang === 'es' ? 'es-ES' : 'en-US', {
    year: 'numeric',
    month: 'short',
    day: 'numeric',
  });
}

export function formatTime(date: Date | string, locale?: string): string {
  const dateObj = typeof date === 'string' ? new Date(date) : date;
  const lang = locale || currentLanguage;

  return dateObj.toLocaleTimeString(lang === 'es' ? 'es-ES' : 'en-US', {
    hour: 'numeric',
    minute: '2-digit',
    hour12: lang === 'en',
  });
}

export function initializeI18n(): void {
  const lang = getLanguage();
  setLanguage(lang);
}
