import type { DocLocale } from '../../docs/locales.ts';

const providers = {
  tiktok: 'https://github.com/RemakeLive/tiktools-provider-tiktok',
  twitch: 'https://github.com/RemakeLive/tiktools-provider-twitch',
  sdk: 'https://github.com/RemakeLive/tiktools-provider-sdk',
} as const;
export { providers };

type ProviderCopy = { sample: string; preview: string; chat: string; rule: string; points: string; received: string; waiting: string; title: string; lead: string; initial: string; available: string; note: string; sdk: string };
export const providerContent: Record<DocLocale, ProviderCopy> = {
  en: {
    sample: "Test signal", preview: "Simulated chat event", chat: "Chat", rule: "Rule", points: "Points", received: "Signal received", waiting: "Ready for a sample event",
    title: 'Your stream, your provider', lead: 'Independent live providers connect your platform to TikTools’ feed, rules and points.',
    initial: 'Original provider', available: 'Also available', note: 'Provider availability and supported events depend on your installed version and platform. The rose machine is a TikTok example, not a requirement.', sdk: 'Build a provider',
  },
  es: {
    sample: "Probar señal", preview: "Evento de chat simulado", chat: "Chat", rule: "Regla", points: "Puntos", received: "Señal recibida", waiting: "Listo para un evento de ejemplo",
    title: 'Tu directo, tu proveedor', lead: 'Los proveedores independientes conectan tu plataforma con el feed, las reglas y los puntos de TikTools.',
    initial: 'Proveedor inicial', available: 'También disponible', note: 'La disponibilidad y los eventos dependen de la versión instalada y la plataforma. La máquina de rosas es un ejemplo de TikTok, no un requisito.', sdk: 'Crear un proveedor',
  },
  pt: {
    sample: "Testar sinal", preview: "Evento de chat simulado", chat: "Chat", rule: "Regra", points: "Pontos", received: "Sinal recebido", waiting: "Pronto para um evento de exemplo",
    title: 'Sua live, seu provedor', lead: 'Provedores independentes conectam sua plataforma ao feed, às regras e aos pontos do TikTools.',
    initial: 'Provedor inicial', available: 'Também disponível', note: 'A disponibilidade e os eventos dependem da versão instalada e da plataforma. A máquina de rosas é um exemplo do TikTok, não um requisito.', sdk: 'Criar um provedor',
  },
  fr: {
    sample: "Tester le signal", preview: "Événement de chat simulé", chat: "Chat", rule: "Règle", points: "Points", received: "Signal reçu", waiting: "Prêt pour un événement exemple",
    title: 'Votre direct, votre fournisseur', lead: 'Des fournisseurs indépendants relient votre plateforme au fil, aux règles et aux points de TikTools.',
    initial: 'Fournisseur initial', available: 'Également disponible', note: 'La disponibilité et les événements dépendent de la version installée et de la plateforme. La machine à roses est un exemple TikTok, pas une obligation.', sdk: 'Créer un fournisseur',
  },
  zh: {
    sample: "测试信号", preview: "模拟聊天事件", chat: "聊天", rule: "规则", points: "积分", received: "已收到信号", waiting: "等待示例事件",
    title: '你的直播，你的提供方', lead: '独立的直播提供方将平台连接到 TikTools 的事件流、规则和积分系统。',
    initial: '首个提供方', available: '也可使用', note: '可用性和事件类型取决于已安装的版本及平台。玫瑰机器是 TikTok 的示例，并非使用要求。', sdk: '开发提供方',
  },
  ja: {
    sample: "信号を試す", preview: "チャットのサンプルイベント", chat: "チャット", rule: "ルール", points: "ポイント", received: "信号を受信", waiting: "サンプルイベントを待機中",
    title: '配信に合ったプロバイダー', lead: '独立した配信プロバイダーが、プラットフォームを TikTools のフィード、ルール、ポイントにつなぎます。',
    initial: '最初のプロバイダー', available: 'こちらも利用可能', note: '利用可能なプロバイダーやイベントは、インストールしたバージョンとプラットフォームによって異なります。バラのマシンは TikTok の一例であり、必須ではありません。', sdk: 'プロバイダーを作る',
  },
};
