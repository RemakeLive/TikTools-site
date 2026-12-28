import type { DocLocale } from '../../docs/locales.ts';

const providers = {
  tiktok: 'https://github.com/RemakeLive/remakelive-studio-provider-tiktok',
  kick: 'https://github.com/RemakeLive/remakelive-studio-provider-kick',
  twitch: 'https://github.com/RemakeLive/remakelive-studio-provider-twitch',
  sdk: 'https://github.com/RemakeLive/remakelive-studio-provider-sdk',
} as const;
export { providers };

type ProviderCopy = { title: string; lead: string; initial: string; available: string; note: string; sdk: string };
export const providerContent: Record<DocLocale, ProviderCopy> = {
  en: {
    title: 'Your stream, your provider', lead: 'Independent live providers connect your platform to the feed, rules and points in RemakeLive Studio.',
    initial: 'Original provider', available: 'Also available', note: "Connect a public TikTok LIVE in your browser. Desktop includes TikTok LIVE and Twitch. The experimental {kick} provider requires a local build.", sdk: 'Build a provider',
  },
  es: {
    title: 'Tu directo, tu proveedor', lead: 'Los proveedores independientes conectan tu plataforma con el feed, las reglas y los puntos de RemakeLive Studio.',
    initial: 'Proveedor inicial', available: 'También disponible', note: "Conecta un directo público de TikTok LIVE en la web. La app de escritorio incluye TikTok LIVE y Twitch. El proveedor experimental de {kick} requiere compilación local.", sdk: 'Crear un proveedor',
  },
  pt: {
    title: 'Sua live, seu provedor', lead: 'Provedores independentes conectam sua plataforma ao feed, às regras e aos pontos do RemakeLive Studio.',
    initial: 'Provedor inicial', available: 'Também disponível', note: "Conecte um canal público do TikTok LIVE na web. O aplicativo para computador inclui TikTok LIVE e Twitch. O provedor experimental da {kick} exige compilação local.", sdk: 'Criar um provedor',
  },
  fr: {
    title: 'Votre direct, votre fournisseur', lead: 'Des fournisseurs indépendants relient votre plateforme au fil, aux règles et aux points de RemakeLive Studio.',
    initial: 'Fournisseur initial', available: 'Également disponible', note: "Connectez un direct public TikTok LIVE sur le web. L’application de bureau inclut TikTok LIVE et Twitch. Le fournisseur expérimental {kick} nécessite une compilation locale.", sdk: 'Créer un fournisseur',
  },
  zh: {
    title: '你的直播，你的提供方', lead: '独立的直播提供方将平台连接到 RemakeLive Studio 的事件流、规则和积分系统。',
    initial: '首个提供方', available: '也可使用', note: "网页版可连接公开的 TikTok LIVE 直播间。桌面版内置 TikTok LIVE 和 Twitch。实验性的 {kick} 提供方需要在本地编译。", sdk: '开发提供方',
  },
  ja: {
    title: '配信に合ったプロバイダー', lead: '独立した配信プロバイダーが、プラットフォームを RemakeLive Studio のフィード、ルール、ポイントにつなぎます。',
    initial: '最初のプロバイダー', available: 'こちらも利用可能', note: "ウェブ版では公開中の TikTok LIVE に接続できます。デスクトップ版には TikTok LIVE と Twitch が含まれます。試験運用中の {kick} プロバイダーはローカルでのビルドが必要です。", sdk: 'プロバイダーを作る',
  },
};
