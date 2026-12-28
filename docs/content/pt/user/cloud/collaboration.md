---
title: "Prepare colaboração e acesso da equipe"
docId: "user.cloud.collaboration"
translationKey: "user.cloud.collaboration"
locale: "pt"
audience: "user"
featureStatus: "experimental"
contentStatus: "reviewed"
sourceLocale: "en"
sourceRevision: "ff02ded7f2fab2315c93879c451c38ce7f031b273497698028283fb8a2adcc18"
translationRevision: "add6da5d1421f99d7e08541d8bc7603af87d495444b567d918978b67bb8b5be3"
order: 30
---

# Prepare colaboração e acesso da equipe {#prepare-collaboration-and-team-access}

## Antes de começar {#goal-and-prerequisites}

[login no Cloud](account.md) → **Plugins** → `tiktools.remote-control`

Use duas contas de teste e um relay compatível. Comece com `observer`.

## Configure o acesso remoto {#configure-remote-access}

<DocSteps>

1. Instale e habilite `tiktools.remote-control` e abra sua página **Controle remoto**.
2. Crie uma equipe e registre **este PC** como host com um rótulo de dispositivo reconhecível; inicie o vínculo de retransmissão e aguarde até que o status atinja `ready`.
3. Crie um convite e entregue seu token de uso único por um canal confiável. Um convite não é o mesmo que uma sessão ativa aprovada.

</DocSteps>

## Prepare um dispositivo controlador {#prepare-a-controller-device}

<DocSteps>

1. No dispositivo controlador, entre com sua própria conta, registre-o como controlador e resgate o token do convite. Uma solicitação pendente aparecerá então para o proprietário.
2. Revise a solicitação pendente e o papel solicitado. Aprove apenas o operador esperado; a concessão permanece `pendingHost` até que o vínculo do host a confirme.

</DocSteps>

## Confira o resultado {#expected-result-and-status}

Faça uma consulta de leitura. Revogue o acesso e verifique se a mesma consulta falha.

## Se algo falhar {#recovery}

Para concessões desatualizadas, revogue o acesso e revise-o novamente após a atualização do vínculo. Para comandos não confirmados, inspecione o resultado registrado antes de tentar novamente. Pare o vínculo ou revogue o acesso ao encerrar uma sessão. Mantenha tokens de convite e credenciais fora de [relatórios de diagnóstico](../preferences/troubleshooting.md) públicos.

## Detalhes e limites {#operational-details}

[papéis e confirmação](../../developer/collaboration.md#operational-details) · [Métodos de conexão](../../developer/transports.md)

<details>
<summary>Como funciona</summary>

Edição delegada de definições, adoção de uma definição como proprietário e aprovação de execução delegada são decisões distintas. Leia a origem salva, as ações referenciadas e as permissões na revisão específica. Uma prévia de definição sozinha não autoriza um efeito.

Cada comando remoto passa pelo controle de capacidades do host (`remote.command.dispatch`, `remote.pair.list`, `remote.grant.list`, `remote.grant.revoke`, `remote.controller.ticket`); o plugin nunca recebe uma Control API nem um token completo. Um transporte ativo ou a participação em uma equipe não concedem acesso nativo sozinhos. Observer é de leitura; moderator acrescenta controles selecionados, automationEditor edição selecionada e custom exige política explícita revisada. Nenhum concede scripts/efeitos irrestritos. Veja [papéis e confirmação](../../developer/collaboration.md#operational-details) e [Métodos de conexão](../../developer/transports.md) para o limite atual.

</details>
