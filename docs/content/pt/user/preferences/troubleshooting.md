---
title: "Diagnostique uma operação com falha"
docId: "user.preferences.troubleshooting"
translationKey: "user.preferences.troubleshooting"
locale: "pt"
audience: "user"
featureStatus: "available"
contentStatus: "reviewed"
sourceLocale: "en"
sourceRevision: "219f29f73093c6fc891e78e2d0ba6397b9e870f54249cca12a6172492239c359"
translationRevision: "e867351b4ecedc5e42010ba4e77a1b354f5a8bc4a06a820501dec529d7fda5db"
order: 30
---

# Diagnostique uma operação com falha {#diagnose-a-failed-operation}

## Teste aqui {#goal-and-prerequisites}

**Diagnósticos**

<TourFrame id="diagnostics" locale="pt" title="Demonstração: diagnósticos" />

[backup](backups.md)

## Inspecione a evidência mais próxima {#inspect-the-nearest-evidence}

<DocSteps>

1. **Ver logs**
2. Filtre por origem, nível ou texto.
3. Selecione a entrada relevante e guarde horário, código, identificadores de solicitação/entidade e descrição curta. Expanda os detalhes quando disponíveis.
4. Copie os diagnósticos filtrados ou exporte o relatório de texto. Se a cópia/exportação falhar, use o texto alternativo exibido. Revise antes de compartilhar; remova tokens privados, cookies, links de convite e conteúdo pessoal.
5. Inclua uma reprodução curta: página, criador/perfil/plugin selecionado, ação realizada, resultado esperado e resultado real. Explique se aconteceu antes ou depois de uma atualização.

</DocSteps>

## Isole falhas comuns {#isolate-common-failures}

| Onde | O que fazer |
| --- | --- |
| **Atividade ao vivo** | **Todos** → **Retomar rolagem automática** → [conexão](../live/connections.md) |
| **Automações** | Perfil ativo → **Eventos** → **Ações** → **Execuções recentes** |
| **Plugins** | [Instale e gerencie plugins](../plugins/index.md) |
| **Atualizações do aplicativo** | [instruções de atualização manual](../updates.md) |

## Confira o resultado {#expected-result-and-status}

Windows · WebView2 / Linux · WebKitGTK → [requisitos](../requirements.md)

## Se algo falhar {#recovery}

Tente novamente após corrigir a causa específica. Para conflitos de revisão, recarregue e revise o estado salvo atual. Para um comando remoto não confirmado, inspecione seu diário/status antes de enviar outro: um tempo limite pode ocorrer após um efeito bem-sucedido. Se a inicialização falhar, informe pacote/versão e registro de inicialização em vez de excluir o diretório de dados.

## Arquivos de log {#operational-details}

Sem janela, procure o `tiktools.log` nativo em `%LOCALAPPDATA%/TikTools/logs` no Windows ou `${XDG_DATA_HOME:-~/.local/share}/TikTools/logs` no Linux. `TIKTOOLS_HOME` altera a raiz e `TIKTOOLS_LOG_DIR` substitui o diretório dos logs. Se o próprio registro falhar, o arquivo pode não existir; preserve o erro de terminal/inicialização disponível. Logs nativos não garantem a redação da interface: revise tudo antes de compartilhar.

<details>
<summary>Retenção e exportação</summary>

Diagnósticos é um registro da interface em memória, limitado a 2.000 entradas ou 2 MiB. Agrupa repetições em cinco segundos. Mostra inicialmente 100; exportar inclui todas as entradas filtradas, enquanto **Limpar** apaga o registro inteiro. Copie/exporte antes de fechar, reiniciar, limpar ou trocar/sair de uma conta Cloud conhecida: essas mudanças esvaziam o histórico.

</details>

## Operações de linha de comando {#command-line-operations}

<details>
<summary>Ver comandos e opções</summary>

[referência completa de comandos](../../developer/cli.md)

<!--@include: @/../.generated/cli-domain-system.pt.md-->

</details>
