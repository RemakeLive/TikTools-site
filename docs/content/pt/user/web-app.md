---
title: "TikTools no navegador"
docId: "user.start.web-app"
translationKey: "user.start.web-app"
locale: "pt"
audience: "user"
featureStatus: "available"
contentStatus: "reviewed"
sourceLocale: "en"
sourceRevision: "19651538bc94e870c52527fa2823087f42686dc3a7baedfb1de1f1a243ad62eb"
translationRevision: "be63adde4c67d459a30b66c2e88bc382998aea9a1acc07a91b65e2cd06037c01"
order: 5
---

# TikTools no navegador {#web-app}

Mantenha a aba aberta. [Configure a regra](#profile) para que `!hello` registre uma saudação no TikTools sem enviá-la ao chat.

## Conecte uma LIVE pública {#connect}

<GuideWalkthrough ids="webConnection feed feedInspector" />

<DocSteps>

1. Abra o <a href="../../app/?locale=pt" target="_blank" rel="noopener">TikTools web</a>. Entre ou use **Criar conta** com um e-mail e uma senha de 8 a 128 caracteres. A [demonstração](first-live.md#connect) usa eventos fictícios. Sua conta do TikTools dá acesso ao seu próprio espaço.
2. **Conexões** → Busque uma LIVE pública ou digite o usuário do criador → **Conectar**
3. **Atividade ao vivo** → Espectador → Pontos → **Análises**. A desconexão apaga os totais e as estatísticas da sessão.

</DocSteps>

## Prepare uma saudação {#profile}

<GuideWalkthrough ids="webVariables" />

<DocSteps>

1. **Automações** → **Novo perfil…** → `Chat`
2. **Variáveis** → **Adicionar variável global** → `greeting` → Texto → `Olá` → **Salvar variáveis globais**
3. **Ações → Nova ação…** → **Escrever no registro** → Nome `Boas-vindas` → Cole o modelo abaixo em **Mensagem** → **Salvar**

</DocSteps>

```text
{{ globals.greeting }} {{ event.user.nickname }}
```

Ative a ação. Todos os perfis compartilham as globais. Não guarde segredos nelas.

## Filtre um comentário {#rule}

<DocSteps>

1. **Eventos → Novo evento** → `Saudação` → **Alguém comenta** → `Boas-vindas`
2. **Modelos… → Mensagem contém texto** → `!hello` → Aplicar → **Salvar**
3. **Testar evento → Editar dados e executar** → Cole este JSON → **Simulação (sem executar)** → `Olá Ana`

</DocSteps>

```json
{
  "type": "live.chat",
  "user": { "uniqueId": "ana", "nickname": "Ana" },
  "data": { "comment": "!hello" }
}
```

Um teste real pode tocar áudio ou enviar alertas. Eventos de teste não alteram saldos.

Ativar → **Confirmar alteração** → **Execuções recentes**

| Teste | Resultado |
| --- | --- |
| `!hello` | `Olá Ana` |
| `bom dia` | Sem saudação |

## Experimente uma ação web por vez {#actions}

<GuideWalkthrough ids="webBonus webEvents webSpeak webModerate webPoints webAnalytics" />

Vincule uma ação por vez. Desative a seleção aleatória.

| Ajuste | Exemplo |
| --- | --- |
| **Ler em voz alta** | Modelo de saudação · Voz local · 240 caracteres · fila de 3 |
| **Dar pontos extras** | +10 · 30 s por espectador |
| **Moderar chat** | **Alguém comenta** → `!quiet` → 0 s |

Crie uma regra separada e teste `!hello !quiet`. **Ocultar mensagem** ignora feed, pontos e ações. **Silenciar voz** impede só a leitura. A mensagem permanece no TikTok.

## Teste o Stage Alerts no OBS {#stage}

<GuideWalkthrough ids="webPlugins webStageAlerts" />

<DocSteps>

1. Em **Plugins**, procure em **Plugins web** **Stage Alerts** e escolha **Instalar** ou **Abrir**. Selecione o primeiro projeto, `stage-alerts`, ou crie outro overlay para testar.
2. **Presente** → `Valeu, {name}, por {gift}!` → **Salvar overlay**
3. **Saída para OBS** → **Testar** → Teste fora do ar. Todas as fontes conectadas recebem o alerta.
4. Clique em **Copiar URL do overlay** e cole o endereço em uma fonte de navegador do OBS. Teste de novo com a cena visível. Mantenha a URL em segredo. Se ela vazar, use **Rodar token** e atualize a fonte ou **Revogar token** para cortar o acesso.

</DocSteps>

<details>
<summary>Ouvir ou filtrar por regra</summary>

Com uma LIVE conectada, ative **Enviar novos eventos ao overlay** para o evento escolhido. Editar a mensagem ou trocar o evento desativa a escuta. Para filtrar alertas, mantenha esse controle desligado e vincule uma ação **Mostrar alerta** a `Saudação`. Use `main` para o primeiro projeto ou digite o ID do outro. Na ação, use o modelo com chaves duplas.

</details>

## Se algo faltar {#troubleshooting}

<GuideWalkthrough ids="webAccount webSettings" />

- **Canal ausente.** Confira o usuário e se o criador está ao vivo. Desconecte qualquer transmissão ativa na conta. Se atingir o limite de conexões, espere um minuto antes de tentar novamente. Salas que exigem uma sessão do TikTok precisam do [aplicativo de desktop](installation.md).
- **Alterações ausentes.** Reabra o perfil salvo na mesma conta. Se outra aba mudou a cópia na nuvem, guarde o texto do rascunho antes de recarregar a versão nova.
- **Instalação desativada.** Plugins nativos, atalhos globais, arquivos locais e solicitações HTTP de saída precisam de suporte do desktop. Em **Plugins**, limpe a busca para ver as opções de desktop e o link de download. O atalho **Automações** dá acesso às ações web integradas sem instalar plugins nativos.
