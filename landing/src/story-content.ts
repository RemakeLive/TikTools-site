import type { DocLocale } from '../../docs/locales.ts';
import type { AlertKind } from './content.ts';

export type BenchAction = 'bell' | 'screen' | 'coins';

export interface StoryContent {
  title: string;
  lead: string;
  skip: string;
  stops: Array<{ title: string; text: string; link: string; guide: string }>;
  bench: {
    title: string;
    when: string;
    events: Record<AlertKind, string>;
    then: string;
    actions: Record<BenchAction, string>;
    wait: string;
    throw: Record<AlertKind, string>;
    sound: string;
    arrived: Record<AlertKind, string>;
    results: Record<BenchAction, string>;
    report: string;
    status: { ready: string; idle: string; resting: string; busy: string };
  };
}

const guides = ['first-live.html', 'automations/first-rule.html', 'automations/recipes.html', 'overlays/', 'points/rules.html'];

const stops = (...texts: Array<[title: string, text: string, link: string]>): StoryContent['stops'] =>
  texts.map(([title, text, link], i) => ({ title, text, link, guide: guides[i]! }));

const en: StoryContent = {
  title: 'Every gift moves something',
  lead: 'This toy does what TikTools does on your computer: it takes what your viewers send and turns it into something they hear, see and earn. Scroll down and follow one rose.',
  skip: 'Go straight to the demo',
  stops: stops(
    ['It comes in through a provider', 'Choose a live provider and connect to a channel. TikTok LIVE was the first provider; available events depend on the platform.', 'Connect your first LIVE'],
    ['Your rules turn inside', 'A rule is a trigger, any conditions you want and a list of actions. A cooldown, shared or per viewer, keeps a shower of gifts from burying your stream.', 'Make a rule'],
    ['They hear it', 'Any event can play a sound file of yours. Set the volume and choose what happens when another one arrives: play both, start over or ignore it.', 'See recipes with sound'],
    ['They see it', 'An overlay is an address that you add to OBS as a browser source. This is still experimental and needs the Event Gateway plugin.', 'How overlays work'],
    ['They earn it', 'Name your own currency and decide what each message, gift or like is worth. Viewers level up and show on your leaderboard.', 'Hand out points'],
  ),
  bench: {
    title: 'Your turn: build a rule',
    when: 'When this arrives',
    events: { gift: 'A gift', follow: 'A follow', comment: 'A comment' },
    then: 'do this',
    actions: { bell: 'Ring the bell', screen: 'Show the alert', coins: 'Give 10 points' },
    wait: 'then rest for',
    throw: { gift: 'Throw in a rose', follow: 'Throw in a heart', comment: 'Throw in a comment' },
    sound: 'Sound',
    arrived: { gift: '{name} sent a rose', follow: '{name} followed you', comment: '{name} commented' },
    results: { bell: 'bell selected', screen: 'alert selected', coins: 'their total is {points} points' },
    report: 'Simulation: {arrived}: {results}.',
    status: {
      busy: 'The machine queue is full. Try again shortly.',
      ready: 'The rule is ready. Throw something into the horn.',
      idle: 'The rule matched, but it has no actions. Switch one on.',
      resting: 'The rule is resting. It is back in {seconds} s.',
    },
  },
};

const es: StoryContent = {
  title: 'Cada regalo mueve algo',
  lead: 'Este juguete hace lo mismo que TikTools en tu PC: recibe lo que manda tu público y lo convierte en algo que se oye, se ve y se gana. Baja y síguele la pista a una rosa.',
  skip: 'Ir directo a la demo',
  stops: stops(
    ['Entra por un proveedor', 'Elige un proveedor y conecta un canal. TikTok LIVE fue el primero; los eventos disponibles dependen de la plataforma.', 'Conectar tu primer LIVE'],
    ['Por dentro giran tus reglas', 'Una regla es un disparador, las condiciones que quieras y una lista de acciones. El tiempo de espera, general o por espectador, evita que una lluvia de regalos tape tu directo.', 'Crear una regla'],
    ['Se oye', 'Cada evento puede tocar un audio tuyo. Ajusta el volumen y elige qué pasa si llega otro mientras suena: que se mezclen, que empiece de nuevo o que se ignore.', 'Ver recetas con sonido'],
    ['Se ve', 'Un overlay es una dirección que añades a OBS como fuente de navegador. Todavía es experimental y necesita el plugin Event Gateway.', 'Cómo funcionan los overlays'],
    ['Se gana', 'Ponle nombre a tu moneda y decide cuánto vale cada mensaje, regalo o like. Tus espectadores suben de nivel y salen en tu clasificación.', 'Repartir puntos'],
  ),
  bench: {
    title: 'Te toca: arma una regla',
    when: 'Cuando llegue',
    events: { gift: 'Un regalo', follow: 'Un seguidor', comment: 'Un comentario' },
    then: 'haz esto',
    actions: { bell: 'Tocar la campana', screen: 'Mostrar la alerta', coins: 'Dar 10 puntos' },
    wait: 'y descansa',
    throw: { gift: 'Echar una rosa', follow: 'Echar un corazón', comment: 'Echar un comentario' },
    sound: 'Sonido',
    arrived: { gift: '{name} envió una rosa', follow: '{name} te sigue', comment: '{name} comentó' },
    results: { bell: 'campana seleccionada', screen: 'alerta seleccionada', coins: 'ya lleva {points} puntos' },
    report: 'Simulación: {arrived}: {results}.',
    status: {
      busy: 'La cola de la máquina está llena. Intenta de nuevo en unos segundos.',
      ready: 'La regla está lista. Echa algo por la bocina.',
      idle: 'La regla se cumplió, pero no tiene acciones. Enciende alguna.',
      resting: 'La regla descansa. Vuelve en {seconds} s.',
    },
  },
};

const pt: StoryContent = {
  title: 'Cada presente move alguma coisa',
  lead: 'Este brinquedo faz o mesmo que o TikTools no seu computador: recebe o que o público envia e transforma em algo que se ouve, se vê e se ganha. Role a página e siga uma rosa.',
  skip: 'Ir direto para a demo',
  stops: stops(
    ['Entra por um provedor', 'Escolha um provedor e conecte um canal. O TikTok LIVE foi o primeiro; os eventos disponíveis dependem da plataforma.', 'Conectar sua primeira LIVE'],
    ['Por dentro giram as suas regras', 'Uma regra é um gatilho, as condições que você quiser e uma lista de ações. O tempo de espera, geral ou por espectador, impede que uma chuva de presentes encubra a sua transmissão.', 'Criar uma regra'],
    ['Dá para ouvir', 'Qualquer evento pode tocar um áudio seu. Ajuste o volume e escolha o que acontece se chegar outro enquanto ele toca: misturar, recomeçar ou ignorar.', 'Ver receitas com som'],
    ['Dá para ver', 'Um overlay é um endereço que você adiciona ao OBS como fonte de navegador. Ainda é experimental e precisa do plugin Event Gateway.', 'Como funcionam os overlays'],
    ['Dá para ganhar', 'Dê um nome à sua moeda e decida quanto vale cada mensagem, presente ou curtida. Os espectadores sobem de nível e aparecem na sua classificação.', 'Distribuir pontos'],
  ),
  bench: {
    title: 'Sua vez: monte uma regra',
    when: 'Quando chegar',
    events: { gift: 'Um presente', follow: 'Um seguidor', comment: 'Um comentário' },
    then: 'faça isto',
    actions: { bell: 'Tocar o sino', screen: 'Mostrar o alerta', coins: 'Dar 10 pontos' },
    wait: 'e descanse',
    throw: { gift: 'Jogar uma rosa', follow: 'Jogar um coração', comment: 'Jogar um comentário' },
    sound: 'Som',
    arrived: { gift: '{name} enviou uma rosa', follow: '{name} seguiu você', comment: '{name} comentou' },
    results: { bell: 'sino selecionado', screen: 'alerta selecionado', coins: 'o total é de {points} pontos' },
    report: 'Simulação: {arrived}: {results}.',
    status: {
      busy: 'A fila da máquina está cheia. Tente de novo em instantes.',
      ready: 'A regra está pronta. Jogue algo na corneta.',
      idle: 'A regra foi atendida, mas não tem ações. Ligue alguma.',
      resting: 'A regra está descansando. Volta em {seconds} s.',
    },
  },
};

const fr: StoryContent = {
  title: 'Chaque cadeau met quelque chose en marche',
  lead: 'Ce jouet fait ce que TikTools fait sur votre ordinateur : il prend ce que votre public envoie et le transforme en quelque chose qui s’entend, se voit et se gagne. Descendez et suivez une rose.',
  skip: 'Aller directement à la démo',
  stops: stops(
    ['Tout entre par un fournisseur', 'Choisissez un fournisseur et connectez une chaîne. TikTok LIVE a été le premier ; les événements disponibles dépendent de la plateforme.', 'Connecter votre premier LIVE'],
    ['Vos règles tournent à l’intérieur', 'Une règle, c’est un déclencheur, les conditions de votre choix et une liste d’actions. Un délai de repos, commun ou par spectateur, évite qu’une pluie de cadeaux ne recouvre votre direct.', 'Créer une règle'],
    ['Ça s’entend', 'Chaque événement peut lancer un de vos fichiers audio. Réglez le volume et choisissez ce qui se passe si un autre arrive pendant la lecture : superposer, recommencer ou ignorer.', 'Voir des recettes sonores'],
    ['Ça se voit', 'Un overlay est une adresse que vous ajoutez à OBS comme source navigateur. C’est encore expérimental et il faut le plugin Event Gateway.', 'Comment fonctionnent les overlays'],
    ['Ça se gagne', 'Donnez un nom à votre monnaie et décidez de la valeur de chaque message, cadeau ou like. Vos spectateurs montent de niveau et apparaissent dans votre classement.', 'Distribuer des points'],
  ),
  bench: {
    title: 'À vous : montez une règle',
    when: 'Quand arrive',
    events: { gift: 'Un cadeau', follow: 'Un abonné', comment: 'Un commentaire' },
    then: 'faire ceci',
    actions: { bell: 'Sonner la cloche', screen: 'Afficher l’alerte', coins: 'Donner 10 points' },
    wait: 'puis se reposer',
    throw: { gift: 'Lancer une rose', follow: 'Lancer un cœur', comment: 'Lancer un commentaire' },
    sound: 'Son',
    arrived: { gift: '{name} a envoyé une rose', follow: '{name} vous suit', comment: '{name} a commenté' },
    results: { bell: 'cloche sélectionnée', screen: 'alerte sélectionnée', coins: 'son total est de {points} points' },
    report: 'Simulation : {arrived} : {results}.',
    status: {
      busy: 'La file de la machine est pleine. Réessayez dans un instant.',
      ready: 'La règle est prête. Lancez quelque chose dans le pavillon.',
      idle: 'La règle s’est déclenchée, mais elle n’a aucune action. Activez-en une.',
      resting: 'La règle se repose. Elle revient dans {seconds} s.',
    },
  },
};

const zh: StoryContent = {
  title: '每份礼物都会触发点什么',
  lead: '这台玩具做的事，就是 TikTools 在你电脑上做的事：接住观众送来的东西，变成听得到、看得到、赚得到的反馈。向下滚动，跟着一朵玫瑰走。',
  skip: '直接看演示',
  stops: stops(
    ['通过直播提供方进入', '选择直播提供方并连接频道。TikTok LIVE 是首个提供方；可用事件取决于平台。', '连接你的第一场 LIVE'],
    ['里面转动的是你的规则', '一条规则由触发器、你想要的条件和一组动作组成。冷却时间可以全局共用，也可以按观众计算，礼物再多也不会淹没直播。', '创建规则'],
    ['听得到', '任何事件都能播放你自己的音频文件。调好音量，再决定播放途中又来一个时怎么办：叠加播放、重新开始或忽略。', '查看带声音的配方'],
    ['看得到', '叠加层是一个网址，把它作为浏览器源添加到 OBS 即可。此功能仍是实验性的，需要 Event Gateway 插件。', '了解叠加层'],
    ['赚得到', '给你的货币起个名字，决定每条消息、每份礼物或每个赞值多少。观众会升级，并出现在你的排行榜上。', '发放积分'],
  ),
  bench: {
    title: '轮到你了：搭一条规则',
    when: '当收到',
    events: { gift: '礼物', follow: '关注', comment: '评论' },
    then: '就执行',
    actions: { bell: '敲响铃铛', screen: '显示提醒', coins: '奖励 10 积分' },
    wait: '然后休息',
    throw: { gift: '投入一朵玫瑰', follow: '投入一颗爱心', comment: '投入一条评论' },
    sound: '声音',
    arrived: { gift: '{name} 送出了一朵玫瑰', follow: '{name} 关注了你', comment: '{name} 发表了评论' },
    results: { bell: '已选择铃铛', screen: '已选择提醒', coins: '累计 {points} 积分' },
    report: '模拟：{arrived}：{results}。',
    status: {
      busy: '机器队列已满，请稍后重试。',
      ready: '规则已就绪。往喇叭里投点东西吧。',
      idle: '规则已匹配，但没有任何动作。请打开一个。',
      resting: '规则正在休息，{seconds} 秒后恢复。',
    },
  },
};

const ja: StoryContent = {
  title: 'ギフトが届くたび、何かが動く',
  lead: 'このおもちゃは、TikTools がパソコンでしていることと同じです。視聴者が送ったものを受け取り、聞こえる、見える、もらえる形に変えます。スクロールして、1本のバラを追いかけてみてください。',
  skip: 'デモへ進む',
  stops: stops(
    ['プロバイダーから入ってきます', 'プロバイダーを選び、チャンネルに接続します。TikTok LIVE は最初のプロバイダーで、利用できるイベントはプラットフォームによって異なります。', '最初の LIVE に接続する'],
    ['中ではルールが回ります', 'ルールは、きっかけになるイベント、好みの条件、実行するアクションの組み合わせです。クールダウンは全体でも視聴者ごとでも設定でき、ギフトが続いても配信が埋もれません。', 'ルールを作る'],
    ['聞こえる', 'どのイベントでも、手持ちの音声ファイルを再生できます。音量を決め、再生中に次が来たら重ねる、最初から流す、無視する、のどれにするかを選べます。', '音を使うレシピを見る'],
    ['見える', 'オーバーレイは、OBS にブラウザソースとして追加するアドレスです。まだ実験的な機能で、Event Gateway プラグインが必要です。', 'オーバーレイの仕組み'],
    ['もらえる', '通貨に名前を付け、メッセージ、ギフト、いいねの価値を決めましょう。視聴者はレベルが上がり、ランキングに載ります。', 'ポイントを配る'],
  ),
  bench: {
    title: 'ルールを作ってみよう',
    when: '届いたら',
    events: { gift: 'ギフト', follow: 'フォロー', comment: 'コメント' },
    then: 'これを実行',
    actions: { bell: 'ベルを鳴らす', screen: 'アラートを表示', coins: '10ポイントを渡す' },
    wait: 'そのあと休む',
    throw: { gift: 'バラを投げ込む', follow: 'ハートを投げ込む', comment: 'コメントを投げ込む' },
    sound: '音',
    arrived: { gift: '{name} さんがバラを送りました', follow: '{name} さんがフォローしました', comment: '{name} さんがコメントしました' },
    results: { bell: 'ベルを選択', screen: 'アラートを選択', coins: '合計 {points} ポイントです' },
    report: 'シミュレーション：{arrived}：{results}。',
    status: {
      busy: 'キューがいっぱいです。少し待ってから再試行してください。',
      ready: 'ルールの準備ができました。ホーンに何か投げ込んでください。',
      idle: 'ルールに一致しましたが、アクションがありません。どれかをオンにしてください。',
      resting: 'ルールは休憩中です。あと {seconds} 秒で戻ります。',
    },
  },
};

export const storyContent: Record<DocLocale, StoryContent> = { en, es, pt, fr, zh, ja };
