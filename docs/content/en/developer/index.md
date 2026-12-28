---
title: "Develop TikTools"
docId: "developer.overview"
translationKey: "developer.overview"
locale: "en"
audience: "developer"
featureStatus: "available"
contentStatus: "reviewed"
sourceLocale: "en"
sourceRevision: "3aca8ab5cd308855f57e5e9e8ff6b81bb3b3ff37253c545b75271ffd5aa2533e"
translationRevision: "3aca8ab5cd308855f57e5e9e8ff6b81bb3b3ff37253c545b75271ffd5aa2533e"
order: 0
---

# Develop TikTools {#develop-tiktools}

Start the smallest environment that can verify your change.

[development setup](setup.md)

## Choose an entry point {#choose-an-entry-point}

| Work | Entry point | What it establishes |
| --- | --- | --- |
| Vue components and stores | Vite, Vitest and the injected ControlClient | Interface behavior; no native window validation. |
| Desktop integration | `bun run start` | Development WebView and IPC integration. |
| Native services | Targeted Cargo tests | Core contracts, persistence and service behavior. |
| Headless browser access | `bun run dev` | A native host, local adapter and Vite with pairing. |
| [TikTools-site](https://github.com/RemakeLive/TikTools-site) | `bun run docs:dev` | VizePress · `docs/content` |
| Public demo | Separate demo entry and simulated transport | Fictional deterministic scenarios, not upstream services. |

## Source ownership {#source-ownership}

- `crates/tiktools-core`: services, operations and SQLite. It does not depend on a WebView.
- `crates/tiktools-control-api`: registry, JSON-RPC routing, IPC and discovery.
- `crates/tiktools-desktop`: Winit/Wry, UI-thread bridge, lifecycle and packaged assets.
- `src/web/app`: bootstrap, router and shell. `pages` compose `widgets` and `features`; `entities` own domain stores/contracts; `shared` holds reusable UI and infrastructure.
- `src/automation/contracts/generated`: versioned frontend event contracts generated from Rust. Do not retype these schemas in a demo or guide.
- [tiktools-plugin-sdk](https://github.com/RemakeLive/tiktools-plugin-sdk) · [plugins-example-tiktools](https://github.com/RemakeLive/plugins-example-tiktools)

## Contribution boundary {#contribution-boundary}

Keep native, local-browser, remote-controller and demo entry points explicit. Absence of a native host is an error in a real entry point; it must not silently select a mock. Dispose listeners, subscriptions and timers with the owning scope. Keep Rust/Bun lockfiles and required CI gates intact.

User installation belongs in the [user guide](../user/installation.md). These development checks do not establish real TikTok connectivity, OBS rendering, native WebView compatibility or two-computer collaboration by themselves.
