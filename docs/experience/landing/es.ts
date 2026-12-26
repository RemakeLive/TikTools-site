import type { LandingCopy } from './types.ts';

export default {
  keys: { feed: 'En directo', inspector: 'Espectadores', automation: 'Automatizar', points: 'Puntos' },
  alerts: 'Probar alertas',
  connect: 'Conectar',
  connectHint: 'Pulsa ▶ para iniciar la guía con un nombre de ejemplo. Cuando estés listo, pulsa Conectar.',
  alertsHint: 'Revisa e instala Stage Alerts. En la pestaña del plugin, elige un evento, ajusta el mensaje y la duración y pulsa Reproducir.',
  stageHint: 'Mira cómo llegan los eventos y abre el perfil de un espectador.',
  feed: 'Feed en vivo',
  inspector: 'Inspector de espectadores',
  inspectorHint: 'Abre a cualquier espectador para ver su perfil, puntos y regalos.',
  featuresEyebrow: 'De la conexión a tu escena',
  featuresTitle: 'Dale forma a tu próximo LIVE',
  featuresDescription: 'Recibe eventos, crea automatizaciones, configura puntos. Explora cada herramienta y continúa con su guía paso a paso.',
  desktop: 'Para Windows y Linux',
  localDemo: 'Sin instalación · Datos ficticios',
} satisfies LandingCopy;
