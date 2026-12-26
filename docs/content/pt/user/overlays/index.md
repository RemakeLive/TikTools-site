---
title: "Prepare overlays para o OBS"
docId: "user.overlays.index"
translationKey: "user.overlays.index"
locale: "pt"
audience: "user"
featureStatus: "experimental"
contentStatus: "reviewed"
sourceLocale: "en"
sourceRevision: "8c032f3de1871b5f2cc115dd2666057574ea3394d70ea815ab3eb0410e749540"
translationRevision: "3972ab730fd6fb7c8f0fc375109c3d2ddd501cdc643eebfb0567004b6242ccf1"
order: 10
---

# Prepare overlays para o OBS {#prepare-overlays-for-obs}

## OBS {#goal-and-prerequisites}

Com Bun e Node.js 22 ou superior, execute estes comandos em uma pasta de projeto. Deixe o terminal aberto. Um presente simulado aparece a cada quatro segundos.

```sh
bun add https://github.com/RemakeLive/tiktools-plugin-sdk/releases/download/overlay-sdk-v0.1.2/tiktools-overlay-sdk-0.1.2.tgz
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

[Overlay SDK 0.1.2](https://github.com/RemakeLive/tiktools-plugin-sdk/tree/overlay-sdk-v0.1.2/overlay-sdk)
