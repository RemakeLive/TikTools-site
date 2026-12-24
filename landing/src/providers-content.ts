import type { DocLocale } from '../../docs/locales.ts';

const providers = {
  tiktok: 'https://github.com/RemakeLive/tiktools-provider-tiktok',
  twitch: 'https://github.com/RemakeLive/tiktools-provider-twitch',
  sdk: 'https://github.com/RemakeLive/tiktools-provider-sdk',
} as const;
export { providers };

type ProviderCopy = { title: string; lead: string; initial: string; available: string; extensible: string; note: string; sdk: string };
export const providerContent: Record<DocLocale, ProviderCopy> = {
  en: {
    title: 'Your stream, your provider', lead: 'TikTok LIVE was the first connection. TikTools is designed around standalone live providers, so the same feed, rules and points can work with more platforms.',
    initial: 'Original provider', available: 'Also available', extensible: 'More platforms', note: 'Provider availability and supported events depend on your installed version and platform. The rose machine is a TikTok example, not a requirement.', sdk: 'Build a provider',
  },
  es: {
    title: 'Tu directo, tu proveedor', lead: 'TikTok LIVE fue la primera conexión. TikTools utiliza proveedores de directos independientes para compartir el feed, las reglas y los puntos entre plataformas.',
    initial: 'Proveedor inicial', available: 'También disponible', extensible: 'Más plataformas', note: 'La disponibilidad y los eventos dependen de la versión instalada y la plataforma. La máquina de rosas es un ejemplo de TikTok, no un requisito.', sdk: 'Crear un proveedor',
  },
  pt: {
    title: 'Sua live, seu provedor', lead: 'TikTok LIVE foi a primeira conexão. O TikTools usa provedores independentes para compartilhar feed, regras e pontos entre plataformas.',
    initial: 'Provedor inicial', available: 'Também disponível', extensible: 'Mais plataformas', note: 'A disponibilidade e os eventos dependem da versão instalada e da plataforma. A máquina de rosas é um exemplo do TikTok, não um requisito.', sdk: 'Criar um provedor',
  },
  fr: {
    title: 'Votre direct, votre fournisseur', lead: 'TikTok LIVE a été la première connexion. TikTools utilise des fournisseurs indépendants pour partager le fil, les règles et les points entre plateformes.',
    initial: 'Fournisseur initial', available: 'Également disponible', extensible: 'Plus de plateformes', note: 'La disponibilité et les événements dépendent de la version installée et de la plateforme. La machine à roses est un exemple TikTok, pas une obligation.', sdk: 'Créer un fournisseur',
  },
  zh: {
    title: '你的直播，你的提供方', lead: 'TikTok LIVE 是首个连接平台。TikTools 采用独立的直播提供方架构，让更多平台共享事件流、规则和积分。',
    initial: '首个提供方', available: '也可使用', extensible: '更多平台', note: '可用性和事件类型取决于已安装的版本及平台。玫瑰机器是 TikTok 的示例，并非使用要求。', sdk: '开发提供方',
  },
  ja: {
    title: '配信に合ったプロバイダー', lead: 'TikTok LIVE が最初の接続先でした。TikTools は独立した配信プロバイダーを使い、複数のプラットフォームでフィード、ルール、ポイントを共有できます。',
    initial: '最初のプロバイダー', available: 'こちらも利用可能', extensible: 'さらに多くのプラットフォーム', note: '利用可能なプロバイダーやイベントは、インストールしたバージョンとプラットフォームによって異なります。バラのマシンは TikTok の一例であり、必須ではありません。', sdk: 'プロバイダーを作る',
  },
};
