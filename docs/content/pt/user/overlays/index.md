---
title: "Prepare overlays para o OBS"
docId: "user.overlays.index"
translationKey: "user.overlays.index"
locale: "pt"
audience: "user"
featureStatus: "experimental"
contentStatus: "reviewed"
sourceLocale: "en"
sourceRevision: "f331ca5fd66d3d61117dce139ba5ceb302e6cd11606fe3edf50fa92e9e579e61"
translationRevision: "dd059717d48209cebb12d7e55b85079f09411a25e60d319ddf5ec18a536134d6"
order: 10
---

# Prepare overlays para o OBS {#prepare-overlays-for-obs}

## Testar alertas na demo {#demo-alerts}

A demo verifica e carrega **Stage Alerts** automaticamente. Abra **Modelo rápido**, edite o componente Vue e clique em **Testar uma vez**. A prévia isolada recebe a mensagem em `text`, o título traduzido em `kind` e o identificador do evento em `event`. Execute apenas scripts confiáveis. O rascunho fica disponível até recarregar a página.

Clique em **Baixar projeto** e abra `stage-alert.json` no menu de projetos do **Editor completo**. Para configurar reprodução, imagens ou som, abra **Stage Alerts** na barra lateral. Use **Play preview** para testar e **Save document** para aplicar as configurações aos eventos de exemplo. Ative o som na página inicial.

## Transferir um alerta para o computador {#stage-transfer}

Antes de recarregar a demo, selecione **Move this document → Export JSON**. O arquivo inclui suas imagens. Guarde o ID do documento.

No computador, procure `RemakeLive/plugins-example-tiktools` em **Plugins → Explorar** e selecione `tiktools.stage-alerts`. Você também pode instalar o arquivo baixado.

Baixe [Stage Alerts 0.4.0](https://github.com/RemakeLive/plugins-example-tiktools/releases/tag/stage-alerts-v0.4.0) para TikTools 4.8.0-alpha.4. Este plugin opcional não tem assinatura. Verifique o publicador e o SHA-256 antes de conferir o arquivo `.plugin` em **Plugins**. Ative o plugin e abra **Stage Alerts**. Insira o mesmo ID, escolha **Move this document → Open JSON**, revise o rascunho e selecione **Save document**.

Em **Automações**, use um modelo do plugin para criar uma regra de presente, novo seguidor, chat ou vencedor do ranking. Use o mesmo ID e ative o evento e a ação. Mantenha a janela do plugin aberta para reproduzir os alertas.

## OBS {#goal-and-prerequisites}

Com Bun e Node.js 22 ou superior, execute estes comandos em uma pasta de projeto. Deixe o terminal aberto. Um presente simulado aparece a cada quatro segundos.

```sh
bun add https://github.com/RemakeLive/tiktools-plugin-sdk/releases/download/overlay-sdk-v0.2.0/tiktools-overlay-sdk-0.2.0.tgz
bun x --no-install tiktools-overlay --demo
```

Use a URL privada do SDK de overlays local como fonte de navegador do OBS no mesmo computador. Não a compartilhe.

## LIVE {#design-and-preview}

Para receber eventos LIVE, pare a simulação com Ctrl+C. Abra o TikTools com uma conta conectada e execute este comando com a CLI no PATH.

```sh
tiktools api events --topics live.event | bun x --no-install tiktools-overlay --stdin
```

Se a fonte ficar em branco, verifique o terminal e teste a simulação. Cada reinicialização gera uma nova URL privada. Troque o endereço no OBS. Guarde uma cópia separada dos seus modelos.

## Cloud {#use-the-cloud-library}

O proxy local é somente leitura. O SDK filtra o histórico e IDs duplicados. Um futuro provedor Cloud poderá implementar `OverlaySource` com suas próprias permissões. Esta versão ainda não transmite pelo Cloud.

[Overlay SDK 0.2.0](https://github.com/RemakeLive/tiktools-plugin-sdk/tree/overlay-sdk-v0.2.0/overlay-sdk)
