// Configurações gerais padrão do site (editáveis pelo Painel Dev)
const DEFAULT_SITE_CONFIG = {
  brandName: "✦ YomioriVN",
  pageTitle: "YomioriVN - Traduções de Visual Novels",
  heroTag: "YomioriVN — Visual Novels em Português",
  heroSubtitle: "Traduções feitas de fãs para fãs",
  defaultBanner: "img/yomiori-capa.jpg",
  aboutText:
    "Espaço reservado para apresentar o projeto, a equipe de tradução, ferramentas utilizadas e formas de contato.",
  footerText: "© 2026 YomioriVN — Todos os direitos reservados.",
  commentsLocked: false,
  supabaseUrl: "",
  supabaseAnonKey: ""
};

// Capa padrão compartilhada entre Home, Projetos em andamento, Sobre e projetos sem capa própria
const DEFAULT_BANNER = DEFAULT_SITE_CONFIG.defaultBanner;

const COMPLETED_PROJECTS = [];

const ONGOING_PROJECTS = [];
