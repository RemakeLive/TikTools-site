---
title: "Configure sons e fala"
docId: "user.plugins.audio"
translationKey: "user.plugins.audio"
locale: "pt"
audience: "user"
featureStatus: "available"
contentStatus: "reviewed"
sourceLocale: "en"
sourceRevision: "3c5d90feef0e789743684eb0541cfc22b343eb138cd247dfe1b74fcb8b286e9e"
translationRevision: "43971410f69b77aaefc6b2f8b3f451fbea4ca96cc9ebcc3dc962354f93e50f7c"
order: 20
---

# Configure sons e fala {#set-up-sounds-and-speech}

## Teste aqui {#goal-and-prerequisites}

| Para testar | Abra |
| --- | --- |
| Navegador · TTS | [RemakeLive Studio no navegador](../web-app.md#actions) |
| Desktop | **Automações** → **Ações** → **Nova ação…** |

<TourFrame id="automationActionMedia" locale="pt" title="Guia interativo: Ações de overlay e som" />

## Teste um som local {#test-a-local-sound}

| Ajuste | Exemplo |
| --- | --- |
| **Ação** | Reproduzir um som · `audio.play` |
| Volume | `0.2` (0–1) |
| Sobreposição | `drop` |

<DocSteps>

1. Escolha um arquivo de áudio local. Comece com volume baixo.
2. Salve a ação e leia a configuração antes de selecionar **Testar**. Esse teste pode reproduzir som audível.
3. Ouça pelo dispositivo desejado. Após a reprodução local funcionar, vincule a ação a um evento com [filtro e intervalo de espera](../automations/recipes.md) conservadores.

</DocSteps>

<details>
<summary>Mais opções</summary>

Escolha a política de sobreposição: `allow` permite reprodução simultânea, `restart` reinicia o som e `drop` ignora uma nova instância enquanto ele já toca.

A ação mantém uma referência de mídia baseada em caminho. O RemakeLive Studio não copia o arquivo de áudio para o banco de dados. Mantenha o arquivo nesse caminho e inclua-o separadamente ao mover ou fazer backup da configuração.

</details>

## Configure fala opcional {#configure-optional-speech}

<TourFrame id="automationActionTts" locale="pt" title="Guia interativo: Ações de voz (TTS)" />

<DocSteps>

1. [Plugins](index.md) → TTS
2. Confira o endereço do serviço e entre se necessário. Escolha provedor, idioma e voz do catálogo.
3. `Olá, Luna` → **Testar**

</DocSteps>

<details>
<summary>SonicBoom</summary>

No SonicBoom, síntese, admissão de reprodução e conclusão audível são resultados diferentes. Uma resposta enfileirada ou iniciada não comprova que uma pessoa ouviu a frase. A fala clonada pode ser mais lenta que a chegada de mensagens de chat, portanto inspecione os diagnósticos de fila/saturação e mantenha limitada a admissão de eventos.

</details>

## Se algo falhar {#expected-result-status-and-recovery}

- Sem som · confira caminho, volume e dispositivo de saída.
- TTS · confira o serviço e o catálogo de vozes. Oculte textos privados e tokens nos relatórios.
- **Execuções recentes** → [diagnósticos](../preferences/troubleshooting.md)

## Operações de linha de comando {#command-line-operations}

<details>
<summary>Ver comandos e opções</summary>

[referência completa de comandos](../../developer/cli.md)

<!--@include: @/../.generated/cli-domain-media.pt.md-->

</details>
