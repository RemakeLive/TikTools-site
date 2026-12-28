---
title: "Prepare overlays para o OBS"
docId: "user.overlays.index"
translationKey: "user.overlays.index"
locale: "pt"
audience: "user"
featureStatus: "experimental"
contentStatus: "reviewed"
sourceLocale: "en"
sourceRevision: "ffaf1f8dc8fc3a6ed21fe6031a53ec9004858719e313977e3a7d375e8cb69a07"
translationRevision: "2538f7a8f95cb3752eef8056ce78dd149bde11e992a807084f67988b71929efd"
order: 10
---

# Prepare overlays para o OBS {#prepare-overlays-for-obs}

## Testar alertas na demo {#demo-alerts}

[Primeira conexão com uma LIVE](../first-live.md) → **Conectar** → **Stage Alerts** → **Instalar**

<DocSteps>

1. Digite um nome fictício e clique em **Conectar**. Em **Testar alertas**, revise e instale o **Stage Alerts**. Escolha um presente, um seguidor, uma mensagem de chat ou um vencedor do ranking. Ajuste a mensagem e a duração e clique em **Reproduzir** para criar um projeto. O Stage Engine e a prévia flutuante mostram o mesmo cartão 3D.
2. Selecione uma cena e clique em **Testar** para reproduzi-la uma vez. Ative **Escutar** para reagir aos eventos simulados. Cada projeto começa com a escuta desativada e tem seu próprio ID, como `main` ou `overlay-2`.

</DocSteps>

<details>
<summary>Mais opções</summary>

Com a demo visível, o cursor virtual pode conectar, instalar o pacote local e reproduzir um alerta. O guia aguarda enquanto você interage e continua após alguns segundos. Pause para interromper. Com movimento reduzido, use ▶ para começar.

Na demo independente, clique em **Copiar URL local** e abra o link em duas abas do mesmo perfil do navegador. Mantenha a demo aberta. As duas abas mostrarão o próximo teste da cena selecionada. Abrir a segunda aba mantém a reprodução da primeira. Para ver apenas um projeto na prévia da demo, digite o ID do documento.

Para testar uma camada Vue, clique em **Copiar componente**. Em **Automações → Modelo rápido**, cole um componente de confiança e clique em **Testar uma vez**. A prévia só é executada quando você solicita.

</details>

## Transferir um alerta para o computador {#stage-transfer}

[Faça backup e restaure o trabalho local](../preferences/backups.md) → **Plugins** → **Stage Alerts**

No [Stage Alerts na web](../web-app.md#stage), selecione um cartão 3D e clique no ícone de download **JSON para desktop** ao lado de **Novo**. Isso exporta o rascunho atual para o plugin de desktop. O Stage Studio usa outro formato.

<DocSteps>

1. Baixe [tiktools.stage-alerts-0.7.2.plugin](https://github.com/RemakeLive/remakelive-studio-plugins/releases/download/stage-alerts-v0.7.2/tiktools.stage-alerts-0.7.2.plugin) em [Stage Alerts 0.7.2](https://github.com/RemakeLive/remakelive-studio-plugins/releases/tag/stage-alerts-v0.7.2). O plugin para computador é distribuído sem assinatura. Verifique o publicador e compare o SHA-256 do arquivo com o valor em [SHA256SUMS.txt](https://github.com/RemakeLive/remakelive-studio-plugins/releases/download/stage-alerts-v0.7.2/SHA256SUMS.txt) antes de instalá-lo em **Plugins**. O arquivo `.tgz` serve para compilar a versão web.
2. Ative o **Stage Alerts**. Abra o projeto correspondente ou selecione **New project** e digite o ID exato do arquivo em **Target document**. Selecione **Move this document → Open JSON**, confira o alerta em **Play preview** e clique em **Save document**.
3. Em **Automações**, escolha um modelo de presente, seguidor, chat ou vencedor do ranking. Use o mesmo ID, defina a mensagem e a duração na ação e ative tanto o evento quanto a ação. Os novos modelos mostram o apelido do espectador quando disponível. Mantenha o projeto salvo aberto na aba do plugin para receber os alertas correspondentes.

</DocSteps>

## OBS {#goal-and-prerequisites}

| Para testar | Abra |
| --- | --- |
| Navegador | [RemakeLive Studio no navegador](../web-app.md#stage) → Stage Alerts → OBS |
| Desktop | Overlay SDK → OBS |

Para adicionar uma fonte de navegador ao OBS, use o SDK local de overlays. Com Bun e Node.js 22 ou mais recente, execute estes comandos na pasta de um projeto e mantenha o terminal aberto. Um presente simulado aparece a cada quatro segundos.

```sh
bun add https://github.com/RemakeLive/remakelive-studio-plugin-sdk/releases/download/overlay-sdk-v0.2.0/tiktools-overlay-sdk-0.2.0.tgz
bun x --no-install tiktools-overlay --demo
```

Use a URL privada do SDK de overlays local como fonte de navegador do OBS no mesmo computador. Não a compartilhe.

## LIVE {#design-and-preview}

Para receber eventos LIVE, interrompa a simulação com Ctrl+C e conecte seu canal no RemakeLive Studio para computador. Com a CLI no PATH, execute este comando.

```sh
tiktools api events --topics live.event | bun x --no-install tiktools-overlay --stdin
```

Se a fonte ficar em branco, verifique o terminal e teste a simulação. Cada reinicialização gera uma nova URL privada. Troque o endereço no OBS. Guarde uma cópia separada dos seus modelos.

O proxy local é somente leitura. O SDK filtra o histórico e IDs duplicados.

[Overlay SDK 0.2.0](https://github.com/RemakeLive/remakelive-studio-plugin-sdk/tree/overlay-sdk-v0.2.0/overlay-sdk)

Para exibir seu cartão 3D ou legenda sem usar a nuvem, siga o [guia do reprodutor local do Stage](https://github.com/RemakeLive/remakelive-studio/blob/remake/scripts/dev/stage-local.md). Execute `scripts/dev/stage-local.ts` no repositório remakelive-studio com o overlay baixado. Ele recebe novos eventos da LIVE diretamente, sem depender das regras de automação.

## Cloud {#use-the-cloud-library}

Abra o [Stage Alerts no navegador](../web-app.md#stage), selecione o cartão 3D ou a legenda e copie a URL privada para uma fonte de navegador do OBS. Teste fora do ar com o app web aberto.
