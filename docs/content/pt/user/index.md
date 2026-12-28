---
title: "Use o TikTools"
docId: "user.overview"
translationKey: "user.overview"
locale: "pt"
audience: "user"
featureStatus: "available"
contentStatus: "reviewed"
sourceLocale: "en"
sourceRevision: "da079c3428204e1632a3c703e8a3d482b714e68af73ccee390082882fe51216f"
translationRevision: "ad6261ddcd201a1afbd4c18e187b346f733eb41ac4182171bde011866b6b9a84"
order: 0
---

# Use o TikTools {#use-tiktools}

Para uma LIVE pública do TikTok, [use o TikTools no navegador](web-app.md) com sua conta do TikTools. O aplicativo para Windows e Linux funciona localmente sem login e aceita plugins nativos. Os passos abaixo se referem ao desktop.

## Escolha sua primeira tarefa {#choose-your-first-task}

1. Confira os [requisitos](requirements.md) e [instale um binário publicado](installation.md). Você não precisa de Rust, Cargo ou Bun para usar a versão de desktop.
2. [Conecte-se a uma LIVE](first-live.md), começando sem cookie do TikTok quando a sala permitir acesso de visitante.
3. Use **Live feed** para inspecionar eventos. **Points** mantém os totais dos espectadores; **Analytics** mostra estatísticas. **Automations** conecta acionadores a ações configuradas.
4. Instale integrações opcionais em **Plugins**. Os pacotes de plugins externos são distribuídos separadamente do aplicativo.
5. Use a URL privada do SDK de overlays local como fonte de navegador do OBS no mesmo computador. Não a compartilhe.

## Recursos disponíveis e experimentais {#available-and-experimental-features}

A navegação principal expõe Live feed, Points, Analytics, Connections, Automations, Plugins e Settings. Rankings e competições têm um mecanismo nativo e uma rota direta, mas sua página de gerenciamento ainda está oculta na navegação normal. Não presuma que todo protótipo descrito em um documento de projeto antigo seja um recurso lançado.

Alterações de plugins do Cloud e Variables revisadas usam controles explícitos por seção. Automations atualmente compara com uma cópia de referência local; esse botão não publica perfis no Cloud. Os transportes de colaboração e alguns encaminhamentos para instaladores continuam experimentais. Um controle desativado normalmente indica uma capacidade ausente no host ou um pré-requisito não atendido.

## Quando algo falha {#when-something-fails}

Abra **Diagnostics**, guarde a origem do erro e o identificador da solicitação e registre a versão instalada do aplicativo. Evite incluir cookies, tokens de convite ou valores de variáveis privadas. Comece pelas instruções de recuperação de cada guia e depois consulte os guias de suporte. A demonstração interativa usa dados fictícios e não pode determinar se sua conta do TikTok, o OBS ou a rede funcionam.

Para desenvolver o código-fonte, use a [documentação de desenvolvimento](../developer/index.md) separada.
