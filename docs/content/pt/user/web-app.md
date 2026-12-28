---
title: "TikTools no navegador"
docId: "user.start.web-app"
translationKey: "user.start.web-app"
locale: "pt"
audience: "user"
featureStatus: "available"
contentStatus: "reviewed"
sourceLocale: "en"
sourceRevision: "16934ffa4f332059aa015ed0fee1d3695c0e6eff35be691c666360483939a7db"
translationRevision: "630301712a2d36b1aa2df37320628e60e3f82112bc406394ef4cc17fc1d4f449"
order: 5
---

# TikTools no navegador {#web-app}

<a href="../../app/login.html?locale=pt" target="_blank" rel="noopener">Entrar no TikTools</a> · Você pode voltar à página inicial com a sessão ativa. Mantenha a aba do aplicativo aberta para executar as automações.

[Configure uma saudação](#profile) para que `!hello` registre uma mensagem no TikTools sem enviá-la ao chat.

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

Em **Plugins**, instale **Local TTS** para leitura em voz alta ou **Neural Moderation** para filtrar o chat. Volte a **Automações** e vincule uma ação por vez. Desative a seleção aleatória.

| Ajuste | Exemplo |
| --- | --- |
| **Ler em voz alta** | Modelo de saudação · Voz local · 240 caracteres · fila de 3 |
| **Dar pontos extras** | +10 · 30 s por espectador |
| **Moderar chat** | **Alguém comenta** → `!quiet` → 0 s |

Crie uma regra separada e teste `!hello !quiet`. **Ocultar mensagem** ignora feed, pontos e ações. **Silenciar voz** impede só a leitura. A mensagem permanece no TikTok.

<details>
<summary>Quando carregar um modelo ONNX</summary>

Comece com a voz do dispositivo e o filtro de chat. Para usar um modelo, abra o plugin em cada aba e escolha entre baixar o modelo ou carregar arquivos locais. Local TTS ocupa cerca de 399 MB e Neural Moderation, 411 MB.

O modelo verifica comentários que correspondem ao filtro e têm até 220 caracteres. Com risco baixo, a mensagem passa. Com risco médio ou alto, a ação é executada. O filtro original é aplicado a comentários mais longos ou quando o modelo está ocupado ou indisponível.

</details>

## Teste o Stage Alerts no OBS {#stage}

<GuideWalkthrough ids="webPlugins webStageAlerts" />

<DocSteps>

1. Em **Plugins**, procure em **Plugins web** **Stage Alerts** e escolha **Instalar** ou **Abrir**. Selecione o primeiro projeto, `stage-alerts`, ou crie outro overlay para testar.
2. **Presente** → `Valeu, {name}, por {gift}!` → **Salvar overlay**
3. A **Prévia** mostra suas edições. A **Saída para OBS** aguarda um alerta. Clique em **Testar** fora do ar. Todas as fontes conectadas recebem o teste.
4. Escolha **Criar e copiar URL** ou **Copiar URL do overlay**. Cole o link em uma fonte de navegador do OBS. Guarde-o em segredo. Se vazar, use **Rodar token** e atualize o OBS ou **Revogar token** para cortar o acesso.

</DocSteps>

<details>
<summary>Ouvir ou filtrar por regra</summary>

Com uma LIVE conectada, ative **Enviar novos eventos ao overlay** para o evento escolhido. Editar a mensagem ou trocar o evento desativa a escuta. Para filtrar alertas, mantenha esse controle desligado e vincule uma ação **Mostrar alerta** a `Saudação`. Use `main` para o primeiro projeto ou digite o ID do outro. Na ação, use o modelo com chaves duplas.

</details>

## Transferir um documento salvo {#documents}

<DocSteps>

1. Em **Configurações → Conta e Cloud → Meus documentos**, clique em **Baixar** ao lado da versão que deseja guardar.
2. Clique em **Importar JSON**, escolha o arquivo e abra **Revisar alterações**. Antes de substituir um documento, baixe a versão atual.
3. Confirme o salvamento na nuvem. As preferências entram em vigor imediatamente. Cada overlay importado recebe outro ID e precisa de seu próprio link para o OBS.

</DocSteps>

Substituir as automações troca todos os perfis, regras, variáveis e valores de pontos. Os eventos importados ficam desativados. Revise as ações antes de ativá-los. Instale os plugins separadamente.

## Se algo faltar {#troubleshooting}

<GuideWalkthrough ids="webAccount webSettings" />

- **Canal ausente.** Confira o usuário e se o criador está ao vivo. Desconecte qualquer transmissão ativa na conta. Se atingir o limite de conexões, espere um minuto antes de tentar novamente. Salas que exigem uma sessão do TikTok precisam do [aplicativo de desktop](installation.md).
- **Alterações ausentes.** Reabra o perfil salvo na mesma conta. Se outra aba mudou a cópia na nuvem, guarde o texto do rascunho antes de recarregar a versão nova.
- **Só no desktop.** Plugins nativos, atalhos globais e ações HTTP de saída exigem o aplicativo de desktop. Limpe a busca em **Plugins** para ver o link de download.
