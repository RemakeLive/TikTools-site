---
title: "Use TikTools"
docId: "user.overview"
translationKey: "user.overview"
locale: "en"
audience: "user"
featureStatus: "available"
contentStatus: "reviewed"
sourceLocale: "en"
sourceRevision: "da079c3428204e1632a3c703e8a3d482b714e68af73ccee390082882fe51216f"
translationRevision: "da079c3428204e1632a3c703e8a3d482b714e68af73ccee390082882fe51216f"
order: 0
---

# Use TikTools {#use-tiktools}

For a public TikTok LIVE, [use TikTools in your browser](web-app.md) with a TikTools account. The Windows and Linux desktop apps run locally without sign-in and support native plugins. The steps below describe the desktop setup.

## Choose your first task {#choose-your-first-task}

1. Check the [requirements](requirements.md) and [install a released binary](installation.md). You do not need Rust, Cargo or Bun to use the desktop release.
2. [Connect to a LIVE](first-live.md), starting without a TikTok cookie when the room permits guest access.
3. Use **Live feed** to inspect events. **Points** keeps viewer totals; **Analytics** shows statistics. **Automations** connects triggers to configured actions.
4. Install optional integrations from **Plugins**. External plugin packages are distributed separately from the application.
5. Use the private URL from the local Overlay SDK as an OBS browser source on the same computer. Keep it secret.

## Available and experimental features {#available-and-experimental-features}

The main navigation exposes Live feed, Points, Analytics, Connections, Automations, Plugins and Settings. Rankings and competitions have a native engine and a direct route, but their management page is still hidden from normal navigation. Do not assume every prototype described in an older design document is a released feature.

Cloud plugin changes and reviewed Variables use explicit section controls. Automations currently compares against a local reference copy; that button does not publish profiles to Cloud. Collaboration transports and some installer handoffs remain experimental. A disabled control usually indicates a missing host capability or an unmet prerequisite.

## When something fails {#when-something-fails}

Open **Diagnostics**, keep the error source and request identifier, and record the installed app version. Avoid including cookies, invitation tokens or private variable values. Start with the error recovery in each guide, then use the support guides. The interactive demo uses fictional data and cannot establish whether your TikTok account, OBS or network works.

For source development, use the separate [developer documentation](../developer/index.md).
