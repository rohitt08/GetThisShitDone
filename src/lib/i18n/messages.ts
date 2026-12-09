export interface UiMessages {
  searchEverything: string;
  home: string;
  recent: string;
  favorites: string;
  tools: string;
  browse: string;
  settings: string;
  privacy: string;
  contact: string;
  buyCoffee: string;
  localBadge: string;
  localSummary: string;
  privacyArch: string;
  language: string;
}

export const MESSAGES: Record<string, UiMessages> = {
  en: {
    searchEverything: "Search everything",
    home: "Home",
    recent: "Recent",
    favorites: "Favorites",
    tools: "Tools",
    browse: "Browse",
    settings: "Settings",
    privacy: "Privacy",
    contact: "Contact",
    buyCoffee: "Buy me a coffee",
    localBadge: "Local",
    localSummary:
      "Files, code, and inputs stay on your device. Calculations run directly in this browser with zero uploads.",
    privacyArch: "Privacy architecture",
    language: "Language",
  },
  es: {
    searchEverything: "Buscar todo",
    home: "Inicio",
    recent: "Recientes",
    favorites: "Favoritos",
    tools: "Herramientas",
    browse: "Explorar",
    settings: "Ajustes",
    privacy: "Privacidad",
    contact: "Contacto",
    buyCoffee: "Invítame un café",
    localBadge: "Local",
    localSummary:
      "Tus archivos, código y datos permanecen en tu dispositivo. Todo se procesa localmente sin subidas.",
    privacyArch: "Arquitectura de privacidad",
    language: "Idioma",
  },
  fr: {
    searchEverything: "Tout rechercher",
    home: "Accueil",
    recent: "Récents",
    favorites: "Favoris",
    tools: "Outils",
    browse: "Parcourir",
    settings: "Paramètres",
    privacy: "Confidentialité",
    contact: "Contact",
    buyCoffee: "Offrir un café",
    localBadge: "Local",
    localSummary:
      "Vos fichiers, code et données restent sur votre appareil. Tout s'exécute localement sans envoi.",
    privacyArch: "Architecture de confidentialité",
    language: "Langue",
  },
  de: {
    searchEverything: "Alles durchsuchen",
    home: "Start",
    recent: "Zuletzt",
    favorites: "Favoriten",
    tools: "Werkzeuge",
    browse: "Durchsuchen",
    settings: "Einstellungen",
    privacy: "Datenschutz",
    contact: "Kontakt",
    buyCoffee: "Kaffee spendieren",
    localBadge: "Lokal",
    localSummary:
      "Dateien, Code und Eingaben bleiben auf Ihrem Gerät. Alle Berechnungen laufen lokal ohne Uploads.",
    privacyArch: "Datenschutz-Architektur",
    language: "Sprache",
  },
  pt: {
    searchEverything: "Pesquisar tudo",
    home: "Início",
    recent: "Recentes",
    favorites: "Favoritos",
    tools: "Ferramentas",
    browse: "Explorar",
    settings: "Configurações",
    privacy: "Privacidade",
    contact: "Contato",
    buyCoffee: "Pagar um café",
    localBadge: "Local",
    localSummary:
      "Arquivos, código e dados permanecem no seu dispositivo. Tudo roda localmente no navegador sem envios.",
    privacyArch: "Arquitetura de privacidade",
    language: "Idioma",
  },
  hi: {
    searchEverything: "सब खोजें",
    home: "होम",
    recent: "हालिया",
    favorites: "पसंदीदा",
    tools: "टूल्स",
    browse: "ब्राउज़ करें",
    settings: "सेटिंग्स",
    privacy: "गोपनीयता",
    contact: "संपर्क",
    buyCoffee: "कॉफ़ी से सहयोग करें",
    localBadge: "लोकल",
    localSummary:
      "फ़ाइलें, कोड और इनपुट आपके डिवाइस पर ही रहते हैं। सभी कार्य बिना किसी अपलोड के ब्राउज़र में चलते हैं।",
    privacyArch: "गोपनीयता संरचना",
    language: "भाषा",
  },
  zh: {
    searchEverything: "搜索全部工具",
    home: "首页",
    recent: "最近",
    favorites: "收藏",
    tools: "工具",
    browse: "浏览",
    settings: "设置",
    privacy: "隐私",
    contact: "联系",
    buyCoffee: "请我喝杯咖啡",
    localBadge: "本地运行",
    localSummary: "文件、代码和输入内容均保留在您的设备中，所有计算均在浏览器本地完成，零上传。",
    privacyArch: "隐私架构说明",
    language: "语言",
  },
  ja: {
    searchEverything: "すべて検索",
    home: "ホーム",
    recent: "履歴",
    favorites: "お気に入り",
    tools: "ツール",
    browse: "一覧",
    settings: "設定",
    privacy: "プライバシー",
    contact: "お問い合わせ",
    buyCoffee: "コーヒーで応援",
    localBadge: "ローカル",
    localSummary:
      "ファイルやコードはデバイス外に送信されません。すべての処理がブラウザ内でローカル完結します。",
    privacyArch: "プライバシー設計",
    language: "言語",
  },
  ar: {
    searchEverything: "ابحث في كل الأدوات",
    home: "الرئيسية",
    recent: "الأخيرة",
    favorites: "المفضلة",
    tools: "الأدوات",
    browse: "تصفح",
    settings: "الإعدادات",
    privacy: "الخصوصية",
    contact: "تواصل معنا",
    buyCoffee: "ادعمني بقهوة",
    localBadge: "محلي",
    localSummary:
      "تبقى ملفاتك وبياناتك على جهازك فقط. تتم جميع العمليات محلياً داخل المتصفح دون أي رفع للخوادم.",
    privacyArch: "بنية الخصوصية",
    language: "اللغة",
  },
};
