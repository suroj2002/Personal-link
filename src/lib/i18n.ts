/**
 * Ko'p tillilik (i18n) tizimi: O'zbekcha (uz), Ruscha (ru), Inglizcha (en).
 * Ham Server Componentlarda, ham Client Componentlarda ishlatiladi.
 */

export type Locale = "uz" | "ru" | "en";

export const DEFAULT_LOCALE: Locale = "uz";

export const LOCALES: { id: Locale; short: string; label: string }[] = [
  { id: "uz", short: "UZ", label: "O'zbekcha" },
  { id: "ru", short: "RU", label: "Русский" },
  { id: "en", short: "EN", label: "English" },
];

export type LocalizedText = Record<Locale, string>;
export type TextValue = string | Partial<LocalizedText>;

export function isLocale(value: string | undefined | null): value is Locale {
  return value === "uz" || value === "ru" || value === "en";
}

/** Eski oddiy string yoki to'liq bo'lmagan obyektni { uz, ru, en } ga keltiradi */
export function normalizeText(value?: TextValue): LocalizedText {
  if (typeof value === "string") {
    return { uz: value, ru: "", en: "" };
  }
  return {
    uz: typeof value?.uz === "string" ? value.uz : "",
    ru: typeof value?.ru === "string" ? value.ru : "",
    en: typeof value?.en === "string" ? value.en : "",
  };
}

/** Joriy tildagi matnni oladi; bo'sh bo'lsa boshqa to'ldirilgan tilga qaytadi */
export function pickText(value: TextValue | undefined, locale: Locale): string {
  if (!value) return "";
  if (typeof value === "string") return value;
  const order: Locale[] = [locale, "uz", "en", "ru"];
  for (const l of order) {
    const text = value[l]?.trim();
    if (text) return text;
  }
  return "";
}

export function sanitizeLocalized(value: TextValue | undefined, fallbackUz = ""): LocalizedText {
  const norm = normalizeText(value);
  return {
    uz: norm.uz.trim() || fallbackUz,
    ru: norm.ru.trim(),
    en: norm.en.trim(),
  };
}

export type ResolvedSlide =
  | { kind: "html"; html: string; slideLocale: Locale }
  | { kind: "url"; url: string; slideLocale: Locale };

/**
 * Tanlangan tilga mos slaydni qaytaradi:
 * avval joriy tilning slideHtml / embedUrl ini qidiradi, bo'lmasa boshqa to'ldirilgan tilga qaytadi.
 */
export function pickSlide(
  slideHtml: TextValue | undefined,
  embedUrl: TextValue | undefined,
  locale: Locale,
): ResolvedSlide | null {
  const htmlMap = slideHtml ? normalizeText(slideHtml) : null;
  const urlMap = embedUrl ? normalizeText(embedUrl) : null;
  const order: Locale[] = [locale, "uz", "en", "ru"];

  for (const l of order) {
    const html = htmlMap?.[l]?.trim();
    if (html) return { kind: "html", html, slideLocale: l };
    const url = urlMap?.[l]?.trim();
    if (url) return { kind: "url", url, slideLocale: l };
  }
  return null;
}

/* ============================================================
 *  Interfeys lug'ati (Asosiy sahifa + Admin Panel)
 * ============================================================ */

export interface Dictionary {
  common: {
    share: string;
    shareTitle: string;
    shareDesc: string;
    copy: string;
    copied: string;
    nativeShare: string;
    close: string;
    lightMode: string;
    darkMode: string;
    switchToLight: string;
    switchToDark: string;
  };
  home: {
    defaultStatus: string;
    techStack: string;
    servicesAndProjects: string;
    viewProject: string;
    projectsLabel: string;
    estimatedPrice: string;
    rightsReserved: string;
    adminLink: string;
    socialsNav: string;
    linksNav: string;
  };
  showcase: {
    backHome: string;
    projectsSuffix: string;
    openSite: string;
    openSlide: string;
  };
  inquiry: {
    cardTitle: string;
    cardSubtitle: string;
    modalTitle: string;
    modalSubtitle: string;
    nameLabel: string;
    namePlaceholder: string;
    contactLabel: string;
    contactPlaceholder: string;
    serviceLabel: string;
    serviceOther: string;
    messageLabel: string;
    messagePlaceholder: string;
    submitBtn: string;
    submittingBtn: string;
    successTitle: string;
    successDesc: string;
    errorMsg: string;
  };
  admin: {
    loginTitle: string;
    loginDesc: string;
    passwordNotConfigured: string;
    passwordLabel: string;
    checking: string;
    loginBtn: string;
    backHome: string;
    panelTitle: string;
    panelSubtitle: string;
    viewSite: string;
    logout: string;
    tabs: {
      projects: string;
      marketplaces: string;
      socials: string;
      profile: string;
      inquiries: string;
    };
    actions: {
      addNew: string;
      addMarketplace: string;
      addSocial: string;
      save: string;
      saving: string;
      cancel: string;
      edit: string;
      delete: string;
      saveProfile: string;
    };
    profile: {
      personalInfo: string;
      personalInfoDesc: string;
      contentLangHint: string;
      name: string;
      role: string;
      bio: string;
      location: string;
      avatar: string;
      siteUrl: string;
      techStack: string;
      techStackPlaceholder: string;
      availabilityTitle: string;
      availabilityDesc: string;
      statusText: string;
      statusPlaceholder: string;
      contactTitle: string;
      contactDesc: string;
      contactLabel: string;
      contactUrl: string;
      contactSubtext: string;
      savedMsg: string;
    };
    projects: {
      title: string;
      subtitle: string;
      formNew: string;
      formEdit: string;
      fieldTitle: string;
      fieldTitlePlaceholder: string;
      fieldDesc: string;
      fieldDescPlaceholder: string;
      fieldTags: string;
      fieldTagsPlaceholder: string;
      fieldUrl: string;
      fieldUrlPlaceholder: string;
      pricingTitle: string;
      pricingUsd: string;
      pricingUsdPlaceholder: string;
      pricingUz: string;
      pricingUzPlaceholder: string;
      pricingRu: string;
      pricingRuPlaceholder: string;
      fieldTheme: string;
      empty: string;
      confirmDelete: string;
      linkPrefix: string;
      noLinkNote: string;
      savedMsg: string;
      updatedMsg: string;
      deletedMsg: string;
      uploadedCount: string;
      addShowcase: string;
      editShowcaseTitle: string;
      addShowcaseTitle: string;
      showcaseName: string;
      showcaseNamePlaceholder: string;
      showcaseUrl: string;
      showcaseDesc: string;
      showcaseDescPlaceholder: string;
      showcaseTags: string;
      showcaseTagsPlaceholder: string;
      slideFileLabel: string;
      slideFileUploaded: string;
      slideFileChoose: string;
      slideHtmlPlaceholderNew: string;
      slideHtmlPlaceholderEdit: string;
      existingStaticSlide: string;
      slideLoadedStatus: string;
      slideClearBtn: string;
      updateBtn: string;
      addToSectionBtn: string;
      showcaseAddedMsg: string;
      showcaseUpdatedMsg: string;
      showcaseDeletedMsg: string;
      confirmDeleteShowcase: string;
    };
    marketplaces: {
      title: string;
      subtitle: string;
      formNew: string;
      formEdit: string;
      choosePlatform: string;
      fieldUrl: string;
      fieldDesc: string;
      fieldDescPlaceholder: string;
      empty: string;
      confirmDelete: string;
      savedMsg: string;
      updatedMsg: string;
      deletedMsg: string;
    };
    socials: {
      title: string;
      subtitle: string;
      formNew: string;
      formEdit: string;
      choosePlatform: string;
      fieldEmail: string;
      fieldUrl: string;
      empty: string;
      confirmDelete: string;
      savedMsg: string;
      updatedMsg: string;
      deletedMsg: string;
    };
    inquiries: {
      title: string;
      subtitle: string;
      empty: string;
      unreadBadge: string;
      markRead: string;
      markUnread: string;
      confirmDelete: string;
      deletedMsg: string;
    };
    errors: {
      generic: string;
      saveFailed: string;
      deleteFailed: string;
    };
  };
}

const UZ: Dictionary = {
  common: {
    share: "Ulashish",
    shareTitle: "Sahifani ulashish",
    shareDesc: "QR-kodni skanerlang yoki havolani nusxalang.",
    copy: "Nusxalash",
    copied: "Nusxalandi",
    nativeShare: "Boshqa ilovalar orqali",
    close: "Yopish",
    lightMode: "Light mode",
    darkMode: "Dark mode",
    switchToLight: "Yorug' rejimga o'tish",
    switchToDark: "Qorong'i rejimga o'tish",
  },
  home: {
    defaultStatus: "Buyurtmalar uchun ochiq",
    techStack: "Texnologiyalar",
    servicesAndProjects: "Xizmatlar va Loyihalar",
    viewProject: "Loyihani ko'rish",
    projectsLabel: "Loyihalar",
    estimatedPrice: "Taxminiy narx",
    rightsReserved: "Barcha huquqlar himoyalangan.",
    adminLink: "Boshqaruv",
    socialsNav: "Ijtimoiy tarmoqlar",
    linksNav: "Aloqa va frilans birjalari",
  },
  showcase: {
    backHome: "Bosh sahifaga qaytish",
    projectsSuffix: "Loyihalar",
    openSite: "Saytni ochish",
    openSlide: "Slaydni to'liq ochish",
  },
  inquiry: {
    cardTitle: "Tezkor so'rov yuborish (Telegramsiz)",
    cardSubtitle: "Loyihangiz haqida qisqa yozing — email yoki telefon orqali javob beraman",
    modalTitle: "Loyiha bo'yicha so'rov",
    modalSubtitle: "Telegram ishlatmasangiz ham bemalol bog'laning — odatda tez javob beraman.",
    nameLabel: "Ismingiz",
    namePlaceholder: "Masalan: Alisher",
    contactLabel: "Aloqa uchun (Email, telefon yoki WhatsApp)",
    contactPlaceholder: "email@example.com yoki +998 90 123 45 67",
    serviceLabel: "Xizmat yo'nalishi",
    serviceOther: "Boshqa / Umumiy savol",
    messageLabel: "Vazifa haqida qisqacha",
    messagePlaceholder: "Nima yaratish kerak, taxminiy muddat yoki budjet...",
    submitBtn: "So'rov yuborish",
    submittingBtn: "Yuborilmoqda...",
    successTitle: "So'rovingiz qabul qilindi!",
    successDesc: "Ma'lumotlaringiz saqlandi. Ko'rsatilgan aloqa manzilingizga tez orada javob beraman.",
    errorMsg: "Maydonlarni tekshiring va qayta urinib ko'ring.",
  },
  admin: {
    loginTitle: "Admin panelga kirish",
    loginDesc: "Davom etish uchun ADMIN_PASSWORD ni kiriting.",
    passwordNotConfigured: "Loyihada .env.local ichida ADMIN_PASSWORD o'rnatilmagan.",
    passwordLabel: "Parol",
    checking: "Tekshirilmoqda...",
    loginBtn: "Kirish",
    backHome: "Bosh sahifaga qaytish",
    panelTitle: "Admin Panel",
    panelSubtitle: "Barcha o'zgarishlar darhol database.json ga saqlanadi",
    viewSite: "Saytni ko'rish",
    logout: "Chiqish",
    tabs: {
      projects: "Xizmatlar / Loyihalar",
      marketplaces: "Birjalar",
      socials: "Ijtimoiy tarmoqlar",
      profile: "Profil",
      inquiries: "So'rovlar",
    },
    actions: {
      addNew: "Yangi qo'shish",
      addMarketplace: "Birja qo'shish",
      addSocial: "Tarmoq qo'shish",
      save: "Saqlash",
      saving: "Saqlanmoqda...",
      cancel: "Bekor qilish",
      edit: "Tahrirlash",
      delete: "O'chirish",
      saveProfile: "Profilni saqlash",
    },
    profile: {
      personalInfo: "Shaxsiy ma'lumotlar",
      personalInfoDesc: "Sahifa sarlavhasi, bio va SEO uchun ishlatiladi.",
      contentLangHint: "Matnlar tili:",
      name: "Ism va familiya",
      role: "Mutaxassislik",
      bio: "Qisqa bio",
      location: "Joylashuv",
      avatar: "Avatar manzili (URL yoki /avatar.svg)",
      siteUrl: "Sayt domeni (SEO & QR-kod)",
      techStack: "Texnologiyalar (vergul bilan ajrating)",
      techStackPlaceholder: "Python, n8n, Next.js, Docker",
      availabilityTitle: "Ishga tayyorlik statusi",
      availabilityDesc: "Avatar ostidagi yashil miltillovchi indikator.",
      statusText: "Status matni",
      statusPlaceholder: "Buyurtmalar uchun ochiq",
      contactTitle: "Asosiy aksent tugma (Telegram)",
      contactDesc: "Havola bo'sh qoldirilsa tugma yashiriladi.",
      contactLabel: "Sarlavha",
      contactUrl: "Havola",
      contactSubtext: "Qisqa izoh",
      savedMsg: "Profil sozlamalari saqlandi",
    },
    projects: {
      title: "Xizmatlar va Loyihalar",
      subtitle: "Har bir karta 3 tilda (UZ, RU, EN) kiritiladi. Havola kiritilsagina \"Loyihani ko'rish\" tugmasi chiqadi.",
      formNew: "Yangi xizmat yoki loyiha",
      formEdit: "Kartani tahrirlash",
      fieldTitle: "Sarlavha",
      fieldTitlePlaceholder: "Masalan: Telegram botlar",
      fieldDesc: "Tavsif (nimalardan foydalanishingiz va natija haqida)",
      fieldDescPlaceholder: "Python (aiogram) va PostgreSQL yordamida...",
      fieldTags: "Texnologiyalar (vergul bilan)",
      fieldTagsPlaceholder: "Python, n8n, Docker",
      fieldUrl: "Loyiha havolasi (ixtiyoriy — \"Ko'rish\" linki)",
      fieldUrlPlaceholder: "Bo'sh qoldirilsa link chiqmaydi",
      pricingTitle: "Taxminiy narx oralig'i",
      pricingUsd: "$ (USD) — barcha tillarda",
      pricingUsdPlaceholder: "$40+",
      pricingUz: "O'zbekcha valyuta (so'm — ixtiyoriy)",
      pricingUzPlaceholder: "500 ming so'mdan boshlanadi",
      pricingRu: "Ruscha valyuta (₽ — ixtiyoriy)",
      pricingRuPlaceholder: "от 4 000 ₽",
      fieldTheme: "Karta rang mavzusi",
      empty: "Hozircha hech qanday xizmat yoki loyiha qo'shilmagan.",
      confirmDelete: "kartasini o'chirishni xohlaysizmi?",
      linkPrefix: "Link:",
      noLinkNote: "Ko'rish linki yo'q (saytda tugma chiqmaydi)",
      savedMsg: "Yangi xizmat/loyiha qo'shildi",
      updatedMsg: "Karta yangilandi",
      deletedMsg: "Karta o'chirildi",
      uploadedCount: "Yuklangan loyihalar:",
      addShowcase: "Slayd / loyiha qo'shish",
      editShowcaseTitle: "loyihasini tahrirlash",
      addShowcaseTitle: "bo'limiga slayd / loyiha qo'shish",
      showcaseName: "Loyiha nomi",
      showcaseNamePlaceholder: "Masalan: YouTube O'zbekcha Tarjimon",
      showcaseUrl: "Loyiha havolasi (ixtiyoriy)",
      showcaseDesc: "Qisqa tavsif",
      showcaseDescPlaceholder: "Loyiha nima qiladi va qanday natija beradi...",
      showcaseTags: "Texnologiyalar (vergul bilan)",
      showcaseTagsPlaceholder: "Next.js, FastAPI, AI",
      slideFileLabel: "Slayd karusel HTML faylini yuklang (.html) yoki kodini kiriting",
      slideFileUploaded: "Yuklandi:",
      slideFileChoose: "HTML fayl tanlash (.html)",
      slideHtmlPlaceholderNew: "Yoki slayd HTML kodini shu yerga tashlang...",
      slideHtmlPlaceholderEdit: "Mavjud slaydni saqlab qolish uchun bo'sh qoldiring yoki yangi HTML tashlang...",
      existingStaticSlide: "Mavjud statik slayd",
      slideLoadedStatus: "Slayd yuklangan",
      slideClearBtn: "Ushbu til slaydini o'chirish",
      updateBtn: "Yangilash",
      addToSectionBtn: "Bo'limga qo'shish",
      showcaseAddedMsg: "Slayd / loyiha bo'limga qo'shildi",
      showcaseUpdatedMsg: "Loyiha yangilandi",
      showcaseDeletedMsg: "Loyiha o'chirildi",
      confirmDeleteShowcase: "loyihasini o'chirishni xohlaysizmi?",
    },
    marketplaces: {
      title: "Frilans birjalari",
      subtitle: "Tayyor katalogdan birjani tanlang va profil havolangizni kiriting.",
      formNew: "Katalogdan birja qo'shish",
      formEdit: "Birjani tahrirlash",
      choosePlatform: "Birjani tanlang",
      fieldUrl: "Profil havolasi *",
      fieldDesc: "Qisqa izoh",
      fieldDescPlaceholder: "Portfolio va mijozlar sharhlari",
      empty: "Hozircha birjalar qo'shilmagan. \"Birja qo'shish\" tugmasini bosing.",
      confirmDelete: "birjasini o'chirishni xohlaysizmi?",
      savedMsg: "Birja qo'shildi",
      updatedMsg: "Birja yangilandi",
      deletedMsg: "Birja o'chirildi",
    },
    socials: {
      title: "Ijtimoiy tarmoqlar",
      subtitle: "Profil ostidagi dumaloq ikonkalar qatorida faqat shu yerdagi tarmoqlar ko'rinadi.",
      formNew: "Katalogdan ijtimoiy tarmoq qo'shish",
      formEdit: "Tarmoqni tahrirlash",
      choosePlatform: "Tarmoqni tanlang",
      fieldEmail: "Email manzil *",
      fieldUrl: "Profil havolasi *",
      empty: "Hozircha ijtimoiy tarmoqlar qo'shilmagan.",
      confirmDelete: "tarmog'ini o'chirishni xohlaysizmi?",
      savedMsg: "Ijtimoiy tarmoq qo'shildi",
      updatedMsg: "Ijtimoiy tarmoq yangilandi",
      deletedMsg: "Ijtimoiy tarmoq o'chirildi",
    },
    inquiries: {
      title: "Mijoz so'rovlari",
      subtitle: "Telegram ishlatmaydigan mijozlardan forma orqali kelgan arizalar.",
      empty: "Hozircha yangi so'rovlar yo'q.",
      unreadBadge: "Yangi",
      markRead: "O'qildi",
      markUnread: "Yangi qilish",
      confirmDelete: "so'rovini o'chirishni xohlaysizmi?",
      deletedMsg: "So'rov o'chirildi",
    },
    errors: {
      generic: "Xato yuz berdi",
      saveFailed: "Saqlashda xato",
      deleteFailed: "O'chirishda xato",
    },
  },
};

const RU: Dictionary = {
  common: {
    share: "Поделиться",
    shareTitle: "Поделиться страницей",
    shareDesc: "Отсканируйте QR-код или скопируйте ссылку.",
    copy: "Копировать",
    copied: "Скопировано",
    nativeShare: "Другие приложения",
    close: "Закрыть",
    lightMode: "Светлая тема",
    darkMode: "Тёмная тема",
    switchToLight: "Включить светлую тему",
    switchToDark: "Включить тёмную тему",
  },
  home: {
    defaultStatus: "Открыт для заказов",
    techStack: "Технологии",
    servicesAndProjects: "Услуги и Проекты",
    viewProject: "Смотреть проект",
    projectsLabel: "Проекты",
    estimatedPrice: "Ориентировочная цена",
    rightsReserved: "Все права защищены.",
    adminLink: "Управление",
    socialsNav: "Социальные сети",
    linksNav: "Контакты и фриланс-биржи",
  },
  showcase: {
    backHome: "Вернуться на главную",
    projectsSuffix: "Проекты",
    openSite: "Открыть сайт",
    openSlide: "Открыть слайд полностью",
  },
  inquiry: {
    cardTitle: "Быстрая заявка (без Telegram)",
    cardSubtitle: "Кратко опишите задачу — отвечу по email, телефону или WhatsApp",
    modalTitle: "Заявка на проект",
    modalSubtitle: "Если не используете Telegram, оставьте контакты — я свяжусь с вами.",
    nameLabel: "Ваше имя",
    namePlaceholder: "Например: Алексей",
    contactLabel: "Контакт (Email, телефон или WhatsApp)",
    contactPlaceholder: "email@example.com или +7 999 123-45-67",
    serviceLabel: "Направление",
    serviceOther: "Другое / Общий вопрос",
    messageLabel: "Кратко о задаче",
    messagePlaceholder: "Что нужно сделать, желаемые сроки или бюджет...",
    submitBtn: "Отправить заявку",
    submittingBtn: "Отправка...",
    successTitle: "Заявка отправлена!",
    successDesc: "Спасибо! Я получил ваше сообщение и скоро отвечу по указанному контакту.",
    errorMsg: "Проверьте поля и попробуйте снова.",
  },
  admin: {
    loginTitle: "Вход в админ-панель",
    loginDesc: "Введите ADMIN_PASSWORD для продолжения.",
    passwordNotConfigured: "В файле .env.local не задан ADMIN_PASSWORD.",
    passwordLabel: "Пароль",
    checking: "Проверка...",
    loginBtn: "Войти",
    backHome: "Вернуться на главную",
    panelTitle: "Админ-панель",
    panelSubtitle: "Все изменения сразу сохраняются в database.json",
    viewSite: "Открыть сайт",
    logout: "Выйти",
    tabs: {
      projects: "Услуги / Проекты",
      marketplaces: "Биржи",
      socials: "Соцсети",
      profile: "Профиль",
      inquiries: "Заявки",
    },
    actions: {
      addNew: "Добавить",
      addMarketplace: "Добавить биржу",
      addSocial: "Добавить соцсеть",
      save: "Сохранить",
      saving: "Сохранение...",
      cancel: "Отмена",
      edit: "Редактировать",
      delete: "Удалить",
      saveProfile: "Сохранить профиль",
    },
    profile: {
      personalInfo: "Личные данные",
      personalInfoDesc: "Используется для заголовка, описания и SEO.",
      contentLangHint: "Язык текстов:",
      name: "Имя и фамилия",
      role: "Специализация",
      bio: "Краткое био",
      location: "Локация",
      avatar: "Ссылка на аватар (URL или /avatar.svg)",
      siteUrl: "Домен сайта (SEO и QR-код)",
      techStack: "Технологии (через запятую)",
      techStackPlaceholder: "Python, n8n, Next.js, Docker",
      availabilityTitle: "Статус занятости",
      availabilityDesc: "Зелёный пульсирующий индикатор под аватаром.",
      statusText: "Текст статуса",
      statusPlaceholder: "Открыт для заказов",
      contactTitle: "Главная акцентная кнопка (Telegram)",
      contactDesc: "Если ссылка пуста, кнопка будет скрыта.",
      contactLabel: "Заголовок",
      contactUrl: "Ссылка",
      contactSubtext: "Краткое описание",
      savedMsg: "Настройки профиля сохранены",
    },
    projects: {
      title: "Услуги и Проекты",
      subtitle: "Каждая карточка заполняется на 3 языках (UZ, RU, EN). Кнопка «Смотреть проект» появляется только при наличии ссылки.",
      formNew: "Новая услуга или проект",
      formEdit: "Редактировать карточку",
      fieldTitle: "Название",
      fieldTitlePlaceholder: "Например: Telegram-боты",
      fieldDesc: "Описание (стек и польза для клиента)",
      fieldDescPlaceholder: "На Python (aiogram) и PostgreSQL...",
      fieldTags: "Технологии (через запятую)",
      fieldTagsPlaceholder: "Python, n8n, Docker",
      fieldUrl: "Ссылка на проект (необязательно)",
      fieldUrlPlaceholder: "Если пусто — кнопка не отображается",
      pricingTitle: "Ориентировочная стоимость",
      pricingUsd: "$ (USD) — во всех языках",
      pricingUsdPlaceholder: "$40+",
      pricingUz: "В узбекском (сум — необязательно)",
      pricingUzPlaceholder: "500 ming so'mdan boshlanadi",
      pricingRu: "В русском (₽ — необязательно)",
      pricingRuPlaceholder: "от 4 000 ₽",
      fieldTheme: "Цветовая тема карточки",
      empty: "Пока нет ни одной услуги или проекта.",
      confirmDelete: "— удалить карточку?",
      linkPrefix: "Ссылка:",
      noLinkNote: "Ссылки нет (кнопка на сайте скрыта)",
      savedMsg: "Услуга/проект добавлен",
      updatedMsg: "Карточка обновлена",
      deletedMsg: "Карточка удалена",
      uploadedCount: "Загруженные проекты:",
      addShowcase: "Добавить слайд / проект",
      editShowcaseTitle: "— редактировать проект",
      addShowcaseTitle: "— добавить слайд / проект",
      showcaseName: "Название проекта",
      showcaseNamePlaceholder: "Например: Переводчик YouTube на узбекский",
      showcaseUrl: "Ссылка на проект (необязательно)",
      showcaseDesc: "Краткое описание",
      showcaseDescPlaceholder: "Что делает проект и какой даёт результат...",
      showcaseTags: "Технологии (через запятую)",
      showcaseTagsPlaceholder: "Next.js, FastAPI, AI",
      slideFileLabel: "Загрузите HTML-файл слайда (.html) или вставьте код",
      slideFileUploaded: "Загружено:",
      slideFileChoose: "Выбрать HTML-файл (.html)",
      slideHtmlPlaceholderNew: "Или вставьте HTML-код слайда сюда...",
      slideHtmlPlaceholderEdit: "Оставьте пустым, чтобы сохранить текущий слайд, или вставьте новый HTML...",
      existingStaticSlide: "Текущий статический слайд",
      slideLoadedStatus: "Слайд загружен",
      slideClearBtn: "Удалить слайд этого языка",
      updateBtn: "Обновить",
      addToSectionBtn: "Добавить в раздел",
      showcaseAddedMsg: "Слайд / проект добавлен в раздел",
      showcaseUpdatedMsg: "Проект обновлён",
      showcaseDeletedMsg: "Проект удалён",
      confirmDeleteShowcase: "— удалить этот проект?",
    },
    marketplaces: {
      title: "Фриланс-биржи",
      subtitle: "Выберите площадку из каталога и укажите ссылку на профиль.",
      formNew: "Добавить биржу из каталога",
      formEdit: "Редактировать биржу",
      choosePlatform: "Выберите биржу",
      fieldUrl: "Ссылка на профиль *",
      fieldDesc: "Краткое описание",
      fieldDescPlaceholder: "Портфолио и отзывы клиентов",
      empty: "Биржи пока не добавлены. Нажмите «Добавить биржу».",
      confirmDelete: "— удалить биржу?",
      savedMsg: "Биржа добавлена",
      updatedMsg: "Биржа обновлена",
      deletedMsg: "Биржа удалена",
    },
    socials: {
      title: "Социальные сети",
      subtitle: "Под профилем отображаются только добавленные здесь соцсети.",
      formNew: "Добавить соцсеть из каталога",
      formEdit: "Редактировать соцсеть",
      choosePlatform: "Выберите соцсеть",
      fieldEmail: "Email адрес *",
      fieldUrl: "Ссылка на профиль *",
      empty: "Соцсети пока не добавлены.",
      confirmDelete: "— удалить соцсеть?",
      savedMsg: "Соцсеть добавлена",
      updatedMsg: "Соцсеть обновлена",
      deletedMsg: "Соцсеть удалена",
    },
    inquiries: {
      title: "Заявки клиентов",
      subtitle: "Обращения от клиентов через быструю форму на сайте.",
      empty: "Пока нет входящих заявок.",
      unreadBadge: "Новая",
      markRead: "Прочитано",
      markUnread: "Не прочитано",
      confirmDelete: "— удалить эту заявку?",
      deletedMsg: "Заявка удалена",
    },
    errors: {
      generic: "Произошла ошибка",
      saveFailed: "Ошибка при сохранении",
      deleteFailed: "Ошибка при удалении",
    },
  },
};

const EN: Dictionary = {
  common: {
    share: "Share",
    shareTitle: "Share this page",
    shareDesc: "Scan the QR code or copy the link.",
    copy: "Copy",
    copied: "Copied",
    nativeShare: "Share via apps",
    close: "Close",
    lightMode: "Light mode",
    darkMode: "Dark mode",
    switchToLight: "Switch to light mode",
    switchToDark: "Switch to dark mode",
  },
  home: {
    defaultStatus: "Available for hire",
    techStack: "Tech Stack",
    servicesAndProjects: "Services & Projects",
    viewProject: "View project",
    projectsLabel: "Projects",
    estimatedPrice: "Estimated price",
    rightsReserved: "All rights reserved.",
    adminLink: "Admin",
    socialsNav: "Social networks",
    linksNav: "Contact & freelance platforms",
  },
  showcase: {
    backHome: "Back to home",
    projectsSuffix: "Projects",
    openSite: "Open site",
    openSlide: "Open full slide",
  },
  inquiry: {
    cardTitle: "Send a quick inquiry (No Telegram)",
    cardSubtitle: "Describe your project briefly — I'll reply via email, phone, or WhatsApp",
    modalTitle: "Project Inquiry",
    modalSubtitle: "Don't use Telegram? Leave your contact details and I'll reach out promptly.",
    nameLabel: "Your name",
    namePlaceholder: "e.g. Alex",
    contactLabel: "Contact (Email, phone, or WhatsApp)",
    contactPlaceholder: "email@example.com or +1 555 123 4567",
    serviceLabel: "Service area",
    serviceOther: "Other / General question",
    messageLabel: "Project details",
    messagePlaceholder: "What would you like to build, timeline, or budget...",
    submitBtn: "Send inquiry",
    submittingBtn: "Sending...",
    successTitle: "Inquiry received!",
    successDesc: "Thank you! Your message has been saved and I'll reply to your contact soon.",
    errorMsg: "Please check all fields and try again.",
  },
  admin: {
    loginTitle: "Admin Sign In",
    loginDesc: "Enter ADMIN_PASSWORD to continue.",
    passwordNotConfigured: "ADMIN_PASSWORD is not set in .env.local.",
    passwordLabel: "Password",
    checking: "Checking...",
    loginBtn: "Sign in",
    backHome: "Back to home",
    panelTitle: "Admin Panel",
    panelSubtitle: "All changes are saved immediately to database.json",
    viewSite: "View site",
    logout: "Sign out",
    tabs: {
      projects: "Services / Projects",
      marketplaces: "Platforms",
      socials: "Socials",
      profile: "Profile",
      inquiries: "Inquiries",
    },
    actions: {
      addNew: "Add new",
      addMarketplace: "Add platform",
      addSocial: "Add social",
      save: "Save",
      saving: "Saving...",
      cancel: "Cancel",
      edit: "Edit",
      delete: "Delete",
      saveProfile: "Save profile",
    },
    profile: {
      personalInfo: "Personal Info",
      personalInfoDesc: "Used for the page header, bio, and SEO metadata.",
      contentLangHint: "Content language:",
      name: "Full name",
      role: "Role / Title",
      bio: "Short bio",
      location: "Location",
      avatar: "Avatar URL (or /avatar.svg)",
      siteUrl: "Site domain (SEO & QR code)",
      techStack: "Tech stack (comma-separated)",
      techStackPlaceholder: "Python, n8n, Next.js, Docker",
      availabilityTitle: "Availability Status",
      availabilityDesc: "Green pulsing indicator shown under the avatar.",
      statusText: "Status text",
      statusPlaceholder: "Available for hire",
      contactTitle: "Primary Accent Button (Telegram)",
      contactDesc: "Hidden automatically if URL is empty.",
      contactLabel: "Label",
      contactUrl: "Link URL",
      contactSubtext: "Subtitle",
      savedMsg: "Profile settings saved",
    },
    projects: {
      title: "Services & Projects",
      subtitle: "Each card supports 3 languages (UZ, RU, EN). The \"View project\" button only appears when a URL is provided.",
      formNew: "New service or project",
      formEdit: "Edit card",
      fieldTitle: "Title",
      fieldTitlePlaceholder: "e.g. Telegram Bots",
      fieldDesc: "Description (stack & outcome)",
      fieldDescPlaceholder: "Built with Python (aiogram) and PostgreSQL...",
      fieldTags: "Technologies (comma-separated)",
      fieldTagsPlaceholder: "Python, n8n, Docker",
      fieldUrl: "Project URL (optional)",
      fieldUrlPlaceholder: "Leave empty to hide button",
      pricingTitle: "Estimated Price Range",
      pricingUsd: "$ (USD) — shown in all languages",
      pricingUsdPlaceholder: "$40+",
      pricingUz: "Uzbek currency (UZS — optional)",
      pricingUzPlaceholder: "500 ming so'mdan boshlanadi",
      pricingRu: "Russian currency (RUB — optional)",
      pricingRuPlaceholder: "от 4 000 ₽",
      fieldTheme: "Card color theme",
      empty: "No services or projects added yet.",
      confirmDelete: "— delete this card?",
      linkPrefix: "Link:",
      noLinkNote: "No link (button hidden on site)",
      savedMsg: "Service/project added",
      updatedMsg: "Card updated",
      deletedMsg: "Card deleted",
      uploadedCount: "Uploaded projects:",
      addShowcase: "Add slide / project",
      editShowcaseTitle: "— edit project",
      addShowcaseTitle: "— add slide / project",
      showcaseName: "Project name",
      showcaseNamePlaceholder: "e.g. YouTube Uzbek Translator",
      showcaseUrl: "Project URL (optional)",
      showcaseDesc: "Short description",
      showcaseDescPlaceholder: "What the project does and the value it delivers...",
      showcaseTags: "Technologies (comma-separated)",
      showcaseTagsPlaceholder: "Next.js, FastAPI, AI",
      slideFileLabel: "Upload slide carousel HTML (.html) or paste HTML code",
      slideFileUploaded: "Uploaded:",
      slideFileChoose: "Choose HTML file (.html)",
      slideHtmlPlaceholderNew: "Or paste slide HTML code here...",
      slideHtmlPlaceholderEdit: "Leave empty to keep the existing slide, or paste new HTML...",
      existingStaticSlide: "Existing static slide",
      slideLoadedStatus: "Slide loaded",
      slideClearBtn: "Remove slide for this language",
      updateBtn: "Update",
      addToSectionBtn: "Add to section",
      showcaseAddedMsg: "Slide / project added to section",
      showcaseUpdatedMsg: "Project updated",
      showcaseDeletedMsg: "Project deleted",
      confirmDeleteShowcase: "— delete this project?",
    },
    marketplaces: {
      title: "Freelance Platforms",
      subtitle: "Pick a platform from the catalog and paste your profile link.",
      formNew: "Add platform from catalog",
      formEdit: "Edit platform",
      choosePlatform: "Choose platform",
      fieldUrl: "Profile URL *",
      fieldDesc: "Short description",
      fieldDescPlaceholder: "Portfolio and client reviews",
      empty: "No platforms added yet. Click \"Add platform\".",
      confirmDelete: "— delete this platform?",
      savedMsg: "Platform added",
      updatedMsg: "Platform updated",
      deletedMsg: "Platform deleted",
    },
    socials: {
      title: "Social Networks",
      subtitle: "Only networks added here appear as circular icons under your profile.",
      formNew: "Add social from catalog",
      formEdit: "Edit social",
      choosePlatform: "Choose network",
      fieldEmail: "Email address *",
      fieldUrl: "Profile URL *",
      empty: "No social networks added yet.",
      confirmDelete: "— delete this network?",
      savedMsg: "Social network added",
      updatedMsg: "Social network updated",
      deletedMsg: "Social network deleted",
    },
    inquiries: {
      title: "Client Inquiries",
      subtitle: "Messages submitted through the quick contact form on your site.",
      empty: "No inquiries yet.",
      unreadBadge: "New",
      markRead: "Mark read",
      markUnread: "Mark unread",
      confirmDelete: "— delete this inquiry?",
      deletedMsg: "Inquiry deleted",
    },
    errors: {
      generic: "An error occurred",
      saveFailed: "Failed to save",
      deleteFailed: "Failed to delete",
    },
  },
};

const DICTS: Record<Locale, Dictionary> = { uz: UZ, ru: RU, en: EN };

export function getDict(locale: Locale): Dictionary {
  return DICTS[locale] ?? UZ;
}

export function formatProjectPrice(
  pricing: { usd: string; uz?: string; ru?: string } | undefined,
  locale: Locale,
): { usd: string; local: string } | null {
  if (!pricing) return null;
  const usd = pricing.usd?.trim() ?? "";
  const local =
    locale === "uz"
      ? pricing.uz?.trim() ?? ""
      : locale === "ru"
        ? pricing.ru?.trim() ?? ""
        : "";
  if (!usd && !local) return null;
  return { usd, local };
}
