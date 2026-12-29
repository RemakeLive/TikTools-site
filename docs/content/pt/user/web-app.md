---
title: "RemakeLive Studio no navegador"
docId: "user.start.web-app"
translationKey: "user.start.web-app"
locale: "pt"
audience: "user"
featureStatus: "available"
contentStatus: "reviewed"
sourceLocale: "en"
sourceRevision: "2efe8e20d3472c139a883c1587ac782a34cabf68452896f5170874b7be9a070b"
translationRevision: "298ef8e766f818879b428ba4af34dc6eb6eda5acde53a4d539fb23928d113b7d"
order: 5
---

# RemakeLive Studio no navegador {#web-app}

<a href="../../app/login.html?locale=pt" target="_blank" rel="noopener">Entrar no RemakeLive Studio</a> · Você pode voltar à página inicial com a sessão ativa. Mantenha a aba do aplicativo aberta para executar as automações.

Para vincular o **Google**, escolha a conta do Google com o mesmo e-mail da sua conta do Studio. Confirme uma vez com a senha atual do Studio. Depois, você pode entrar das duas formas e manter os mesmos perfis e documentos.

[Configure uma saudação](#profile) para que `!hello` registre uma mensagem no RemakeLive Studio sem enviá-la ao chat.

## Conecte uma LIVE pública {#connect}

<GuideWalkthrough ids="webConnection feed feedInspector" />

<DocSteps>

1. Abra o <a href="../../app/?locale=pt" target="_blank" rel="noopener">RemakeLive Studio web</a>. Entre ou use **Criar conta** com um e-mail e uma senha de 8 a 128 caracteres. A [demonstração](first-live.md#connect) usa eventos fictícios. Sua conta do RemakeLive Studio dá acesso ao seu próprio espaço.
2. **Conexões** → Busque uma LIVE pública ou digite o usuário do criador → **Conectar**
3. **Atividade ao vivo** → Espectador → Pontos → **Análises**. A desconexão apaga os totais e as estatísticas da sessão.

</DocSteps>

### Conecte a Kick e teste um resgate {#kick}

Em **Conexões → Kick**, clique em **Conectar**. Se o canal exigir autorização, escolha **Continuar com a Kick** para vincular seu próprio canal. Você já entrou no Studio. Visitantes só podem acessar canais aprovados.

Ative **Reconectar ao recarregar** para retomar nesta aba e tentar novamente após interrupções. Desconectar interrompe os eventos. Sair do Studio mantém o vínculo na conta. O servidor criptografa a autorização e a guarda por até 30 dias após o último salvamento ou renovação. Para desvincular, desconecte e clique em **Revogar acesso à Kick**. Autorize novamente se a permissão expirar ou a Kick revogá-la.

**Eventos da Kick conectados** indica que o Studio pode receber novos eventos mesmo fora do ar. Resgate uma recompensa como *Saudação*. Confira o custo e o estado no feed. Os pontos do canal da Kick são independentes dos pontos de fidelidade do Studio.

Para alertas no navegador, instale **Stage Alerts**, salve um overlay e crie uma ação de alerta com uma saudação fixa. Em **Automações**, escolha **Resgate da Kick aceito**, filtre por `event.data.content` igual a `Saudação` e vincule a ação. Ative e salve a regra. Apenas resgates aceitos a executam. Teste em uma cena privada.

Cada presente de KICKs e sua mensagem aparecem na mesma linha. Use <code v-pre>{{event.data.giftAmount}}</code> para o valor e <code v-pre>{{event.data.comment}}</code> para a mensagem opcional na ação. Use texto fixo para evitar exibir mensagens do público. Novas assinaturas, renovações e assinaturas de presente usam o evento de assinatura.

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
2. **Modelos… → Comando específico** → `!hello` → Aplicar → **Salvar**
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
| `!hello` · `!HELLO Ana` | `Olá Ana` |
| `/hello` · `!helloworld` | Sem saudação |

[Modelos de comandos](automations/recipes.md#match-a-chat-command)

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

Comece com a voz do dispositivo e o filtro de chat. Para carregar um modelo, abra o plugin em cada aba e clique em **Baixar** (Local TTS ≈ 380 MiB, Neural Moderation ≈ 392 MiB). Se já tiver os arquivos, abra **Importar manualmente → Escolher arquivos**. Você pode adicioná-los em grupos. O carregamento começa quando todos estiverem marcados.

O modelo verifica comentários que correspondem ao filtro e têm até 220 caracteres. Com risco baixo, a mensagem passa. Com risco médio ou alto, a ação é executada. O filtro original é aplicado a comentários mais longos ou quando o modelo está ocupado ou indisponível.

</details>

## Use o Stage Alerts {#stage}

<GuideWalkthrough ids="webPlugins webStageAlerts" />

<DocSteps>

1. **Plugins → Plugins web → Stage Alerts** → **Instalar** ou **Abrir**
2. Busque um projeto salvo no seletor ou abra **Novo** e escolha **Novo cartão 3D** ou **Novo texto**.
3. **Presente** → `Valeu, {name}, por {gift}!` → Ajuste **Cor** e **Duração** e confira a **Prévia** → **Salvar overlay**
4. Expanda **Fonte de navegador**. Clique em **Criar e copiar URL** ou **Copiar URL do overlay**. Cole o link privado em uma fonte de navegador.
5. Fora do ar, abra a aba **Saída do overlay** e clique em **Testar**. Todas as fontes conectadas recebem o alerta.

</DocSteps>

Se o link vazar, use **Rodar token** e atualize cada fonte ou **Revogar token** para cortar o acesso.

Os projetos existentes mantêm os IDs e links dos overlays, inclusive `stage-alerts` e `overlay-caption`. Cada projeto novo tem seu próprio link.

Cada overlay guarda os últimos 128 alertas no plano **Free** ou 512 no **Pro** para recuperar os que faltarem após a reconexão.

[Transfira um cartão 3D com JSON para desktop](overlays/index.md#stage-transfer)

<details>
<summary>Abrir o alerta atual no Stage Studio</summary>

Clique em **Stage Studio**. Exporte o design completo em JSON ou HTML antes de fechar o editor ou aplicar o estilo.

**Aplicar estilo** copia apenas a cor e a duração (2, 5 ou 10 segundos) para o rascunho. Clique em **Salvar overlay** para atualizar a saída do overlay pelo servidor.

</details>

<details>
<summary>Ouvir ou filtrar por regra</summary>

Com uma LIVE conectada, ative **Enviar novos eventos ao overlay** para mostrar todos os eventos do tipo selecionado. Alterar o evento ou a mensagem interrompe a escuta.

Para mostrar apenas as saudações, deixe a escuta desativada. Vincule **Mostrar alerta** a `Saudação`, selecione o projeto salvo e cole o modelo de saudação com chaves duplas no texto da ação.

</details>

## Consultar e transferir documentos salvos {#documents}

<DocSteps>

1. Abra **Configurações → Conta e Cloud → Meus documentos**. Pesquise por nome ou ID, filtre por tipo e ordene por nome ou tamanho. Selecione uma linha JSON para consultar a revisão salva.
2. Use o ícone de download para baixar um arquivo. **Baixar ZIP** inclui todos os arquivos JSON disponíveis para download, mesmo com a lista filtrada. Extraia o ZIP antes de importar.
3. Clique em **Importar JSON**, selecione um arquivo e abra **Revisar alterações**. Baixe a versão atual antes de substituí-la.
4. Confirme o salvamento. As preferências entram em vigor imediatamente. Cada overlay importado recebe outro ID e precisa de um link privado próprio.

</DocSteps>

**Importar JSON** também aceita arquivos do Stage Alerts v2 para desktop sem imagens personalizadas. Cada arquivo cria um projeto 3D.

Substituir as automações troca todos os perfis, regras, variáveis e valores de pontos. Os eventos importados ficam desativados. Revise as ações antes de ativá-los. Instale os plugins separadamente.

## Exporte o perfil ou exclua a conta {#privacy}

Abra **Configurações → Conta e Cloud → Privacidade e dados**. **Baixar perfil** salva o ID, e-mail, métodos de acesso e plano em JSON. Use **Baixar ZIP** separadamente para os documentos. Mantenha os dois arquivos privados.

Escolha **Excluir conta**, marque a caixa e digite a senha atual ou escolha a conta Google vinculada. Ainda é possível cancelar. Ao confirmar **Excluir conta**, o perfil, os documentos na nuvem, o plano e o histórico de overlays são removidos permanentemente do serviço ativo. As sessões e os links dos overlays deixam de funcionar. A conta Google, as cópias locais e os backups externos permanecem.

## Se algo faltar {#troubleshooting}

<GuideWalkthrough ids="webAccount webSettings" />

- **Canal ausente.** Confira o usuário e se o criador está ao vivo. Desconecte qualquer transmissão ativa na conta. Se atingir o limite de conexões, espere um minuto antes de tentar novamente. Salas que exigem uma sessão do TikTok precisam do [aplicativo de desktop](installation.md).
- **Alterações ausentes.** Reabra o perfil salvo na mesma conta. Se outra aba mudou a cópia na nuvem, guarde o texto do rascunho antes de recarregar a versão nova.
- **Só no desktop.** Plugins nativos, atalhos globais e ações HTTP de saída exigem o aplicativo de desktop. Limpe a busca em **Plugins** para ver o link de download.
