/** Landing page copy per locale. Independent from the docs home content. */
export interface LandingContent {
  eyebrow: string;
  title: string;
  subtitle: string;
  tryDemo: string;
  download: string;
  readDocs: string;
  featuresTitle: string;
  features: Array<{ title: string; text: string; guide: string }>;
  showcaseTitle: string;
  showcaseText: string;
  ctaTitle: string;
  ctaText: string;
}

export const landingContent: Record<string, LandingContent> = {
  en: {
    eyebrow: 'TikTools for TikTok LIVE',
    title: 'Your LIVE. Your rules.',
    subtitle: 'Connect TikTok LIVE, turn audience events into automations, and design overlays for OBS — all from one native desktop app.',
    tryDemo: 'Try the live demo',
    download: 'Download TikTools',
    readDocs: 'Read the docs',
    featuresTitle: 'Built for streamers who automate',
    features: [
      { title: 'Real-time event feed', text: 'Chat, gifts, likes and follows arrive in one searchable feed, with viewer profiles and points.', guide: 'live/feed.html' },
      { title: 'Automations without code', text: 'React to events with rules you design visually: sounds, overlays, actions and delays.', guide: 'automations/first-rule.html' },
      { title: 'OBS overlays', text: 'Browser sources that render your community activity inside your stream layout.', guide: 'overlays/' },
    ],
    showcaseTitle: 'See it running',
    showcaseText: 'This is the real interface with fictional data. Step through a live session below.',
    ctaTitle: 'Take it to your next LIVE',
    ctaText: 'Install TikTools for Windows or Linux, connect a creator, and watch your first events arrive.',
  },
  es: {
    eyebrow: 'TikTools para TikTok LIVE',
    title: 'Tu LIVE. Tus reglas.',
    subtitle: 'Conecta TikTok LIVE, convierte los eventos de tu audiencia en automatizaciones y diseña overlays para OBS, todo en una app de escritorio.',
    tryDemo: 'Probar la demo en vivo',
    download: 'Descargar TikTools',
    readDocs: 'Leer los docs',
    featuresTitle: 'Hecho para streamers que automatizan',
    features: [
      { title: 'Feed en tiempo real', text: 'Chat, regalos, likes y seguidores en un solo feed buscable, con perfiles y puntos.', guide: 'live/feed.html' },
      { title: 'Automatizaciones sin código', text: 'Reacciona a los eventos con reglas visuales: sonidos, overlays, acciones y retrasos.', guide: 'automations/first-rule.html' },
      { title: 'Overlays para OBS', text: 'Fuentes de navegador que muestran la actividad de tu comunidad dentro de tu streaming.', guide: 'overlays/' },
    ],
    showcaseTitle: 'Míralo funcionando',
    showcaseText: 'Esta es la interfaz real con datos ficticios. Recorre una sesión en vivo abajo.',
    ctaTitle: 'Llévalo a tu próximo LIVE',
    ctaText: 'Instala TikTools para Windows o Linux, conecta a un creador y mira llegar tus primeros eventos.',
  },
  pt: {
    eyebrow: 'TikTools para TikTok LIVE',
    title: 'Sua LIVE. Suas regras.',
    subtitle: 'Conecte o TikTok LIVE, transforme eventos do público em automações e crie overlays para o OBS — tudo em um app nativo para desktop.',
    tryDemo: 'Experimentar a demo ao vivo',
    download: 'Baixar o TikTools',
    readDocs: 'Ler a documentação',
    featuresTitle: 'Feito para quem transmite e automatiza',
    features: [
      { title: 'Feed de eventos em tempo real', text: 'Chat, presentes, curtidas e seguidores em um feed único e pesquisável, com perfis e pontos.', guide: 'live/feed.html' },
      { title: 'Automações sem código', text: 'Reaja a eventos com regras visuais: sons, overlays, ações e atrasos.', guide: 'automations/first-rule.html' },
      { title: 'Overlays para o OBS', text: 'Fontes de navegador que mostram a atividade da sua comunidade dentro da sua transmissão.', guide: 'overlays/' },
    ],
    showcaseTitle: 'Veja funcionando',
    showcaseText: 'Esta é a interface real com dados fictícios. Percorra uma sessão ao vivo abaixo.',
    ctaTitle: 'Leve para a sua próxima LIVE',
    ctaText: 'Instale o TikTools para Windows ou Linux, conecte um criador e veja os primeiros eventos chegarem.',
  },
  fr: {
    eyebrow: 'TikTools pour TikTok LIVE',
    title: 'Votre LIVE. Vos règles.',
    subtitle: 'Connectez TikTok LIVE, transformez les événements de votre public en automatisations et concevez des overlays pour OBS, le tout dans une app de bureau native.',
    tryDemo: 'Essayer la démo en direct',
    download: 'Télécharger TikTools',
    readDocs: 'Lire la documentation',
    featuresTitle: 'Conçu pour les streamers qui automatisent',
    features: [
      { title: 'Flux d’événements en temps réel', text: 'Chat, cadeaux, likes et abonnements dans un seul flux recherchable, avec profils et points.', guide: 'live/feed.html' },
      { title: 'Automatisations sans code', text: 'Réagissez aux événements avec des règles visuelles : sons, overlays, actions et délais.', guide: 'automations/first-rule.html' },
      { title: 'Overlays pour OBS', text: 'Des sources navigateur qui affichent l’activité de votre communauté dans votre stream.', guide: 'overlays/' },
    ],
    showcaseTitle: 'Voyez-le fonctionner',
    showcaseText: 'C’est la vraie interface avec des données fictives. Parcourez une session en direct ci-dessous.',
    ctaTitle: 'Emmenez-le à votre prochain LIVE',
    ctaText: 'Installez TikTools pour Windows ou Linux, connectez un créateur et voyez vos premiers événements arriver.',
  },
  zh: {
    eyebrow: 'TikTools 连接 TikTok LIVE',
    title: '你的 LIVE，你的规则。',
    subtitle: '连接 TikTok LIVE，把观众互动变成自动化，并为 OBS 设计叠加层——全部在一个原生桌面应用中完成。',
    tryDemo: '试用实时演示',
    download: '下载 TikTools',
    readDocs: '阅读文档',
    featuresTitle: '为自动化主播而建',
    features: [
      { title: '实时事件流', text: '聊天、礼物、点赞和关注汇聚在一个可搜索的事件流中，附带观众资料和积分。', guide: 'live/feed.html' },
      { title: '零代码自动化', text: '用可视化规则响应事件：声音、叠加层、动作和延迟。', guide: 'automations/first-rule.html' },
      { title: 'OBS 叠加层', text: '在直播布局中渲染社区动态的浏览器源。', guide: 'overlays/' },
    ],
    showcaseTitle: '看它运行起来',
    showcaseText: '这是使用虚构数据的真实界面。在下面逐步体验一场直播。',
    ctaTitle: '把它带到你的下一场直播',
    ctaText: '为 Windows 或 Linux 安装 TikTools，连接一位创作者，看着你的第一批事件到来。',
  },
  ja: {
    eyebrow: 'TikTools for TikTok LIVE',
    title: 'あなたのLIVE。あなたのルール。',
    subtitle: 'TikTok LIVEに接続し、視聴者のイベントを自動化に変え、OBS向けオーバーレイをデザインできます。すべてを1つのネイティブデスクトップアプリで。',
    tryDemo: 'ライブデモを試す',
    download: 'TikToolsをダウンロード',
    readDocs: 'ドキュメントを読む',
    featuresTitle: '自動化する配信者のために',
    features: [
      { title: 'リアルタイムイベントフィード', text: 'チャット、ギフト、いいね、フォローを検索可能な1つのフィードに。視聴者プロフィールとポイント付き。', guide: 'live/feed.html' },
      { title: 'ノーコード自動化', text: 'イベントに視覚的ルールで反応：サウンド、オーバーレイ、アクション、遅延。', guide: 'automations/first-rule.html' },
      { title: 'OBSオーバーレイ', text: '配信レイアウト内にコミュニティの動きを表示するブラウザソース。', guide: 'overlays/' },
    ],
    showcaseTitle: '実際に動く様子を見る',
    showcaseText: 'これは架空データを使った本物のインターフェースです。下のライブセッションをステップで進めてみてください。',
    ctaTitle: '次のLIVEへ持ち込もう',
    ctaText: 'WindowsまたはLinuxにTikToolsをインストールし、クリエイターを接続して、最初に届くイベントを見てみましょう。',
  },
};
