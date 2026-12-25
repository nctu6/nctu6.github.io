// Local previews for the daily ranking. Other works retain their original cover and link.
(() => {
  const lang = document.documentElement.lang;
  const t = (zh, english, japanese) => lang === "en" ? english : lang === "ja" ? japanese : zh;
  function make(tag, name, text) {
    const node = document.createElement(tag);
    node.className = name;
    node.textContent = text || "";
    if (tag === "button") node.type = "button";
    return node;
  }
  function chooser(node, title, items) {
    const controls = make("div","sample-options");
    controls.setAttribute("role","group");
    controls.setAttribute("aria-label",title);
    const output = make("div","sample-result");
    output.setAttribute("aria-live","polite");
    function pick(i) {
      const [,name,description,url] = items[i];
      const label = make(url ? "a" : "strong", "sample-name", name + (url ? " ↗" : ""));
      if (url) {
        label.href = url;
        label.target = "_blank";
        label.rel = "noopener";
      }
      output.replaceChildren(label, make("span","",description));
      Array.from(controls.children).forEach((b,j)=>b.setAttribute("aria-pressed",String(i===j)));
    }
    items.forEach(([text], i)=>{
      const button = make("button","",text);
      button.onclick = () => pick(i);
      controls.append(button);
    });
    node.append(make("span","sample-title",title), controls, output);
    pick(0);
  }
  function stars(node) {
    const points = [[49,60],[17,42],[75,76],[35,75],[87,40]];
    const status = make("span","sample-title");
    status.setAttribute("role","status");
    const star = make("button","collect");
    const restart = make("button","again", t("再玩一次","Play again","もう一度"));
    let count = 0;
    function update() {
      const done = count === points.length;
      status.textContent = (done ? t("收集完成","All collected","集め終わりました") : t("點亮五顆星","Light five stars","五つの星を灯す")) + "  ·  " + count + " / 5";
      restart.hidden = !done;
      star.hidden = done;
      if (done) return restart.focus({preventScroll:true});
      const [x,y] = points[count];
      star.style.left = x+"%";
      star.style.top = y+"%";
      star.setAttribute("aria-label",t("點亮星星 ","Light star ","星を灯す ")+(count+1));
    }
    star.onclick = () => {
      const dot = make("span","starlight");
      dot.style.left = star.style.left;
      dot.style.top = star.style.top;
      node.append(dot);
      count++;
      update();
    };
    restart.onclick = () => {
      node.querySelectorAll(".starlight").forEach(dot=>dot.remove());
      count = 0;
      update();
      star.focus({preventScroll:true});
    };
    node.append(status,star,restart);
    update();
  }
  const cases = "https://agentusecases.0x6.ai/use-cases/";
  const samples = {
    agentusecases(node) {
      chooser(node, t("挑一個 AI 案例","Choose a use case","AI の事例を選ぶ"),[
        [t("整理早報","News brief","朝刊をまとめる"),t("每天早上收到一封信","A daily email briefing","毎朝メールで届く"),"RSS + Reddit → OpenClaw",cases+"building-a-self-hosted-daily-news-agent-with-openclaw"],
        [t("做遊戲","Game","ゲームをつくる"),t("和 Claude 做塔防遊戲","Build a tower defense game","Claude とタワーディフェンスをつくる"),t("用文字描述玩法","Describe the rules in words","遊び方を文章で伝える"),cases+"building-a-tower-defense-game-with-claude"]
      ]);
    },
    "x-feed"(node) {
      chooser(node, t("試切主題 · 示意","Switch topics · Preview","話題を切り替える · 見本"),[
        ["News",t("追蹤今天的大事","Today’s headlines","今日の主なニュース"),t("國際新聞   /   科技動態","World news   /   Technology","国際ニュース   /   テクノロジー")],
        ["AI",t("跟上模型進展","Follow model releases","モデルの発表を追う"),t("研究論文   /   開源模型","Papers   /   Open models","論文   /   オープンモデル")],
        ["Space",t("仰望星空","Look up at the sky","空を見上げる"),t("火箭發射   /   太空探索","Launches   /   Exploration","打ち上げ   /   宇宙探査")]
      ]);
    },
    game: stars
  };
  for (const card of document.querySelectorAll(".popular-card")) {
    const render = samples[card.dataset.appId];
    if (!render) continue;
    const node = card.querySelector(".tile-thumb");
    node.replaceChildren();
    node.removeAttribute("aria-hidden");
    node.classList.add("sample");
    render(node);
  }
})();
