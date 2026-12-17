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
  supabaseUrl: "https://edlvovizqomfcqufgvan.supabase.co",
  supabaseAnonKey: "sb_publishable_tQ7rnU6TONrxAyvVIN6nKw_vF5UYQqr"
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
      "Kana Todo sofre de uma grave doença renal crônica que exige internações frequentes e diálise desde a infância. Takamichi (Taka), seu irmão mais velho, faria qualquer coisa para vê-la bem. Acompanhando cerca de dez anos da vida dos irmãos — da infância até a fase universitária —, a história explora memória, culpa, amadurecimento e o impacto da doença na família. Quando Taka recebe a notícia de que Kana tem no máximo mais seis meses de vida, sua frustração e impotência vêm à tona, colocando à prova seus laços com Kana, sua amiga de infância Yumi e um segredo guardado pela família.",
    characters: [
      {
        name: "Kana Todo",
        role: "Heroína",
        image: "https://t.vndb.org/ch/20/39120.jpg",
        traits: [
          "Idade: 8 anos (infância) até 18 anos",
          "Condição: Insuficiência renal crônica / diálise",
          "Personalidade: Sensível, observadora, gentil e apegada ao irmão"
        ],
        description:
          "Irmã mais nova de Taka. Por conta das longas internações hospitalares, não tem muitos amigos e é muito dependente do irmão mais velho, a quem chama carinhosamente de 'Oniichan' mesmo aos 18 anos. Alterna doçura infantil com uma lucidez dolorosa sobre sua condição."
      },
      {
        name: "Takamichi Todo (Taka)",
        role: "Protagonista",
        image: "https://t.vndb.org/ch/07/38907.jpg",
        traits: [
          "Idade: ~10 anos (infância) até ~20 anos (universidade)",
          "Relação: Irmão mais velho de Kana (2 anos mais velho)",
          "Personalidade: Introspectivo, protetor, teimoso e reflexivo"
        ],
        description:
          "Narrador em primeira pessoa. Na infância era travesso e sentia ciúmes da atenção dos pais por Kana, mas após um incidente passou a protegê-la acima de tudo. Amadurece carregando o peso emocional de tentar salvar a irmã."
      },
      {
        name: "Yumi Kashima",
        role: "Amiga de infância",
        image: "https://t.vndb.org/ch/08/38908.jpg",
        traits: [
          "Idade: Mesma faixa etária de Taka",
          "Relação: Amiga de infância e colega desde a escola até a universidade",
          "Personalidade: Ativa, decidida, leal e direta"
        ],
        description:
          "Colega de escola de Taka e filha de um médico (Dr. Kashima). Espontânea e provocadora no dia a dia, mas também sensível quando Taka se fecha emocionalmente diante dos problemas com Kana."
      },
      {
        name: "Mikiko (\"Miki\")",
        role: "Veterana universitária",
        image: "https://t.vndb.org/ch/11/38911.jpg",
        traits: [
          "Relação: Veterana e amiga de Taka na universidade",
          "Personalidade: Confiante, sociável e de língua afiada"
        ],
        description:
          "Conhecida na faculdade como 'Queen Mikiko'. Apesar do humor ácido e da postura descontraída, mostra-se surpreendentemente solidária, firme e acolhedora com Taka e sua família nos momentos mais difíceis."
      },
      {
        name: "Yuta Itou",
        role: "Amigo de Kana e Taka",
        image: "https://t.vndb.org/ch/10/38910.jpg",
        traits: [
          "Relação: Colega de escola de Kana na pré-adolescência",
          "Personalidade: Impulsivo, protetor, bem-humorado e leal"
        ],
        description:
          "No início implicava com Kana por suas faltas e timidez, mas se arrependeu, tornou-se um grande protetor contra o bullying escolar e passou a ser um amigo próximo tanto de Kana quanto de Taka."
      },
      {
        name: "Sumako Kirihara",
        role: "Tia / Paciente",
        image: "https://t.vndb.org/ch/27/39127.jpg",
        traits: [
          "Relação: Tia de Takamichi e mãe de Cana Kirihara",
          "Personalidade: Acolhedora, serena e calorosa"
        ],
        description:
          "Internada em cuidados paliativos por conta de um câncer terminal. Mesmo debilitada, recebe Taka com serenidade e carinho maternal, sendo peça importante no arco sobre segredos familiares."
      },
      {
        name: "Cana Kirihara",
        role: "Prima de Takamichi",
        image: "https://t.vndb.org/ch/30/39130.jpg",
        traits: [
          "Idade: Cerca de 5 a 6 anos",
          "Condição: Insuficiência hepática",
          "Personalidade: Enérgica, inocente, carinhosa e esportiva"
        ],
        description:
          "Filha de Sumako. Tem o mesmo som de nome que Kana (grafado como 'Cana' na localização para diferenciar), mas uma personalidade oposta: cheia de energia e apaixonada por esportes, mesmo vivendo no hospital."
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
