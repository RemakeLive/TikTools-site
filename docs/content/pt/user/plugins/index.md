---
title: "Instale e gerencie plugins"
docId: "user.plugins.index"
translationKey: "user.plugins.index"
locale: "pt"
audience: "user"
featureStatus: "available"
contentStatus: "reviewed"
sourceLocale: "en"
sourceRevision: "41c4fc9116e2cb89faad394c5ec1bf43e808e07ee91d10fc09327ff90100e6a7"
translationRevision: "bf718c1815f3032923c21da46821218de6cdac6b4202e46030271e2c4f3530b9"
order: 10
---

# Instale e gerencie plugins {#install-and-manage-plugins}

## Teste aqui {#goal-and-prerequisites}

| Para testar | Abra |
| --- | --- |
| Navegador | [Plugins de voz e moderação](../web-app.md#actions) · [instale o Stage Alerts para OBS](../web-app.md#stage) |
| Desktop | **Plugins** → **Explorar** |
| **Automações** | [Modelos e perfis](../automations/templates.md) |

<TourFrame id="plugin" locale="pt" title="Demonstração: plugins" />

## Revise antes de ativar {#review-before-enabling}

Um plugin nativo pode executar código no computador. Verifique o autor, o ambiente, a compatibilidade, a assinatura e as permissões antes de instalar.

<DocSteps>

1. **Plugins** → **Explorar** → `hotkeys`
2. **Instalar** → Aguarde o resultado da tarefa do pacote.
3. Abra **Configurações** ou **Conexão** no plugin. Insira o endereço do serviço e as credenciais apenas nos campos indicados. Se houver um teste de conexão, execute-o.
4. Ative o plugin e confira se seus tipos de ação ou páginas aparecem. Crie uma [regra de registro](../automations/first-rule.md) com escopo restrito antes de associar uma ação externa poderosa.

</DocSteps>

<TourFrame id="pluginSetup" locale="pt" title="Guia interativo: Configurar um plugin" />

## Escolher como os plugins são atualizados {#choose-how-plugins-update}

**Plugins** → **Preferências**

| Ajuste | Exemplo |
| --- | --- |
| **Canal** | **Estável** / **Beta** |
| **Atualizações automáticas** | **Avisar-me** |
| **Verificar a cada** | `24 h` (1–168 h) |
| **Permitir instalação de pacote local** | `.plugin` |
| **Versões** | **Manter esta versão (fixar)** |

<details>
<summary>Mais opções</summary>

**Atualizações automáticas** é uma destas opções: **Nunca verificar**, **Avisar-me**, **Instalar correções automaticamente** ou **Instalar correções e recursos automaticamente**.

Para mudar os padrões de um plugin instalado de um registro, abra seus detalhes, vá a **Versões** e altere seu próprio canal e sua configuração de atualização automática, ou selecione **Manter esta versão (fixar)** para que ele não avance. Os mesmos controles existem como `tiktools plugin policy`, `plugin pin` e `plugin unpin`. Uma atualização que exige novas permissões ou uma nova versão principal sempre aguarda sua revisão, qualquer que seja a configuração.

</details>

## Conexões com servidores e webhooks do Cloud {#server-connections-and-cloud-webhooks}

**Conexões** → **Conexões com servidores** → **Servidores**

Escolha um servidor, configure a conexão e execute o teste, se disponível.

<details>
<summary>Webhooks</summary>

[login no Cloud](../cloud/account.md) → **Conexões** → **Webhooks**

1. Digite um nome de conexão de 1 a 120 caracteres e selecione **Criar webhook**.
2. Copie agora o endereço de entrega e o segredo de assinatura. O segredo é exibido uma única vez: use **Copiar segredo**, guarde-o onde o serviço externo guarda seus segredos de assinatura e selecione **Concluir**.
3. Cada conexão mostra se está **Ativa** ou **Revogada**. **Eventos** lista as entregas recentes recebidas e **Desconectar** (seguido de **Confirmar desconexão**) a revoga.

</details>

## Plugins que você pode encontrar {#plugins-you-may-find}

<details>
<summary>Hotkeys · Minecraft · PEAK · R.E.P.O. · Sonora · Text Intelligence</summary>

| Plugin | O que faz | Notas de configuração |
| --- | --- | --- |
| Hotkeys (`hotkeys`) | Publica eventos de atalhos globais e sequências de teclas (`hotkey.pressed`) que as automações podem usar como gatilho, e informa a saúde do ouvinte como `hotkey.status`. | Somente desktop. Usa um addon nativo, então revise seu nível de confiança antes de ativá-lo. |
| Minecraft Server (`minecraft.server`) | Controla um servidor local de Minecraft pelo mod CommandAPI: dar itens, gerar mobs, aplicar efeitos, mudar o clima, enviar mensagens e executar comandos. | Defina a **URL do servidor**; a porta muda a cada início do Minecraft, a menos que você a fixe no jogo. Não há sonda de conexão, então use um teste de ação. |
| PEAK Game (`peak.game`) | Controla o PEAK pela PEAKapi local: gera itens, entidades e perigos e remove o que a API criou. | Inicie o PEAK uma vez com BepInEx e PEAKapi e depois use **Conectar automaticamente** na página de conexão para importar o token. |
| R.E.P.O. Game (`repo.game`) | Controla o R.E.P.O. pela API REST local: gera inimigos, itens, valiosos e melhorias, cura ou revive um jogador e remove os inimigos gerados pela API. | Inicie o R.E.P.O. uma vez com REPOapi e depois use **Conectar automaticamente** na página de conexão. |
| Sonora (`sonora`) | Controla um player Sonora em execução: buscar e tocar, buscar e enfileirar, tocar, pausar, próxima e anterior. | Deixe o caminho do socket vazio para usar o socket de controle padrão do player. |
| Text Intelligence (`textintel`) | Processador de pré-filtro que analisa comentários do chat e nomes de espectadores com um motor local antes de os filtros de automação serem executados. As anotações aparecem em `event.intel` e os campos originais nunca são alterados. | Escolha o que analisar nas configurações. Se a análise falhar, o evento original passa sem alteração. |

</details>

## Confira o resultado {#expected-result-and-status}

**Automações** → **Ações** → **Nova ação…** → [regra de registro](../automations/first-rule.md)

## Se algo falhar {#recovery}

Para uma falha de instalação, leia o erro da tarefa para problemas de compatibilidade, assinatura, ambiente de execução ou download. Não enfraqueça a verificação apenas para eliminar um erro. Se uma atualização causar problemas, inspecione as versões mantidas e use a reversão quando disponível. Revise automações dependentes antes de desativar ou desinstalar um plugin. Mantenha [backups](../preferences/backups.md) dos dados e configurações de plugins antes de removê-los.

## Operações de linha de comando {#command-line-operations}

<details>
<summary>Ver comandos e opções</summary>

[referência completa de comandos](../../developer/cli.md)

<!--@include: @/../.generated/cli-domain-plugin.pt.md-->

<!--@include: @/../.generated/cli-domain-registry.pt.md-->

<!--@include: @/../.generated/cli-domain-processor.pt.md-->

</details>
