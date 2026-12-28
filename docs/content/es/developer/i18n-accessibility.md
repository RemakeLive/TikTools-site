---
title: "Internacionalización y accesibilidad"
docId: "developer.i18n-accessibility"
translationKey: "developer.i18n-accessibility"
locale: "es"
audience: "developer"
featureStatus: "available"
contentStatus: "reviewed"
sourceLocale: "en"
sourceRevision: "a00e3b5b4c0a1f64fa61b92e8d62cef6b05f4e851db90ea3557d561464a3eef2"
translationRevision: "90c3ce70b03e7ab309bdd44590ee85406d37881b294587555e3666f564fcf8ed"
order: 120
---

# Internacionalización y accesibilidad {#internationalization-and-accessibility}

<span id="goal-and-prerequisites"></span>

Prueba una pantalla en seis idiomas con teclado, pantalla táctil y lector de pantalla.

[capas frontend](frontend.md)

## Añadir contenido localizado {#add-localized-content}

El catálogo está en `src/web/shared/i18n/`. Inglés es la referencia tipada; los demás catálogos compatibles se cargan bajo demanda. `activateLocale` carga los mensajes y actualiza `document.documentElement.lang`. Guarda la preferencia mediante el almacén existente, sin crear otra clave de almacenamiento local.

<DocSteps>

1. Añade la clave semántica al catálogo inglés y a sus módulos equivalentes en los otros idiomas.
2. Conserva identificadores API, rutas de eventos y recursos guardados; traduce sus etiquetas visibles.
3. Usa interpolación para textos variables y las utilidades compartidas de formato.
4. Para descriptores de plugins, emplea `{default,i18key}` y los catálogos integrados por el host. Nunca interpreta como HTML los textos traducidos o proporcionados por plugins.

</DocSteps>

## Conservar la semántica de los controles {#preserve-control-semantics}

Prefiere `BaseTextField`, `BaseFormRow`, `BaseDialog`, pestañas y componentes de estado. Un texto de ejemplo no reemplaza una etiqueta accesible. Los botones de icono necesitan nombre localizado. La validación debe identificar el campo y exponer su invalidez; el color no basta para comunicar errores. Conserva retorno del foco, Escape, selección mediante teclado y contornos visibles.

```sh
bun scripts/task.ts test web i18n
bun scripts/task.ts test web catalogs
bun scripts/task.ts test web BaseDialog
bun scripts/task.ts frontend-lint
```

En revisión manual, recorre todo con Tab, abre/cierra el diálogo, cambia idioma mientras está abierto y repite con ancho estrecho. Las acciones de estado visibles al pasar el cursor también deben aparecer con foco y estar disponibles al tocar.

## Resultado esperado y estado {#expected-result-and-status}

El tipado y las comprobaciones de catálogos detectan claves ausentes; los controles compartidos implementan teclado y ARIA. Esto no certifica automáticamente la accesibilidad de cada pantalla compuesta. Rankings sigue oculto aunque tenga traducciones.

## Recuperación {#recovery}

Si aparece texto sin traducir, revisa carga diferida y nombre exacto de la clave antes de añadir inglés dentro del componente. Si desaparece el foco, inspecciona el control receptor de atributos y el destino de retorno. La [implementación i18n](https://github.com/RemakeLive/remakelive-studio/blob/remake/src/web/shared/i18n/i18n.ts) y las pruebas definen el comportamiento actual; [componentes](components/index.md) presenta las entradas compartidas.

<span id="operational-details"></span>

<details>
<summary>Detalles de operación</summary>

Detección: `tiktok-live-locale` guardado → `navigator.languages` → inglés. `normalizeLocale` normaliza regiones y `jp` → `ja`. Códigos/regiones: `en/en-US`, `es/es-ES`, `pt/pt-BR`, `fr/fr-FR`, `zh/zh-CN`, `ja/ja-JP`; usa formatCount/formatDate de `intl.ts`. `activateLocale` carga mensajes/lang; `useLocaleStore().setLocale` además persiste y prepara preferencias de mejor esfuerzo. Usa store para ajustes. Inglés es fallback; zh/ja cargan módulos de mensajes host. Para nuevo idioma actualiza supported-locales, loaders, catálogos/host, regiones, tests de preferencias y claves/placeholders/plurales/compilación, y rutas docs/sitio. Conserva IDs/API y parámetros.

Usa tokens de espacio/tipo/control/foco/capas. Puntero grueso o ancho menor de 700px eleva controles a 44px; navegación cambia bajo 900px y filas bajo 600px, independientemente. Movimiento reducido deja duraciones a cero. Prueba tacto también en escritorio ancho. La app es oscura globalmente; override claro solo aplica a JSON.

Teclado: pestañas usan flechas/Home/End y selección automática; selects flechas/Home/End/Enter y Escape cancela; menús devuelven foco al disparador. Diálogos usan showModal nativo, pero `closable=false` bloquea Escape y cerrar desmonta contenido. Conserva borradores en propietario y verifica foco inicial/retorno. Botones icono requieren `label`; `hint`/tooltip explica, no nombra. Tooltip espera 500ms en hover/foco, cierra con Escape y respeta top layer del diálogo. Revisa flujos reales de teclado/asistencia; unit tests no certifican pantalla completa.

</details>
