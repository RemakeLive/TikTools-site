import type { DocLocale } from '../../docs/locales.ts';

export const alertKinds = ['gift', 'follow', 'comment'] as const;
export type AlertKind = typeof alertKinds[number];

/** Landing page copy per locale. Independent from the docs home content. */
export interface LandingContent {
  title: string;
  accent: string;
  subtitle: string;
  openApp: string;
  tryDemo: string;
  download: string;
  featuresNav: string;
  sent: string;
  alertTypes: Record<AlertKind, string>;
  welcome: string;
  followMessage: string;
  comment: string;
  nextAlert: string;
  replay: string;
  previewTitle: string;
  previewText: string;
  viewer: string;
  roses: string;
  reset: string;
  pointsTitle: string;
  pointsText: string;
  rate: string;
  messages: string;
  point: string;
  points: string;
  pointGuide: string;
  showcaseTitle: string;
  faq: string;
  ctaTitle: string;
  ctaText: string;
  install: string;
  docs: string;
  readDocs: string;
}

export const landingContent: Record<DocLocale, LandingContent> = {
  en: {
    title: "Turn live events",
    accent: "into live interactions",
    subtitle: "Trigger alerts, play sounds and reward your viewers.",
    openApp: "Open web app",
    tryDemo: "Try demo with sample data",
    download: "Download",
    featuresNav: "Features",
    sent: "sent a Rose",
    alertTypes: { gift: "Gift", follow: "Follow", comment: "Comment" },
    welcome: "Welcome message",
    followMessage: "Thanks for following!",
    comment: "What a finish!",
    nextAlert: "Next alert",
    replay: "Replay",
    previewTitle: "Make it rain roses",
    previewText: "Pick an event, change the words and move the slider: as many roses fall as your viewer sends. This is one example of how an alert can look on your stream.",
    viewer: "Viewer name",
    roses: "Roses",
    reset: "Reset example",
    pointsTitle: "Give points for chat",
    pointsText: "Decide what a message is worth. Here each message is a stack, and each coin in it is a point.",
    rate: "Points per message",
    messages: "Messages",
    point: "point",
    points: "points",
    pointGuide: "Set up point rules",
    showcaseTitle: "Explore RemakeLive Studio",
    faq: "Before you go live",
    ctaTitle: "Now plug it into your LIVE",
    ctaText: "Download the package for Windows or Linux and choose your live provider.",
    install: 'Installation guide',
    docs: 'Docs',
    readDocs: 'Read the docs',
  },
  es: {
    title: "Convierte eventos en vivo",
    accent: "en interacciones",
    subtitle: "Conecta tu plataforma de streaming, activa alertas y sonidos, y premia con puntos a tus espectadores.",
    openApp: "Abrir app web",
    tryDemo: "Probar demo con datos de ejemplo",
    download: "Descargar",
    featuresNav: "Funciones",
    sent: "envió una rosa",
    alertTypes: { gift: "Regalo", follow: "Seguidor", comment: "Comentario" },
    welcome: "Bienvenida",
    followMessage: "¡Gracias por seguirme!",
    comment: "¡Qué buena partida!",
    nextAlert: "Siguiente alerta",
    replay: "Repetir",
    previewTitle: "Haz que lluevan rosas",
    previewText: "Elige un evento, cambia el texto y mueve el control: caen tantas rosas como mande tu espectador. Es un ejemplo de cómo puede verse una alerta en tu directo.",
    viewer: "Nombre del espectador",
    roses: "Rosas",
    reset: "Restablecer ejemplo",
    pointsTitle: "Da puntos por participar",
    pointsText: "Decide cuánto vale un mensaje. Aquí cada mensaje es una pila y cada moneda, un punto.",
    rate: "Puntos por mensaje",
    messages: "Mensajes",
    point: "punto",
    points: "puntos",
    pointGuide: "Configurar puntos",
    showcaseTitle: "Explora RemakeLive Studio",
    faq: "Antes de salir en vivo",
    ctaTitle: "Ahora enchúfala a tu LIVE",
    ctaText: "Descarga el paquete para Windows o Linux y elige tu proveedor de directos.",
    install: 'Guía de instalación',
    docs: 'Guías',
    readDocs: 'Documentación',
  },
  pt: {
    title: "Eventos da LIVE",
    accent: "em interações ao vivo",
    subtitle: "Conecte sua plataforma de streaming, dispare alertas e sons e recompense seu público com pontos.",
    openApp: "Abrir app web",
    tryDemo: "Testar demo com dados de exemplo",
    download: "Baixar",
    featuresNav: "Recursos",
    sent: "enviou uma rosa",
    alertTypes: { gift: "Presente", follow: "Seguidor", comment: "Comentário" },
    welcome: "Boas-vindas",
    followMessage: "Obrigado por seguir!",
    comment: "Que jogada incrível!",
    nextAlert: "Próximo alerta",
    replay: "Repetir",
    previewTitle: "Faça chover rosas",
    previewText: "Escolha um evento, mude o texto e mova o controle: caem tantas rosas quantas o espectador enviar. É um exemplo de como um alerta pode aparecer na sua LIVE.",
    viewer: "Nome do espectador",
    roses: "Rosas",
    reset: "Redefinir exemplo",
    pointsTitle: "Dê pontos pelo chat",
    pointsText: "Decida quanto vale uma mensagem. Aqui cada mensagem é uma pilha e cada moeda, um ponto.",
    rate: "Pontos por mensagem",
    messages: "Mensagens",
    point: "ponto",
    points: "pontos",
    pointGuide: "Configurar pontos",
    showcaseTitle: "Explore o RemakeLive Studio",
    faq: "Antes de entrar ao vivo",
    ctaTitle: "Agora ligue na sua LIVE",
    ctaText: "Baixe o pacote para Windows ou Linux e escolha seu provedor.",
    install: 'Guia de instalação',
    docs: 'Guias',
    readDocs: 'Ler a documentação',
  },
  fr: {
    title: "Vos événements LIVE",
    accent: "en interactions en direct",
    subtitle: "Connectez votre plateforme de streaming, déclenchez des alertes et des sons et récompensez votre public avec des points.",
    openApp: "Ouvrir l’appli web",
    tryDemo: "Essayer avec des données fictives",
    download: "Télécharger",
    featuresNav: "Fonctions",
    sent: "a offert une rose",
    alertTypes: { gift: "Cadeau", follow: "Abonné", comment: "Commentaire" },
    welcome: "Bienvenue",
    followMessage: "Merci de me suivre !",
    comment: "Quelle partie !",
    nextAlert: "Alerte suivante",
    replay: "Rejouer",
    previewTitle: "Faites pleuvoir des roses",
    previewText: "Choisissez un événement, changez le texte et déplacez le curseur : il tombe autant de roses que votre spectateur en envoie. C’est un exemple de ce que peut donner une alerte dans votre direct.",
    viewer: "Nom du spectateur",
    roses: "Roses",
    reset: "Réinitialiser",
    pointsTitle: "Des points pour le chat",
    pointsText: "Décidez de la valeur d’un message. Ici, chaque message est une pile et chaque pièce, un point.",
    rate: "Points par message",
    messages: "Messages",
    point: "point",
    points: "points",
    pointGuide: "Configurer les points",
    showcaseTitle: "Découvrez RemakeLive Studio",
    faq: "Avant le direct",
    ctaTitle: "Branchez-la sur votre LIVE",
    ctaText: "Téléchargez le paquet pour Windows ou Linux et choisissez votre fournisseur.",
    install: 'Guide d’installation',
    docs: 'Guides',
    readDocs: 'Lire la documentation',
  },
  zh: {
    title: "把直播事件",
    accent: "变成实时互动",
    subtitle: "连接你的直播平台，触发提醒和音效，并用积分奖励观众。",
    openApp: "打开网页版",
    tryDemo: "使用示例数据体验演示",
    download: "下载",
    featuresNav: "功能",
    sent: "送出玫瑰",
    alertTypes: { gift: "礼物", follow: "关注", comment: "评论" },
    welcome: "欢迎语",
    followMessage: "感谢你的关注！",
    comment: "这一局太精彩了！",
    nextAlert: "下一条提醒",
    replay: "重播",
    previewTitle: "下一场玫瑰雨",
    previewText: "选一个事件，改改文字，再拖动滑块：观众送多少朵玫瑰，就落下多少朵。这只是直播提醒的一种样子。",
    viewer: "观众名称",
    roses: "玫瑰数量",
    reset: "重置示例",
    pointsTitle: "聊天赚积分",
    pointsText: "每条消息值多少，由你决定。这里每条消息是一摞，每枚硬币是一个积分。",
    rate: "每条消息积分",
    messages: "消息数量",
    point: "积分",
    points: "积分",
    pointGuide: "设置积分规则",
    showcaseTitle: "探索 RemakeLive Studio",
    faq: "开播前",
    ctaTitle: "现在，接上你的直播",
    ctaText: "下载 Windows 或 Linux 安装包，并选择直播提供方。",
    install: '安装指南',
    docs: '文档',
    readDocs: '阅读文档',
  },
  ja: {
    title: "LIVE のイベントを",
    accent: "リアルタイムの交流に",
    subtitle: "配信プラットフォームに接続し、通知や効果音を再生して、視聴者にポイントを贈れます。",
    openApp: "ウェブアプリを開く",
    tryDemo: "サンプルデータでデモを試す",
    download: "ダウンロード",
    featuresNav: "機能",
    sent: "がバラを贈りました",
    alertTypes: { gift: "ギフト", follow: "フォロー", comment: "コメント" },
    welcome: "歓迎メッセージ",
    followMessage: "フォローありがとう！",
    comment: "今のプレイ、すごい！",
    nextAlert: "次の通知",
    replay: "再生",
    previewTitle: "バラの雨を降らせよう",
    previewText: "イベントを選び、文字を変えて、スライダーを動かしてみてください。視聴者が贈った数だけバラが降ります。配信で見せる通知の一例です。",
    viewer: "視聴者名",
    roses: "バラの数",
    reset: "例をリセット",
    pointsTitle: "チャットでポイントを付与",
    pointsText: "1 件のメッセージの価値を決めましょう。ここでは 1 件が 1 つの山、コイン 1 枚が 1 ポイントです。",
    rate: "メッセージごとのポイント",
    messages: "メッセージ数",
    point: "ポイント",
    points: "ポイント",
    pointGuide: "ポイントを設定",
    showcaseTitle: "RemakeLive Studio を体験",
    faq: "配信の前に",
    ctaTitle: "さあ、あなたの LIVE につなごう",
    ctaText: "Windows 版か Linux 版をダウンロードして、配信プロバイダーを選択してください。",
    install: 'インストールガイド',
    docs: 'ガイド',
    readDocs: 'ドキュメントを読む',
  },
};
