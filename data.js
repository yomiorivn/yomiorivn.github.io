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

// Capas temporárias obtidas da API pública do VNDB
const COMPLETED_PROJECTS = [
  {
    title: "STEINS;GATE",
    releaseDate: "15/10/2009",
    progress: "100% traduzido",
    cover: "https://t.vndb.org/cv/19/77819.jpg",
    banner: "https://t.vndb.org/sf/31/251231.jpg",
    synopsis: "Rintaro Okabe, um autoproclamado cientista louco, descobre por acaso que seu micro-ondas modificado consegue enviar mensagens de texto para o passado, desencadeando consequências imprevisíveis nas linhas do tempo.",
    characters: [
      {
        name: "Kurisu Makise",
        role: "Pesquisadora",
        image: "https://t.vndb.org/ch/34/97234.jpg",
        traits: [
          "Cabelo: Ruivo / Castanho-avermelhado",
          "Personalidade: Racional, tsundere, curiosa",
          "Hobbies: Experimentos científicos e fóruns online"
        ],
        description: "Jovem neurocientista genial que se junta ao laboratório após um encontro misterioso."
      },
      {
        name: "Mayuri Shiina",
        role: "Amiga de infância",
        image: "https://t.vndb.org/ch/95/97195.jpg",
        traits: [
          "Cabelo: Preto",
          "Personalidade: Gentil, otimista, carinhosa",
          "Hobbies: Fazer cosplays e comer karaage"
        ],
        description: "Membro nº 002 do laboratório, sempre animada e carinhosa com todos."
      },
      {
        name: "Itaru Hashida (Daru)",
        role: "Super Hacker",
        image: "https://t.vndb.org/ch/38/97238.jpg",
        description: "Especialista em programação e hardware, peça-chave nos experimentos do laboratório."
      },
      {
        name: "Suzuha Amane",
        role: "Trabalhadora de meio período",
        image: "https://t.vndb.org/ch/36/97236.jpg",
        description: "Funcionária da loja de TVs abaixo do laboratório, com um passado enigmático."
      }
    ],
    translationInfo: {
      team: "Equipe YomioriVN",
      language: "Português (BR)",
      platform: "PC",
      notes: "Tradução completa dos diálogos, interface, menus e gráficos principais para português brasileiro."
    },
    screenshots: [
      "https://t.vndb.org/sf/31/251231.jpg",
      "https://t.vndb.org/sf/32/251232.jpg",
      "https://t.vndb.org/sf/63/67863.jpg"
    ],
    downloads: [
      { label: "Patch PT-BR (PC)", url: "#", version: "v1.0" },
      { label: "Instruções de Instalação", url: "#instalacao", version: "Guia" }
    ]
  },
  {
    title: "Fate/stay night",
    releaseDate: "30/01/2004",
    progress: "100% traduzido",
    cover: "https://t.vndb.org/cv/71/89071.jpg"
  },
  {
    title: "CLANNAD",
    releaseDate: "28/04/2004",
    progress: "100% traduzido",
    cover: "https://t.vndb.org/cv/95/75895.jpg"
  },
  {
    title: "Umineko no Naku Koro ni",
    releaseDate: "17/08/2007",
    progress: "100% traduzido",
    cover: "https://t.vndb.org/cv/23/85323.jpg"
  },
  {
    title: "Higurashi no Naku Koro ni",
    releaseDate: "10/08/2002",
    progress: "100% traduzido",
    cover: "https://t.vndb.org/cv/00/75600.jpg"
  },
  {
    title: "Doki Doki Literature Club!",
    releaseDate: "22/09/2017",
    progress: "100% traduzido",
    cover: "https://t.vndb.org/cv/36/79136.jpg"
  },
  {
    title: "Katawa Shoujo",
    releaseDate: "29/04/2009",
    progress: "100% traduzido",
    cover: "https://t.vndb.org/cv/88/88188.jpg"
  },
  {
    title: "Saya no Uta",
    releaseDate: "26/12/2003",
    progress: "100% traduzido",
    cover: "https://t.vndb.org/cv/68/93368.jpg"
  },
  {
    title: "Dangan Ronpa: Kibou no Gakuen to Zetsubou no Koukousei",
    releaseDate: "25/11/2010",
    progress: "100% traduzido",
    cover: "https://t.vndb.org/cv/15/75815.jpg"
  },
  {
    title: "Super Dangan Ronpa 2: Sayonara Zetsubou Gakuen",
    releaseDate: "26/07/2012",
    progress: "100% traduzido",
    cover: "https://t.vndb.org/cv/10/75810.jpg"
  },
  {
    title: "Grisaia no Kajitsu -LE FRUIT DE LA GRISAIA-",
    releaseDate: "25/02/2011",
    progress: "100% traduzido",
    cover: "https://t.vndb.org/cv/55/90355.jpg"
  },
  {
    title: "Subarashiki Hibi ~Furenzoku Sonzai~",
    releaseDate: "26/03/2010",
    progress: "100% traduzido",
    cover: "https://t.vndb.org/cv/17/90017.jpg"
  },
  {
    title: "G-senjou no Maou",
    releaseDate: "29/05/2008",
    progress: "100% traduzido",
    cover: "https://t.vndb.org/cv/67/88067.jpg"
  },
  {
    title: "Muv-Luv",
    releaseDate: "28/02/2003",
    progress: "100% traduzido",
    cover: "https://t.vndb.org/cv/68/75768.jpg"
  },
  {
    title: "Tsukihime",
    releaseDate: "11/08/2000",
    progress: "100% traduzido",
    cover: "https://t.vndb.org/cv/48/90048.jpg"
  },
  {
    title: "Muv-Luv Alternative",
    releaseDate: "24/02/2006",
    progress: "100% traduzido",
    cover: "https://t.vndb.org/cv/60/75660.jpg"
  },
  {
    title: "Umineko no Naku Koro ni Chiru",
    releaseDate: "15/08/2009",
    progress: "100% traduzido",
    cover: "https://t.vndb.org/cv/64/86264.jpg"
  },
  {
    title: "Gyakuten Saiban",
    releaseDate: "11/10/2001",
    progress: "100% traduzido",
    cover: "https://t.vndb.org/cv/88/88088.jpg"
  },
  {
    title: "Maji de Watashi ni Koi Shinasai!",
    releaseDate: "28/08/2009",
    progress: "100% traduzido",
    cover: "https://t.vndb.org/cv/40/79440.jpg"
  },
  {
    title: "Little Busters!",
    releaseDate: "27/07/2007",
    progress: "100% traduzido",
    cover: "https://t.vndb.org/cv/12/75612.jpg"
  },
  {
    title: "Kyokugen Dasshutsu - 9-Jikan 9-Nin 9 no Tobira",
    releaseDate: "10/12/2009",
    progress: "100% traduzido",
    cover: "https://t.vndb.org/cv/43/78443.jpg"
  },
  {
    title: "New Dangan Ronpa V3: Minna no Koroshiai Shingakki",
    releaseDate: "12/01/2017",
    progress: "100% traduzido",
    cover: "https://t.vndb.org/cv/18/75818.jpg"
  },
  {
    title: "Ever17 -the out of infinity-",
    releaseDate: "29/08/2002",
    progress: "100% traduzido",
    cover: "https://t.vndb.org/cv/12/79412.jpg"
  },
  {
    title: "planetarian ~Chiisana Hoshi no Yume~",
    releaseDate: "29/11/2004",
    progress: "100% traduzido",
    cover: "https://t.vndb.org/cv/96/75896.jpg"
  }
];

const ONGOING_PROJECTS = [
  {
    title: "Kana ~Okaeri~",
    slug: "kana-okaeri",
    releaseDate: "Previsão: Em breve",
    progress: "Textos 100% | Gráficos 0% | Revisão 10%",
    progressApi: "api/kana-okaeri.json",
    stages: { textos: 100, graficos: 0, revisao: 10 },
    cover: "https://t.vndb.org/cv/03/88403.jpg",
    synopsis: "Takamichi e sua irmã mais nova, Kana, enfrentam juntos os desafios da vida e uma doença que ameaça separá-los, em uma história emocionante sobre família, memórias e esperança.",
    characters: [
      {
        name: "Kana Todo",
        role: "Heroína",
        image: "https://t.vndb.org/ch/20/39120.jpg",
        description: "Irmã mais nova de Takamichi, alegre e sensível, que passa longos períodos no hospital."
      },
      {
        name: "Takamichi Todo",
        role: "Protagonista",
        image: "https://t.vndb.org/ch/07/38907.jpg",
        description: "Irmão mais velho dedicado que tenta equilibrar os estudos e os cuidados com Kana."
      },
      {
        name: "Yumi Kashima",
        role: "Enfermeira",
        image: "https://t.vndb.org/ch/08/38908.jpg",
        description: "Enfermeira gentil e atenciosa que acompanha de perto o tratamento de Kana."
      }
    ],
    translationInfo: {
      team: "Equipe YomioriVN",
      language: "Português (BR)",
      platform: "PC",
      notes: "Todos os scripts de texto já estão 100% traduzidos. Atualmente o projeto está em fase de revisão textual e aguarda edição dos gráficos."
    },
    screenshots: [
      "https://t.vndb.org/sf/85/187885.jpg",
      "https://t.vndb.org/sf/86/187886.jpg",
      "https://t.vndb.org/sf/71/3471.jpg"
    ],
    downloads: []
  },
  {
    title: "Kimi to Kanojo to Kanojo no Koi.",
    releaseDate: "Previsão: Em breve",
    progress: "65% traduzido",
    cover: "https://t.vndb.org/cv/07/77907.jpg"
  },
  {
    title: "Neko Para Vol.1 Soleil Kaiten Shimashita!",
    releaseDate: "Previsão: Em breve",
    progress: "30% traduzido",
    cover: "https://t.vndb.org/cv/94/78994.jpg"
  }
];
