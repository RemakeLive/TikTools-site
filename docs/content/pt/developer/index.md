---
title: "Desenvolva o RemakeLive Studio"
docId: "developer.overview"
translationKey: "developer.overview"
locale: "pt"
audience: "developer"
featureStatus: "available"
contentStatus: "reviewed"
sourceLocale: "en"
sourceRevision: "a0b942619d24aee828c37df71baa8550baae1e4cf05e35e65932cf64f78feb68"
translationRevision: "bfcc8284d818a3d00d06bd8833d29e604abd280650a551514629d0872c32b9a8"
order: 0
---

# Desenvolva o RemakeLive Studio {#develop-tiktools}

Use o ambiente mais simples que permita verificar a mudança.

[configuração de desenvolvimento](setup.md)

## Escolha um ponto de entrada {#choose-an-entry-point}

| Trabalho | Ponto de entrada | O que comprova |
| --- | --- | --- |
| Componentes e stores Vue | Vite, Vitest e o ControlClient injetado | Comportamento da interface; sem validação de janela nativa. |
| Integração de desktop | `bun run start` | Integração de WebView e IPC de desenvolvimento. |
| Serviços nativos | Testes Cargo específicos | Contratos do núcleo, persistência e comportamento de serviços. |
| Acesso por navegador sem interface gráfica no host | `bun run dev` | Um host nativo, adaptador local e Vite com pareamento. |
| [remakelive-studio-site](https://github.com/RemakeLive/remakelive-studio-site) | `bun run docs:dev` | VizePress · `docs/content` |
| Demonstração pública | Entrada de demonstração separada e transporte simulado | Cenários determinísticos fictícios, não os serviços externos. |

## Responsabilidade pelo código-fonte {#source-ownership}

- `crates/tiktools-core`: serviços, operações e SQLite. Não depende de uma WebView.
- `crates/tiktools-control-api`: registro, roteamento JSON-RPC, IPC e descoberta.
- `crates/tiktools-desktop`: Winit/Wry, ponte com a thread de interface, ciclo de vida e recursos empacotados.
- `src/web/app`: inicialização, roteador e estrutura da interface. `pages` compõe `widgets` e `features`; `entities` é responsável por stores/contratos de domínio; `shared` contém interface e infraestrutura reutilizáveis.
- `src/automation/contracts/generated`: contratos de eventos do frontend versionados e gerados a partir de Rust. Não redigite esses esquemas em uma demonstração ou guia.
- [tiktools-plugin-sdk](https://github.com/RemakeLive/remakelive-studio-plugin-sdk) · [plugins-example-tiktools](https://github.com/RemakeLive/remakelive-studio-plugins)

## Limites de contribuição {#contribution-boundary}

Mantenha explícitos os pontos de entrada nativo, de navegador local, controlador remoto e demonstração. A ausência de um host nativo é um erro em uma entrada real; ela não deve selecionar silenciosamente uma simulação. Descarte listeners, assinaturas e temporizadores com o escopo responsável. Preserve os lockfiles Rust/Bun e as verificações obrigatórias de CI.

A instalação pelo usuário pertence ao [guia do usuário](../user/installation.md). Essas verificações de desenvolvimento, sozinhas, não comprovam conectividade real com TikTok, renderização em um app de transmissão, compatibilidade com WebView nativa nem colaboração entre dois computadores.
