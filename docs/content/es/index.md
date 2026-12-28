---
title: "Documentación de TikTools"
docId: site.home
translationKey: site.home
locale: es
audience: all
featureStatus: available
contentStatus: reviewed
sourceLocale: en
sourceRevision: "dbb07d0e3d406382bc79d34ec6625f8a29a7b8e89a7b5bdadf22532a5a2c74b9"
translationRevision: "6f373671012bd635583bda10b3ac3c44af92d92297f59e201766db732df6c76c"
layout: page
order: 0
---

<DocsHome>

<template #intro>

# Documentación de TikTools {#tiktools-documentation}

Configura tu primera transmisión, automatiza eventos del chat o crea un plugin.

</template>

<template #actions="{ demoHref }">

<a :href="demoHref" target="_self">Prueba TikTools</a>

</template>

<template #start>

## Primeros pasos {#start-here}

1. [**Revisa los requisitos** <span>Encuentra la configuración para tu sistema.</span>](./user/requirements.md)
2. [**Instala TikTools** <span>Descarga y abre un binario publicado.</span>](./user/installation.md)
3. [**Conecta un LIVE** <span>Ve los primeros eventos en el feed en vivo.</span>](./user/first-live.md)

</template>

<template #directory>

## Explora las guías {#explore-the-guides}

</template>

<template #user>

### [Guías de usuario](./user/index.md) {#user-guides}

Prepara tu transmisión, responde a tu audiencia y simplifica las tareas diarias. Empieza aquí si utilizas la app.

- [Usa TikTools en tu navegador](./user/web-app.md)
- [Crea tu primera automatización](./user/automations/first-rule.md)
- [Configura OBS y overlays](./user/overlays/index.md)
- [Conoce los puntos de espectadores](./user/points/rules.md)

</template>

<template #developer>

### [Guías de desarrollo](./developer/index.md) {#developer-guides}

Trabaja con el host Rust, la interfaz Vue y la API de control tipada. Empieza aquí si desarrollas o amplías la app.

- [Prepara tu entorno de desarrollo](./developer/setup.md)
- [Explora la arquitectura y los contratos](./developer/architecture.md)
- [Crea tu primer plugin](./developer/plugins/quickstart.md)

</template>

<template #resources>

## Recursos {#resources}

- [**Referencia de componentes UI** <span>17 familias con ejemplos y código fuente.</span>](./developer/components/index.md)
- [**Solución de problemas** <span>Consulta diagnósticos y resuelve errores comunes.</span>](./user/preferences/troubleshooting.md)
- [**Notas de versiones** <span>Revisa los cambios antes de actualizar.</span>](./releases/index.md)

</template>

<template #footer>

Los ejemplos usan datos ficticios y guardan sus cambios dentro de la demo. Cada guía indica los requisitos y las funciones experimentales.

[Código en GitHub](https://github.com/RemakeLive/TikTools-app)

</template>

</DocsHome>
