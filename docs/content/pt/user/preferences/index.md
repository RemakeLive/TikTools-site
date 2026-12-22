---
title: "Encontre preferências e controles de teclado"
docId: "user.preferences.index"
translationKey: "user.preferences.index"
locale: "pt"
audience: "user"
featureStatus: "available"
contentStatus: "reviewed"
sourceLocale: "en"
sourceRevision: "145f3631c7362a8fd551316efb186b062bb2dc6309b4873863c37be5581dbb06"
translationRevision: "5d03af1f2d9065d013ec5d0559a32efc326c2638ee734aeb71f4f27323b96f95"
order: 10
---

# Encontre preferências e controles de teclado {#find-preferences-and-keyboard-controls}

## Objetivo e pré-requisitos {#goal-and-prerequisites}

Defina o idioma do aplicativo, encontre a área de configuração correta e use confortavelmente os controles de teclado disponíveis. Você precisa da janela de desktop aberta; acesso à rede só é necessário para o serviço configurado.

## Encontre a configuração relevante {#find-the-relevant-setting}

1. Abra **Settings → General** para escolher o idioma da interface. As opções atuais são inglês (`en`), espanhol (`es`), português (`pt`), francês (`fr`), chinês simplificado (`zh`) e japonês (`ja`). A seleção de idioma não altera identificadores de eventos do TikTok nem nomes da API de plugins.
2. Revise os controles do atualizador em General: canal, verificações automáticas, notificações e verificação manual quando compatível. Verificações automáticas são opcionais. A disponibilidade de atualizações assinadas depende da configuração de assinatura publicada da compilação.
3. Use **Account** para identidade do Cloud e seus diagnósticos. Use **Collaboration** para configurar o acesso do proprietário e **Teams** quando o host expuser essa capacidade.
4. Abra **Plugins** para preferências gerais de plugins e os painéis Settings/Connection de cada plugin. As credenciais de serviço de um plugin não pertencem às configurações de General.
5. Estas instruções se aplicam às versões de desktop com [#490](https://github.com/RemakeLive/TikTools-app/pull/490). Versões anteriores podem manter o editor. Use **Automações → Variáveis** para valores compartilhados e **Pontos** para as regras de pontuação. Para usar o OBS, instale o plugin opcional Event Gateway em Plugins e ative-o. O aplicativo não inclui um editor de widgets.

A instalação automática é experimental e está desativada pelos controles de compilação do fluxo de lançamento atual. Uma preferência visível de verificação automática não promete instalação automática. Use o [processo de atualização](../updates.md) documentado e faça um [backup](backups.md) antes de mudar de versão.

## Use os controles de teclado disponíveis {#use-supported-keyboard-controls}

Use Tab e Shift+Tab para mover o foco e Enter ou Espaço para ativar botões.

Escape fecha a gaveta de navegação estreita quando outro controle não o consumiu. Diálogos e editores podem tratar Escape por conta própria, incluindo um aviso de alterações não salvas. Automação por atalhos globais exige um plugin instalado compatível e as capacidades de backend informadas por ele.

## Resultado esperado, status e recuperação {#expected-result-status-and-recovery}

Essas configurações e interações locais por teclado estão disponíveis; não se afirma aceitação completa de acessibilidade/plataforma. Prefira botões rotulados, tamanhos de janela legíveis e rolagem do feed pausada quando o movimento distrair. Se uma configuração parecer ausente, confira a página responsável e a capacidade do host antes de redefinir dados. Consulte [solução de problemas](troubleshooting.md) para controles indisponíveis e [perguntas frequentes](faq.md) para distinções comuns.

<DemoFrame scenario="settings" locale="pt" title="Demonstração: configurações" />

<TourFrame id="settings" locale="pt" title="Guia interativo: Configurações" />
