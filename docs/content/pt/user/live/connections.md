---
title: "Gerencie conexões com LIVE"
docId: "user.live.connections"
translationKey: "user.live.connections"
locale: "pt"
audience: "user"
featureStatus: "available"
contentStatus: "reviewed"
sourceLocale: "en"
sourceRevision: "e495a824f08528bfdc4b59f62d911562afa82a7cc365f69b184d7ac4e44c3437"
translationRevision: "c8a543b2b794cf4900783df776d66831466b77f4db3ec43580f049b142a82702"
order: 10
---

# Gerencie conexões com LIVE {#manage-live-connections}

## Teste aqui {#goal-and-prerequisites}

**Conexões** → `demo_creator` → **Conectar**

<DemoFrame scenario="connection" locale="pt" panel="connection" title="Experimente o painel de conexão LIVE" />

[instalação de desktop](../installation.md) · [requisitos](../requirements.md)

## Provedores de LIVE {#providers}

**Conexões** → **Adicionar plataforma** → Escolha o provedor se houver vários ativos.

## Conectar pelo usuário {#connect-deliberately}

<TourFrame id="connection" locale="pt" title="Guia interativo: Conectar um criador" />

<DocSteps>

1. **Conexões** → Usuário do criador
2. Comece sem cookie. Desative o monitoramento para uma tentativa direta.
3. **Conectar** → **Ao vivo** → [Atividade ao vivo](feed.md)

</DocSteps>

Se a sala exigir um cookie de sessão, insira-o apenas no campo oculto do desktop. Não o compartilhe.

## Confira o resultado {#expected-result-and-status}

<TourFrame id="feed" locale="pt" title="Guia interativo: Feed ao vivo" />

<TourFrame id="feedInspector" locale="pt" title="Guia interativo: Inspetor do feed" />

<details>
<summary>Mais opções</summary>

Após uma conexão direta bem-sucedida, ative o monitoramento para aguardar um criador entrar ao vivo. Esperar e verificar são diferentes de estar conectado. Pare o monitoramento antes de editar um identificador bloqueado. Selecionar um criador recente inicia uma conexão; faz mais do que preencher o campo.

O explorador oferece salas descobertas, mas os resultados podem ficar desatualizados. Atualize antes de presumir que uma sala ainda está disponível. As conexões de servidores de plugins no painel inferior configuram seus próprios serviços; um plugin conectado não estabelece autenticação no TikTok ou no Cloud.

Conexões diretas, monitoramento e controles de conexão de plugins estão disponíveis. Reconectar ao mesmo criador preserva o contexto do feed atual; trocar de criador inicia outro contexto. O acesso real ao TikTok depende da sala e da sessão no serviço e não é garantido por um teste local bem-sucedido.

</details>

## Se algo falhar {#recovery}

<TourFrame id="connectionRecovery" locale="pt" title="Guia interativo: Recuperação de conexão" />

Para salas offline, verifique se o criador está ao vivo. Para erros de sessão ou limite de requisições, siga a condição informada para tentar novamente. Cliques repetidos em reconectar não renovam a autenticação. Use a [solução de problemas](../preferences/troubleshooting.md) para coletar o componente com falha e o horário sem expor credenciais.

## Operações de linha de comando {#command-line-operations}

<details>
<summary>Ver comandos e opções</summary>

[referência completa de comandos](../../developer/cli.md)

<!--@include: @/../.generated/cli-domain-live.pt.md-->

</details>
