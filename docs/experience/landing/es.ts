import type { LandingCopy } from './types.ts';

export default {
  keys: { feed: 'En directo', inspector: 'Espectadores', automation: 'Automatizar', points: 'Puntos' },
  alerts: 'Probar alertas',
  connect: 'Conectar',
  connectHint: 'La guía se conecta sola tras unos segundos. Pulsa pausa para explorar a tu ritmo.',
  alertsHint: 'El editor y la alerta flotante usan la misma plantilla 3D. Ajusta el mensaje y la duración y pulsa Reproducir.',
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
