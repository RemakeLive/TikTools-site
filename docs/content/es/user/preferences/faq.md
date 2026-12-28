---
title: "Preguntas frecuentes"
docId: "user.preferences.faq"
translationKey: "user.preferences.faq"
locale: "es"
audience: "user"
featureStatus: "available"
contentStatus: "reviewed"
sourceLocale: "en"
sourceRevision: "b9fa2c3ff8a6342c573d59779c0810fd8753991ec0e7703542f9efd389b832df"
translationRevision: "b2c3e6fbd49c43cff8d66e46902285d1c4419e7f03eb72dda1899076bc9285fb"
order: 40
---

# Preguntas frecuentes {#frequently-asked-questions}

## Antes de empezar {#goal-and-prerequisites}

[requisitos](../requirements.md)

## ¿Iniciar sesión en Cloud conecta TikTok? {#does-cloud-sign-in-connect-tiktok}

No. Abre [Conexiones](../live/connections.md), elige al creador y pulsa **Conectar**. Si TikTok pide una cookie, introdúcela solo en el campo oculto de la app de escritorio.

## ¿Por qué está vacío un feed conectado? {#why-is-a-connected-feed-empty}

**Todo** → **Reanudar desplazamiento automático** → **Conexiones**

Borra la búsqueda y revisa la conexión.

## ¿Las estadísticas son solo de esta sesión? {#are-statistics-only-for-this-session}

| Alcance | Resultado |
| --- | --- |
| Escritorio | [Analíticas](../points/statistics.md) · **Personalizado** |
| Navegador | Solo la sesión actual |

## ¿Dónde están plantillas, variables y rankings? {#where-are-templates-variables-and-rankings}

- [Plantillas y perfiles](../automations/templates.md)
- **Automatizaciones** → **Variables** → [Reutilizar y revisar variables de ejecución](../automations/variables.md)
- **Puntos** → [Entender rankings y competiciones](../points/rankings.md)

## ¿Guardar sincroniza todo? {#does-saving-synchronize-everything}

Escritorio → [Cambios](../cloud/changes.md)

Revisa cada colección antes de compartir. Los perfiles web se guardan en tu cuenta.

## ¿Las pruebas son inocuas y las importaciones se ejecutan inmediatamente? {#are-tests-harmless-and-do-imports-run-immediately}

Para esta prueba vincula solo `core.log` y usa datos ficticios. El audio, HTTP y los plugins pueden causar efectos reales.

[core.log](../automations/first-rule.md) → [Importar plantillas y administrar perfiles](../automations/templates.md)

Revisa qué se activará antes de confirmar la importación o el cambio de perfil.

## Si algo falla {#expected-result-and-recovery}

[copias](backups.md) · [informe de diagnóstico](troubleshooting.md)
