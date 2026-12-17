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

const ONGOING_PROJECTS = [
  {
    title: "Kana ~Okaeri~",
    slug: "kana-okaeri",
    releaseDate: "Previsão: Em breve",
    progress: "Textos 100% | Gráficos 0% | Revisão 10%",
    progressApi: "https://raw.githubusercontent.com/yomiorivn/KanaOkaeri/main/api/progresso.json",
    stages: { textos: 100, graficos: 0, revisao: 10 },
    cover: "https://t.vndb.org/cv/03/88403.jpg",
    synopsis:
      "Takamichi e sua irmã mais nova, Kana, enfrentam juntos os desafios da vida e uma doença que ameaça separá-los, em uma história emocionante sobre família, memórias e esperança.",
    characters: [
      {
        name: "Kana Todo",
        role: "Heroína",
        image: "https://t.vndb.org/ch/20/39120.jpg",
        description:
          "Irmã mais nova de Takamichi, alegre e sensível, que passa longos períodos no hospital."
      },
      {
        name: "Takamichi Todo",
        role: "Protagonista",
        image: "https://t.vndb.org/ch/07/38907.jpg",
        description:
          "Irmão mais velho dedicado que tenta equilibrar os estudos e os cuidados com Kana."
      },
      {
        name: "Yumi Kashima",
        role: "Enfermeira",
        image: "https://t.vndb.org/ch/08/38908.jpg",
        description:
          "Enfermeira gentil e atenciosa que acompanha de perto o tratamento de Kana."
      }
    ],
    translationInfo: {
      team: "Equipe YomioriVN",
      language: "Português (BR)",
      platform: "PC",
      notes:
        "Todos os scripts de texto já estão traduzidos (16.524 de 16.525 linhas). Atualmente em fase de revisão textual e edição dos gráficos."
    },
    screenshots: [
      "https://t.vndb.org/sf/85/187885.jpg",
      "https://t.vndb.org/sf/86/187886.jpg",
      "https://t.vndb.org/sf/71/3471.jpg"
    ],
    downloads: []
  }
];
