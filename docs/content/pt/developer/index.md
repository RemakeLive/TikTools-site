---
title: "Desenvolva o TikTools"
docId: "developer.overview"
translationKey: "developer.overview"
locale: "pt"
audience: "developer"
featureStatus: "available"
contentStatus: "reviewed"
sourceLocale: "en"
sourceRevision: "3aca8ab5cd308855f57e5e9e8ff6b81bb3b3ff37253c545b75271ffd5aa2533e"
translationRevision: "92815c7cb5db063c78833db70036c049a354f72165e6e4bbe097d58a3b50e1e6"
order: 0
---

# Desenvolva o TikTools {#develop-tiktools}

Use o ambiente mais simples que permita verificar a mudança.

[configuração de desenvolvimento](setup.md)

## Escolha um ponto de entrada {#choose-an-entry-point}

| Trabalho | Ponto de entrada | O que comprova |
| --- | --- | --- |
| Componentes e stores Vue | Vite, Vitest e o ControlClient injetado | Comportamento da interface; sem validação de janela nativa. |
| Integração de desktop | `bun run start` | Integração de WebView e IPC de desenvolvimento. |
| Serviços nativos | Testes Cargo específicos | Contratos do núcleo, persistência e comportamento de serviços. |
| Acesso por navegador sem interface gráfica no host | `bun run dev` | Um host nativo, adaptador local e Vite com pareamento. |
| [TikTools-site](https://github.com/RemakeLive/TikTools-site) | `bun run docs:dev` | VizePress · `docs/content` |
| Demonstração pública | Entrada de demonstração separada e transporte simulado | Cenários determinísticos fictícios, não os serviços externos. |

## Responsabilidade pelo código-fonte {#source-ownership}

- `crates/tiktools-core`: serviços, operações e SQLite. Não depende de uma WebView.
- `crates/tiktools-control-api`: registro, roteamento JSON-RPC, IPC e descoberta.
- `crates/tiktools-desktop`: Winit/Wry, ponte com a thread de interface, ciclo de vida e recursos empacotados.
- `src/web/app`: inicialização, roteador e estrutura da interface. `pages` compõe `widgets` e `features`; `entities` é responsável por stores/contratos de domínio; `shared` contém interface e infraestrutura reutilizáveis.
- `src/automation/contracts/generated`: contratos de eventos do frontend versionados e gerados a partir de Rust. Não redigite esses esquemas em uma demonstração ou guia.
- [tiktools-plugin-sdk](https://github.com/RemakeLive/tiktools-plugin-sdk) · [plugins-example-tiktools](https://github.com/RemakeLive/plugins-example-tiktools)

## Limites de contribuição {#contribution-boundary}

Mantenha explícitos os pontos de entrada nativo, de navegador local, controlador remoto e demonstração. A ausência de um host nativo é um erro em uma entrada real; ela não deve selecionar silenciosamente uma simulação. Descarte listeners, assinaturas e temporizadores com o escopo responsável. Preserve os lockfiles Rust/Bun e as verificações obrigatórias de CI.

A instalação pelo usuário pertence ao [guia do usuário](../user/installation.md). Essas verificações de desenvolvimento, sozinhas, não comprovam conectividade real com TikTok, renderização no OBS, compatibilidade com WebView nativa nem colaboração entre dois computadores.
