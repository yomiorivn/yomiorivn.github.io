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
    originalRelease: "25/06/1999 (Kana ~Imouto~)",
    developer: "D.O. / Takayashiki Kaihatsu",
    duration: "~11 horas",
    vndbUrl: "https://vndb.org/v2",
    progress: "Textos 100% | Gráficos 0% | Revisão 10%",
    progressApi: "https://raw.githubusercontent.com/yomiorivn/KanaOkaeri/main/api/progresso.json",
    stages: { textos: 100, graficos: 0, revisao: 10 },
    cover: "https://t.vndb.org/cv/03/88403.jpg",
    banner: "https://t.vndb.org/sf/85/187885.jpg",
    synopsis:
      "Kana sofre de uma doença grave e passou a maior parte da vida entrando e saindo do hospital. Takamichi Toudou, seu irmão mais velho, faria qualquer coisa para vê-la melhorar. Quando recebe a terrível notícia de que Kana tem no máximo mais seis meses de vida, sua frustração e impotência vêm à tona. Mesmo diante da atenção ciumenta de Yumi, ele passa a enxergar seus sentimentos por Kana de outra forma — especialmente depois de descobrir o segredo de sua família. Ele buscará uma maneira de salvar Kana ou aceitará seu destino, aproveitando o último tempo que ainda têm juntos?",
    characters: [
      {
        name: "Toudou Kana",
        role: "Heroína",
        image: "https://t.vndb.org/ch/20/39120.jpg",
        traits: [
          "Idade: 18 anos",
          "Condição: Insuficiência renal"
        ],
        description:
          "A irmã mais nova de Takamichi. Por conta de uma insuficiência renal, passa a maior parte do tempo internada no hospital. Não tem muitos amigos e é bastante apegada ao irmão."
      },
      {
        name: "Toudou Takamichi",
        role: "Protagonista",
        image: "https://t.vndb.org/ch/07/38907.jpg",
        traits: [
          "Papel: Irmão mais velho de Kana"
        ],
        description:
          "Um jovem comum que se importa profundamente com a irmã mais nova. Na infância sentia ciúmes da atenção que os pais davam a Kana, mas após um incidente passou a apoiá-la mais do que qualquer irmão comum, estando sempre ao lado dela quando precisa."
      },
      {
        name: "Kashima Yumi",
        role: "Colega de classe",
        image: "https://t.vndb.org/ch/08/38908.jpg",
        traits: [
          "Relação: Mesma escola de Takamichi"
        ],
        description:
          "Uma garota que estuda na mesma escola que Takamichi. Ele gostava dela até um incidente ocorrido na quinta série, depois do qual passou a detestá-la; ainda assim, Yumi nunca deixou de ir atrás dele."
      },
      {
        name: "Kondou Miki",
        role: "Enfermeira",
        image: "https://t.vndb.org/ch/11/38911.jpg",
        traits: [
          "Profissão: Enfermeira do hospital"
        ],
        description:
          "A enfermeira que cuida de Kana desde que ela era pequena. Hoje já experiente, continua acompanhando o tratamento de perto e trata Kana e Takamichi como se fossem seus próprios irmãos mais novos."
      },
      {
        name: "Itou Yuuta",
        role: "Colega de Kana",
        image: "https://t.vndb.org/ch/10/38910.jpg",
        traits: [
          "Relação: Colega de escola de Kana"
        ],
        description:
          "Um dos colegas de classe de Kana. No início implicava com ela por faltar muito às aulas e por sua timidez, mas acabou se arrependendo, desenvolveu interesse por ela e hoje faz o possível para protegê-la na escola."
      },
      {
        name: "Kirihara Sumako",
        role: "Tia de Takamichi",
        image: "https://t.vndb.org/ch/27/39127.jpg",
        traits: [
          "Condição: Paciente em cuidados paliativos"
        ],
        description:
          "Tia de Takamichi. Acometida por um câncer terminal que lhe tirou o orgulho e a antiga posição, hoje vive tranquilamente em uma casa de repouso."
      },
      {
        name: "Kirihara Kana",
        role: "Prima de Takamichi",
        image: "https://t.vndb.org/ch/30/39130.jpg",
        traits: [
          "Parentesco: Filha de Sumako",
          "Personalidade: Alegre, energética e esportiva"
        ],
        description:
          "Filha de Sumako. Tem o mesmo nome de Kana, mas uma personalidade oposta: é animada, persistente e adora esportes, embora também precise viver no hospital por conta de uma insuficiência hepática."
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
      "https://t.vndb.org/sf/71/3471.jpg",
      "https://t.vndb.org/sf/72/3472.jpg",
      "https://t.vndb.org/sf/74/3474.jpg",
      "https://t.vndb.org/sf/75/3475.jpg"
    ],
    downloads: []
  }
];
