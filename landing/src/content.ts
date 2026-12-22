/** Landing slot content per locale, converted from docs/content/<locale>/index.md.
 * Regenerate when those articles change substantially; links use {{base}} rewritten at runtime. */
export interface LandingContent { eyebrow: string; intro: string; start?: string; directory: string; user: string; developer: string; resources: string; footer: string; actions: { try: string; download: string; downloadUrl: string } }

export const landingContent: Record<string, LandingContent> = {
  "en": {
    "eyebrow": "<p>TikTools / LIVE toolkit</p>",
    "intro": "<h1 id=\"tiktools-documentation\">Your LIVE.<br />Your rules.</h1>\n<p>Connect TikTok LIVE, automate audience responses and design OBS overlays. Try the real interface with fictional data.</p>",
    "start": "<h2 id=\"start-here\">Take it to your next LIVE</h2>\n<p>Ready for your broadcast? Install TikTools for Windows or Linux, connect a creator, and watch your first audience events arrive.</p>\n<ol><li>[<strong>Check the requirements</strong> <span>Find the right setup for your system.</span>](./user/requirements.md)</li><li>[<strong>Install TikTools</strong> <span>Download and open a released binary.</span>](./user/installation.md)</li><li>[<strong>Connect to a LIVE</strong> <span>See your first events in the live feed.</span>](./user/first-live.md)</li></ol>",
    "directory": "<h2 id=\"explore-the-guides\">Make it yours</h2>\n<p>Get your setup working, or extend it with your own plugins.</p>",
    "user": "<h3 id=\"user-guides\"><a href=\"{{base}}en/user/\">User guides</a></h3>\n<p>Connect your stream, reward your viewers, and automate the moments that matter. Follow a workflow from its first click to a result you can check.</p>\n<ul><li><a href=\"{{base}}en/user/automations/first-rule.html\">Create your first automation</a></li><li><a href=\"{{base}}en/user/overlays/\">Set up OBS and overlays</a></li><li><a href=\"{{base}}en/user/points/rules.html\">Understand viewer points</a></li></ul>",
    "developer": "<h3 id=\"developer-guides\"><a href=\"{{base}}en/developer/\">Developer guides</a></h3>\n<p>Work with the Rust host, Vue frontend, and typed control API. Start here if you build or extend the app.</p>\n<ul><li><a href=\"{{base}}en/developer/setup.html\">Set up your development environment</a></li><li><a href=\"{{base}}en/developer/architecture.html\">Explore the architecture and contracts</a></li><li><a href=\"{{base}}en/developer/plugins/quickstart.html\">Build your first plugin</a></li></ul>",
    "resources": "<h2 id=\"resources\">Everything you need to keep going</h2>\n<ul><li>[<strong>UI component reference</strong> <span>17 families with interactive examples, states and source.</span>](./developer/components/index.md)</li><li>[<strong>Troubleshooting</strong> <span>Find diagnostics and recover from common issues.</span>](./user/preferences/troubleshooting.md)</li><li>[<strong>Release notes</strong> <span>See what changed before you update.</span>](./releases/index.md)</li></ul>",
    "footer": "<p>The browser demo runs the real TikTools interface with fictional data. No installation or account is needed to try it. Guides cover the requirements for your real setup.</p>\n<p><a href=\"https://github.com/RemakeLive/TikTools-app\">Source on GitHub</a></p>",
    "actions": {
      "try": "Try TikTools",
      "download": "Download TikTools",
      "downloadUrl": "https://github.com/RemakeLive/TikTools-app/releases"
    }
  },
  "es": {
    "eyebrow": "<p>TikTools / Para tu próximo LIVE</p>",
    "intro": "<h1 id=\"tiktools-documentation\">Tu LIVE.<br />Tus reglas.</h1>\n<p>Conecta tu TikTok LIVE, automatiza las respuestas a tu audiencia y crea overlays para OBS. Prueba la interfaz real con datos ficticios.</p>",
    "start": "<h2 id=\"start-here\">Tu primer LIVE, paso a paso</h2>\n<p>Explora la aplicación aquí mismo o instálala para conectar tu LIVE. No necesitas herramientas de desarrollo.</p>\n<ol><li>[<strong>Revisa los requisitos</strong> <span>Encuentra la configuración para tu sistema.</span>](./user/requirements.md)</li><li>[<strong>Instala TikTools</strong> <span>Descarga y abre un binario publicado.</span>](./user/installation.md)</li><li>[<strong>Conecta un LIVE</strong> <span>Ve los primeros eventos en el feed en vivo.</span>](./user/first-live.md)</li></ol>",
    "directory": "<h2 id=\"explore-the-guides\">Encuentra tu punto de partida</h2>\n<p>Guías para usar TikTools y referencias para ampliarlo.</p>",
    "user": "<h3 id=\"user-guides\"><a href=\"{{base}}es/user/\">Guías de usuario</a></h3>\n<p>Prepara tu transmisión, responde a tu audiencia y simplifica las tareas diarias. Empieza aquí si utilizas la app.</p>\n<ul><li><a href=\"{{base}}es/user/automations/first-rule.html\">Crea tu primera automatización</a></li><li><a href=\"{{base}}es/user/overlays/\">Configura OBS y overlays</a></li><li><a href=\"{{base}}es/user/points/rules.html\">Conoce los puntos de espectadores</a></li></ul>",
    "developer": "<h3 id=\"developer-guides\"><a href=\"{{base}}es/developer/\">Guías de desarrollo</a></h3>\n<p>Trabaja con el host Rust, la interfaz Vue y la API de control tipada. Empieza aquí si desarrollas o amplías la app.</p>\n<ul><li><a href=\"{{base}}es/developer/setup.html\">Prepara tu entorno de desarrollo</a></li><li><a href=\"{{base}}es/developer/architecture.html\">Explora la arquitectura y los contratos</a></li><li><a href=\"{{base}}es/developer/plugins/quickstart.html\">Crea tu primer plugin</a></li></ul>",
    "resources": "<h2 id=\"resources\">Recursos para el camino</h2>\n<ul><li>[<strong>Referencia de componentes UI</strong> <span>17 familias con ejemplos y código fuente.</span>](./developer/components/index.md)</li><li>[<strong>Solución de problemas</strong> <span>Consulta diagnósticos y resuelve errores comunes.</span>](./user/preferences/troubleshooting.md)</li><li>[<strong>Notas de versiones</strong> <span>Revisa los cambios antes de actualizar.</span>](./releases/index.md)</li></ul>",
    "footer": "<p>Los ejemplos usan datos ficticios y guardan sus cambios dentro de la demo. Cada guía indica los requisitos y las funciones experimentales.</p>\n<p><a href=\"https://github.com/RemakeLive/TikTools-app\">Código en GitHub</a></p>",
    "actions": {
      "try": "Prueba TikTools",
      "download": "Descarga TikTools",
      "downloadUrl": "https://github.com/RemakeLive/TikTools-app/releases"
    }
  },
  "pt": {
    "eyebrow": "<p>TikTools / Ferramentas para sua LIVE</p>",
    "intro": "<h1 id=\"tiktools-documentation\">Sua LIVE.<br />Suas regras.</h1>\n<p>Conecte sua LIVE do TikTok, automatize respostas e crie sobreposições para o OBS. Experimente a interface real com dados fictícios.</p>",
    "start": "<h2 id=\"start-here\">Sua primeira LIVE, passo a passo</h2>\n<p>Instale o aplicativo, conecte um criador e confira seu primeiro evento. Você pode praticar na demonstração antes de começar.</p>\n<ol><li>[<strong>Confira os requisitos</strong> <span>Encontre a configuração adequada para seu sistema.</span>](./user/requirements.md)</li><li>[<strong>Instale o TikTools</strong> <span>Baixe e abra um binário publicado.</span>](./user/installation.md)</li><li>[<strong>Conecte-se a uma LIVE</strong> <span>Veja seus primeiros eventos no feed ao vivo.</span>](./user/first-live.md)</li></ol>",
    "directory": "<h2 id=\"explore-the-guides\">Encontre seu ponto de partida</h2>\n<p>Use o aplicativo ou desenvolva suas próprias integrações.</p>",
    "user": "<h3 id=\"user-guides\"><a href=\"{{base}}pt/user/\">Guias do usuário</a></h3>\n<p>Configure sua transmissão, responda ao público e facilite as tarefas do dia a dia. Comece aqui se você usa o aplicativo.</p>\n<ul><li><a href=\"{{base}}pt/user/automations/first-rule.html\">Crie sua primeira automação</a></li><li><a href=\"{{base}}pt/user/overlays/\">Configure OBS e overlays</a></li><li><a href=\"{{base}}pt/user/points/rules.html\">Entenda os pontos dos espectadores</a></li></ul>",
    "developer": "<h3 id=\"developer-guides\"><a href=\"{{base}}pt/developer/\">Guias de desenvolvimento</a></h3>\n<p>Trabalhe com o host Rust, o frontend Vue e a API de controle tipada. Comece aqui se você desenvolve ou amplia o aplicativo.</p>\n<ul><li><a href=\"{{base}}pt/developer/setup.html\">Configure seu ambiente de desenvolvimento</a></li><li><a href=\"{{base}}pt/developer/architecture.html\">Explore a arquitetura e os contratos</a></li><li><a href=\"{{base}}pt/developer/plugins/quickstart.html\">Crie seu primeiro plugin</a></li></ul>",
    "resources": "<h2 id=\"resources\">Recursos úteis pelo caminho</h2>\n<ul><li>[<strong>Referência de componentes de interface</strong> <span>17 famílias com exemplos e código-fonte.</span>](./developer/components/index.md)</li><li>[<strong>Solução de problemas</strong> <span>Encontre diagnósticos e resolva problemas comuns.</span>](./user/preferences/troubleshooting.md)</li><li>[<strong>Notas de versão</strong> <span>Veja o que mudou antes de atualizar.</span>](./releases/index.md)</li></ul>",
    "footer": "<p>A demonstração usa dados fictícios. Cada guia identifica os recursos experimentais e seus pré-requisitos.</p>\n<p><a href=\"https://github.com/RemakeLive/TikTools-app\">Código-fonte no GitHub</a></p>",
    "actions": {
      "try": "Experimente o TikTools",
      "download": "Baixar TikTools",
      "downloadUrl": "https://github.com/RemakeLive/TikTools-app/releases"
    }
  },
  "fr": {
    "eyebrow": "<p>TikTools / Outils pour vos LIVE</p>",
    "intro": "<h1 id=\"tiktools-documentation\">Votre LIVE.<br />Vos règles.</h1>\n<p>Connectez TikTok LIVE, automatisez les réponses et créez des incrustations OBS. Essayez l’interface réelle avec des données fictives.</p>",
    "start": "<h2 id=\"start-here\">Passez à votre prochain LIVE</h2>\n<p>Prêt à diffuser ? Installez TikTools pour Windows ou Linux, connectez un créateur et découvrez les premiers événements de votre audience.</p>\n<ol><li>[<strong>Vérifier les prérequis</strong> <span>Trouvez la configuration adaptée à votre système.</span>](./user/requirements.md)</li><li>[<strong>Installer TikTools</strong> <span>Téléchargez et ouvrez un binaire publié.</span>](./user/installation.md)</li><li>[<strong>Se connecter à un LIVE</strong> <span>Consultez vos premiers événements dans le flux en direct.</span>](./user/first-live.md)</li></ol>",
    "directory": "<h2 id=\"explore-the-guides\">Créez une configuration à votre image</h2>\n<p>Faites fonctionner votre installation ou enrichissez-la avec vos propres plugins.</p>",
    "user": "<h3 id=\"user-guides\"><a href=\"{{base}}fr/user/\">Guides d’utilisation</a></h3>\n<p>Connectez votre diffusion, récompensez vos spectateurs et automatisez les moments qui comptent. Suivez chaque parcours du premier clic jusqu’à un résultat que vous pouvez vérifier.</p>\n<ul><li><a href=\"{{base}}fr/user/automations/first-rule.html\">Créer votre première automatisation</a></li><li><a href=\"{{base}}fr/user/overlays/\">Configurer OBS et les incrustations</a></li><li><a href=\"{{base}}fr/user/points/rules.html\">Comprendre les points des spectateurs</a></li></ul>",
    "developer": "<h3 id=\"developer-guides\"><a href=\"{{base}}fr/developer/\">Guides de développement</a></h3>\n<p>Travaillez avec l’hôte Rust, l’interface Vue et l’API de contrôle typée. Commencez ici si vous développez ou étendez l’application.</p>\n<ul><li><a href=\"{{base}}fr/developer/setup.html\">Préparer votre environnement de développement</a></li><li><a href=\"{{base}}fr/developer/architecture.html\">Explorer l’architecture et les contrats</a></li><li><a href=\"{{base}}fr/developer/plugins/quickstart.html\">Créer votre premier plugin</a></li></ul>",
    "resources": "<h2 id=\"resources\">Tout pour continuer</h2>\n<ul><li>[<strong>Référence des composants d’interface</strong> <span>17 familles avec exemples interactifs, états et code source.</span>](./developer/components/index.md)</li><li>[<strong>Dépannage</strong> <span>Consultez les diagnostics et résolvez les problèmes courants.</span>](./user/preferences/troubleshooting.md)</li><li>[<strong>Notes de version</strong> <span>Consultez les changements avant la mise à jour.</span>](./releases/index.md)</li></ul>",
    "footer": "<p>La démo dans le navigateur utilise la véritable interface TikTools avec des données fictives. Aucune installation ni aucun compte ne sont nécessaires pour l’essayer. Les guides couvrent les prérequis de votre installation réelle.</p>\n<p><a href=\"https://github.com/RemakeLive/TikTools-app\">Code source sur GitHub</a></p>",
    "actions": {
      "try": "Essayer TikTools",
      "download": "Télécharger TikTools",
      "downloadUrl": "https://github.com/RemakeLive/TikTools-app/releases"
    }
  },
  "zh": {
    "eyebrow": "<p>TikTools / 直播工具箱</p>",
    "intro": "<h1 id=\"tiktools-documentation\">你的直播，<br />由你做主。</h1>\n<p>连接 TikTok LIVE，自动回应观众并设计 OBS 叠加层。用虚构数据体验真实界面。</p>",
    "start": "<h2 id=\"start-here\">下一场直播，用上 TikTools</h2>\n<p>准备好开播了吗？安装适用于 Windows 或 Linux 的 TikTools，连接主播，查看第一批观众事件。</p>\n<ol><li>[<strong>查看系统要求</strong> <span>找到适合你的系统环境。</span>](./user/requirements.md)</li><li>[<strong>安装 TikTools</strong> <span>下载并打开已发布的程序。</span>](./user/installation.md)</li><li>[<strong>连接直播</strong> <span>在事件流中查看第一批事件。</span>](./user/first-live.md)</li></ol>",
    "directory": "<h2 id=\"explore-the-guides\">打造你的专属配置</h2>\n<p>完成直播配置，或编写自己的插件来扩展功能。</p>",
    "user": "<h3 id=\"user-guides\"><a href=\"{{base}}zh/user/\">用户指南</a></h3>\n<p>连接直播、奖励观众，将重要时刻转为自动化操作。跟随指南，从第一次点击走到可检查的结果。</p>\n<ul><li><a href=\"{{base}}zh/user/automations/first-rule.html\">创建第一条自动化</a></li><li><a href=\"{{base}}zh/user/overlays/\">设置 OBS 与叠加层</a></li><li><a href=\"{{base}}zh/user/points/rules.html\">了解观众积分</a></li></ul>",
    "developer": "<h3 id=\"developer-guides\"><a href=\"{{base}}zh/developer/\">开发者指南</a></h3>\n<p>开发 Rust 宿主、Vue 前端及类型化控制 API。构建或扩展应用的开发者请从这里开始。</p>\n<ul><li><a href=\"{{base}}zh/developer/setup.html\">设置开发环境</a></li><li><a href=\"{{base}}zh/developer/architecture.html\">探索架构与契约</a></li><li><a href=\"{{base}}zh/developer/plugins/quickstart.html\">构建第一个插件</a></li></ul>",
    "resources": "<h2 id=\"resources\">继续探索所需的资源</h2>\n<ul><li>[<strong>UI 组件参考</strong> <span>17 个组件族，附交互示例、状态与源码。</span>](./developer/components/index.md)</li><li>[<strong>故障排查</strong> <span>查找诊断信息，恢复常见故障。</span>](./user/preferences/troubleshooting.md)</li><li>[<strong>发行说明</strong> <span>更新前先了解变化。</span>](./releases/index.md)</li></ul>",
    "footer": "<p>浏览器演示运行真实的 TikTools 界面，使用虚构数据。无需安装或注册账户即可试用。指南会说明真实配置所需的条件。</p>\n<p><a href=\"https://github.com/RemakeLive/TikTools-app\">GitHub 源码</a></p>",
    "actions": {
      "try": "试用 TikTools",
      "download": "下载 TikTools",
      "downloadUrl": "https://github.com/RemakeLive/TikTools-app/releases"
    }
  },
  "ja": {
    "eyebrow": "<p>TikTools / LIVE ツールキット</p>",
    "intro": "<h1 id=\"tiktools-documentation\">あなたの LIVE を、<br />思いどおりに。</h1>\n<p>TikTok LIVE に接続し、視聴者への対応を自動化し、OBS オーバーレイをデザイン。架空のデータで実際の画面を試せます。</p>",
    "start": "<h2 id=\"start-here\">次の LIVE で使ってみる</h2>\n<p>配信に取り入れる準備ができたら、Windows または Linux に TikTools をインストール。クリエイターに接続して、視聴者から届く最初のイベントを確認しましょう。</p>\n<ol><li>[<strong>動作要件を確認</strong> <span>自分の環境に合う構成を探します。</span>](./user/requirements.md)</li><li>[<strong>TikTools をインストール</strong> <span>公開済みバイナリを取得して開きます。</span>](./user/installation.md)</li><li>[<strong>LIVE に接続</strong> <span>ライブフィードで最初のイベントを確認します。</span>](./user/first-live.md)</li></ol>",
    "directory": "<h2 id=\"explore-the-guides\">自分らしい配信環境へ</h2>\n<p>配信環境を整える手順から、独自プラグインでの拡張まで。</p>",
    "user": "<h3 id=\"user-guides\"><a href=\"{{base}}ja/user/\">ユーザーガイド</a></h3>\n<p>LIVE に接続し、視聴者にポイントを付与して、配信中の反応を自動化。最初のクリックから結果の確認まで、操作ごとのガイドで進められます。</p>\n<ul><li><a href=\"{{base}}ja/user/automations/first-rule.html\">最初の自動化を作る</a></li><li><a href=\"{{base}}ja/user/overlays/\">OBS とオーバーレイを設定する</a></li><li><a href=\"{{base}}ja/user/points/rules.html\">視聴者ポイントを理解する</a></li></ul>",
    "developer": "<h3 id=\"developer-guides\"><a href=\"{{base}}ja/developer/\">開発者ガイド</a></h3>\n<p>Rust ホスト、Vue フロントエンド、型付き Control API を扱います。アプリの開発や拡張はこちらから。</p>\n<ul><li><a href=\"{{base}}ja/developer/setup.html\">開発環境を整える</a></li><li><a href=\"{{base}}ja/developer/architecture.html\">構造と契約を調べる</a></li><li><a href=\"{{base}}ja/developer/plugins/quickstart.html\">最初のプラグインを作る</a></li></ul>",
    "resources": "<h2 id=\"resources\">使い続けるためのリソース</h2>\n<ul><li>[<strong>UI コンポーネントリファレンス</strong> <span>17系統の操作例、表示状態、ソースコード。</span>](./developer/components/index.md)</li><li>[<strong>トラブルシューティング</strong> <span>診断を見つけ、よくある問題から復旧します。</span>](./user/preferences/troubleshooting.md)</li><li>[<strong>リリースノート</strong> <span>更新前に変更を確認します。</span>](./releases/index.md)</li></ul>",
    "footer": "<p>ブラウザーデモは、実際の TikTools の UI を架空のデータで動かします。試すためのインストールやアカウントは不要です。実際の配信に必要な準備は、各ガイドで確認できます。</p>\n<p><a href=\"https://github.com/RemakeLive/TikTools-app\">GitHub のソース</a></p>",
    "actions": {
      "try": "TikTools を試す",
      "download": "TikTools をダウンロード",
      "downloadUrl": "https://github.com/RemakeLive/TikTools-app/releases"
    }
  }
};
