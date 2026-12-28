---
title: "Faça backup e restaure o trabalho local"
docId: "user.preferences.backups"
translationKey: "user.preferences.backups"
locale: "pt"
audience: "user"
featureStatus: "available"
contentStatus: "reviewed"
sourceLocale: "en"
sourceRevision: "fdd61ff0ec05b8e7a129025689ca9d1dc95b56a8160b8fcfe2574fa28caa6603"
translationRevision: "81c3f9f40e32ff329312462a2bbbfde98baf0ee8b51ba9322a13cf4951bcb617"
order: 20
---

# Faça backup e restaure o trabalho local {#back-up-and-restore-local-work}

## Antes de começar {#goal-and-prerequisites}

Exporte os perfis com o app aberto. Feche o RemakeLive Studio antes de copiar a pasta de dados.

[backups na nuvem](../cloud/account.md#back-up-to-your-account)

## Exporte definições reutilizáveis {#export-reusable-definitions}

| Exportar | Arquivo |
| --- | --- |
| **Automações** · Perfil ativo | `.tikprofile.json` |
| [Importe modelos e gerencie perfis](../automations/templates.md) | `.tiktemplate.json` |

Inspecione o arquivo exportado antes de compartilhá-lo. Modelos podem conter destinos e valores de configuração. Uma exportação de perfil não é uma cópia de saldos, análises, variáveis de execução, arquivos de mídia nem credenciais de conta.

## Copie os dados locais {#copy-the-local-data}

| Sistema | Diretório de dados |
| --- | --- |
| Windows | `%LOCALAPPDATA%\TikTools` |
| Linux | `${XDG_DATA_HOME:-~/.local/share}/TikTools` |

<DocSteps>

1. Pare a atividade da LIVE e qualquer serviço de colaboração, depois saia do RemakeLive Studio normalmente. Aguarde o host parar de gravar.
2. Copie a raiz e quaisquer diretórios de dados, plugins, dados de plugins e armazenamento de plugins substituídos separadamente para uma pasta de backup datada. Copie o diretório completo do banco fechado, incluindo quaisquer arquivos auxiliares SQLite presentes, em vez de selecionar apenas um arquivo `.db`.
3. Preserve os arquivos de áudio referenciados separadamente: ações de áudio mantêm caminhos em vez de importar os bytes dos sons. Registre a versão do aplicativo e os locais dos diretórios personalizados junto do backup.
4. Proteja a cópia porque a configuração local pode conter valores privados. A autenticação do Cloud fica no armazenamento de credenciais do sistema operacional e não é transportada por essa cópia de pasta.

</DocSteps>

## Restaure e verifique {#restore-and-verify}

<DocSteps>

1. Guarde a pasta atual separadamente para recuperação.
2. Restaure com o RemakeLive Studio fechado. Abra uma versão compatível.
3. Perfil ativo → **Pontos** → **Variáveis** → [Configure sons e fala](../plugins/audio.md)

</DocSteps>

## Se algo falhar {#expected-result-status-and-recovery}

Cópias com o aplicativo fechado e as áreas de importação/exportação citadas são métodos de recuperação disponíveis, sem garantia universal de restauração entre versões. Alterações do Cloud não é um backup completo. Se uma versão restaurada rejeitar os dados, pare e retorne à cópia preservada; reinstalar um binário antigo não desfaz uma migração de banco de dados. Consulte [atualizações](../updates.md) e [solução de problemas](troubleshooting.md).

## Caminhos padrão {#operational-details}

<details>
<summary>Pastas personalizadas</summary>

Overrides individuais prevalecem sobre `TIKTOOLS_HOME`: `TIKTOOLS_DATA_DIR` contém bases; `TIKTOOLS_PLUGINS_DIR`, pacotes; `TIKTOOLS_PLUGIN_DATA_DIR`, estado dos plugins; `TIKTOOLS_PLUGIN_STORE_DIR`, armazenamento de pacotes. `TIKTOOLS_LOG_DIR` e `TIKTOOLS_TEMP_DIR` selecionam logs e temporários. Valores relativos usam o diretório de inicialização. Antes da cópia, consulte os caminhos efetivos com `tiktools api call system.info --json` e registre overrides herdados; copie dados/pacotes/estado com o host parado, incluindo WAL/SHM existentes. Logs são evidências de suporte, não substituem as bases.

`system.info` informa home/dataDir efetivos; resolva outros diretórios pelo ambiente real de inicialização do host, não outro terminal. Use `system.health` para ready/pendências analíticas e contadores de entrada LIVE.

</details>
