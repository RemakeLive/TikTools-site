---
title: "Prepare overlays para o OBS"
docId: "user.overlays.index"
translationKey: "user.overlays.index"
locale: "pt"
audience: "user"
featureStatus: "experimental"
contentStatus: "reviewed"
sourceLocale: "en"
sourceRevision: "6fbaa29ecb2add39690a72c0fc746138579c2a25700f02b41f96b1804c7b8cf2"
translationRevision: "62e10c710541e2d8687fe6b75014b7471f379017576d4b52e09b595ddd72dbaa"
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

As configurações do plugin e os projetos do editor usam arquivos diferentes. Recrie o alerta com o mesmo ID.

<DocSteps>

1. Baixe [tiktools.stage-alerts-0.7.2.plugin](https://github.com/RemakeLive/plugins-example-tiktools/releases/download/stage-alerts-v0.7.2/tiktools.stage-alerts-0.7.2.plugin) em [Stage Alerts 0.7.2](https://github.com/RemakeLive/plugins-example-tiktools/releases/tag/stage-alerts-v0.7.2). O plugin para computador é distribuído sem assinatura. Verifique o publicador e compare o SHA-256 do arquivo com o valor em [SHA256SUMS.txt](https://github.com/RemakeLive/plugins-example-tiktools/releases/download/stage-alerts-v0.7.2/SHA256SUMS.txt) antes de instalá-lo em **Plugins**. O arquivo `.tgz` serve para compilar a versão web.
2. Ative o **Stage Alerts**, abra a aba do plugin e clique em **Novo projeto**. Em **Documento de destino**, digite `main` ou seu próprio ID. Clique em **Reproduzir prévia** e depois em **Salvar documento**. Salvar com outro ID cria uma cópia.
3. Em **Automações**, escolha um modelo de presente, seguidor, chat ou vencedor do ranking. Use o mesmo ID, defina a mensagem e a duração na ação e ative tanto o evento quanto a ação. Os novos modelos mostram o apelido do espectador quando disponível. Mantenha o projeto salvo aberto na aba do plugin para receber os alertas correspondentes.

</DocSteps>

## OBS {#goal-and-prerequisites}

| Para testar | Abra |
| --- | --- |
| Navegador | [TikTools no navegador](../web-app.md#stage) → Stage Alerts → OBS |
| Desktop | Overlay SDK → OBS |

Para adicionar uma fonte de navegador ao OBS, use o SDK local de overlays. Com Bun e Node.js 22 ou mais recente, execute estes comandos na pasta de um projeto e mantenha o terminal aberto. Um presente simulado aparece a cada quatro segundos.

```sh
bun add https://github.com/RemakeLive/tiktools-plugin-sdk/releases/download/overlay-sdk-v0.2.0/tiktools-overlay-sdk-0.2.0.tgz
bun x --no-install tiktools-overlay --demo
```

Use a URL privada do SDK de overlays local como fonte de navegador do OBS no mesmo computador. Não a compartilhe.

## LIVE {#design-and-preview}

Para receber eventos LIVE, interrompa a simulação com Ctrl+C e conecte seu canal no TikTools para computador. Com a CLI no PATH, execute este comando.

```sh
tiktools api events --topics live.event | bun x --no-install tiktools-overlay --stdin
```

Se a fonte ficar em branco, verifique o terminal e teste a simulação. Cada reinicialização gera uma nova URL privada. Troque o endereço no OBS. Guarde uma cópia separada dos seus modelos.

## Cloud {#use-the-cloud-library}

[TikTools no navegador](../web-app.md#stage) → Stage Alerts → OBS

O proxy local é somente leitura. O SDK filtra o histórico e IDs duplicados.

[Overlay SDK 0.2.0](https://github.com/RemakeLive/tiktools-plugin-sdk/tree/overlay-sdk-v0.2.0/overlay-sdk)
