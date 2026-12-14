# 「我要学英语」UI 视觉改造方案 · 丑 +1

Source: ChatGPT conversation https://chatgpt.com/c/6b17a628-7568-83ea-b281-6e79bb6bba47
Copied from the rendered reply. Code blocks were copied with ChatGPT's Copy code (exact). Prose is the reply text.
Section 06 asked for 3 new phone mockups; that reply stopped at the heading and did not include generated images.

**锁定第一张参考图（uglier-01），第二张仅作为早期参考，不再作为设计标准。**

这次不是简单地给 Tailwind 换一套配色，而是要把整个产品的视觉语言统一成一种「故意画得不太对，但非常有辨识度」的丑萌抽象风格。

产品的反差感也要保留：名字叫「我要学英语」，打开之后学的却是 Crypto、金融、AI 等行业黑话。

## 色板（根据第一张参考图提炼的近似开发色值，并非原图逐像素取色）

| 名称 | 色值 |
| --- | --- |
| 芥末黄 | `#FFDC19` |
| 公路绿 | `#009F53` |
| 抽象紫 | `#793CC5` |
| 奶油纸白 | `#FAF1E2` |
| 怪诞粉 | `#F477B4` |
| 旗帜红 | `#EF493E` |
| 玩具蓝 | `#249FE5` |
| 马克笔黑 | `#171612` |

## 01. 全局 Design Tokens

### 视觉规范

| 元素 | 锁定设计方向 |
| --- | --- |
| 主色 | 高饱和黄色、绿色、紫色 |
| 背景 | 暖奶油色，有轻微纸张质感 |
| 描边 | 2–3px 黑色、不完全规则 |
| 圆角 | 不对称圆角，避免标准胶囊式圆角泛滥 |
| 标题 | 粗重、略微歪斜，像手工剪出来的字 |
| 正文 | 保持清晰易读，不必所有文字都手写 |
| 插画 | 扁平色块、粗线条、五官错位、比例失调 |
| 阴影 | 黑色硬阴影，不使用大面积模糊阴影 |
| 吉祥物 | 歪眼绿鸟、冷漠紫发角色，形成性格反差 |
| 动效 | 摇晃、弹跳、轻微变形，有笨拙感 |

### 全局 CSS 变量

可直接放入 `globals.css` 或 `index.css`。

```css
:root {
  /* Brand */
  --brand-yellow: #FFDC19;
  --brand-green: #009F53;
  --brand-purple: #793CC5;

  /* Supporting colors */
  --color-pink: #F477B4;
  --color-red: #EF493E;
  --color-blue: #249FE5;
  --color-orange: #FFA229;
  --color-lime: #92D936;

  /* Surfaces */
  --bg-paper: #FAF1E2;
  --bg-card: #FFF9EC;
  --bg-muted: #E5DFD4;

  /* Ink */
  --ink: #171612;
  --ink-secondary: #57524B;
  --ink-disabled: #99948B;

  /* Learning states */
  --state-success: #28B849;
  --state-error: #EF493E;
  --state-active: #FFDC19;
  --state-locked: #D9D5CE;

  /* Typography */
  --font-display: "Noto Sans SC", sans-serif;
  --font-body: "Noto Sans SC", system-ui, sans-serif;
  --font-weight-title: 900;
  --font-weight-body: 600;

  /* Irregular shapes */
  --stroke: 2.5px solid var(--ink);
  --stroke-thick: 3px solid var(--ink);
  --radius-card: 18px 12px 20px 14px;
  --radius-button: 13px 18px 12px 16px;
  --radius-node: 48% 52% 46% 54% /
                 53% 45% 55% 47%;

  /* Shadows */
  --shadow-card: 3px 4px 0 var(--ink);
  --shadow-button: 0 5px 0 var(--ink);

  /* Spacing */
  --space-xs: 4px;
  --space-sm: 8px;
  --space-md: 16px;
  --space-lg: 24px;

  /* Mascot */
  --mascot-owl: #009F53;
  --mascot-beak: #FFA229;
  --mascot-hair: #793CC5;
  --mascot-rotation: -7deg;

  /* Layout */
  --mobile-max-width: 480px;
  --nav-height: 72px;
}

* {
  box-sizing: border-box;
}

body {
  margin: 0;
  color: var(--ink);
  background: var(--bg-paper);
  font-family: var(--font-body);
}

button {
  font: inherit;
  color: inherit;
  cursor: pointer;
  -webkit-tap-highlight-color: transparent;
}

button:focus-visible {
  outline: 3px dashed var(--brand-purple);
  outline-offset: 4px;
}

button:disabled {
  cursor: not-allowed;
}

.app-shell {
  position: relative;
  width: 100%;
  max-width: var(--mobile-max-width);
  min-height: 100dvh;
  margin: 0 auto;
  overflow-x: clip;
  background: var(--bg-paper);
  padding-bottom: calc(
    var(--nav-height) + 24px + env(safe-area-inset-bottom)
  );
}

.ugly-card {
  background: var(--bg-card);
  border: var(--stroke);
  border-radius: var(--radius-card);
  box-shadow: var(--shadow-card);
}

.ugly-button {
  min-height: 52px;
  padding: 12px 20px;
  border: var(--stroke-thick);
  border-radius: var(--radius-button);
  background: var(--brand-yellow);
  box-shadow: var(--shadow-button);
  font-weight: 900;
  transition: transform 120ms ease, box-shadow 120ms ease;
}

.ugly-button:active:not(:disabled) {
  transform: translateY(4px);
  box-shadow: 0 1px 0 var(--ink);
}

.ugly-button:disabled {
  background: var(--bg-muted);
  color: var(--ink-disabled);
  box-shadow: none;
}

.cutout-title {
  display: inline-block;
  font-family: var(--font-display);
  font-size: clamp(28px, 8vw, 42px);
  font-weight: 900;
  letter-spacing: -0.06em;
  line-height: 1.25;
  transform: rotate(-2deg);
  padding: 10px 16px;
  background: var(--bg-paper);
  clip-path: polygon(
    3% 9%, 18% 3%, 36% 7%, 51% 0,
    68% 6%, 87% 2%, 98% 14%, 96% 87%,
    79% 95%, 61% 91%, 42% 100%, 21% 93%, 0 88%
  );
}

.mascot {
  object-fit: contain;
  transform: rotate(var(--mascot-rotation));
}

@keyframes ugly-wiggle {
  0%, 100% { transform: rotate(-5deg); }
  50% { transform: rotate(5deg) scale(1.03, .97); }
}

.mascot-wiggle {
  animation: ugly-wiggle 1.8s ease-in-out infinite;
}

@media (prefers-reduced-motion: reduce) {
  *, *::before, *::after {
    animation: none !important;
    transition: none !important;
  }
}
```

**重要：** 不规则圆角只是基础，真正决定丑萌感的是插画资产。吉祥物、装饰图标、旗帜、金币、奖杯都应该统一使用手绘 SVG 或透明 PNG，而不是用 Emoji 或默认 Lucide 图标代替。

## 02. 页面一：赛道选择页

结构线框示意：双列彩色赛道卡片，不同赛道拥有独立的抽象插画。

### 页面改造要求

- 顶部使用黄色不规则背景，品牌名使用粗黑剪纸字体。
- 每个赛道拥有自己的代表色和怪诞插画，不使用统一的白色 SaaS 卡片。
- 卡片轻微歪斜，选中后增加黑色描边与紫色选中标记。
- 未上线的赛道直接写「还在编」，保留恶搞气质。
- 底部主按钮使用「开始装懂」之类的反差文案。

### React + Tailwind 示例

```tsx
import { useState } from "react";

const tracks = [
  {
    id: "crypto",
    name: "Crypto",
    subtitle: "韭菜速成班",
    color: "var(--color-pink)",
    art: "/art/track-crypto.svg",
    available: true,
  },
  {
    id: "finance",
    name: "Finance",
    subtitle: "华尔街装懂班",
    color: "var(--brand-yellow)",
    art: "/art/track-finance.svg",
    available: true,
  },
  {
    id: "ai",
    name: "AI",
    subtitle: "人工智障进修班",
    color: "var(--color-blue)",
    art: "/art/track-ai.svg",
    available: false,
  },
  {
    id: "business",
    name: "Business",
    subtitle: "商业废话研究所",
    color: "#BCE69A",
    art: "/art/track-business.svg",
    available: false,
  },
];

export function TrackSelect({
  onContinue,
}: {
  onContinue: (id: string) => void;
}) {
  const [selected, setSelected] = useState("crypto");

  return (
    <main className="app-shell">
      <header className="track-hero">
        <h1 className="cutout-title">我要学英语</h1>

        <img
          src="/art/owl-confused.svg"
          alt=""
          className="mascot mx-auto mt-3 h-28"
        />

        <h2 className="mt-2 text-xl font-black">
          今天想在哪个行业装懂？
        </h2>
        <p className="mt-1 text-sm font-semibold">
          学英语？骗你的。
        </p>
      </header>

      <section className="grid grid-cols-2 gap-4 p-5">
        {tracks.map((track) => (
          <button
            key={track.id}
            disabled={!track.available}
            aria-pressed={selected === track.id}
            className="track-card ugly-card"
            style={{ background: track.color }}
            onClick={() => setSelected(track.id)}
          >
            <img
              src={track.art}
              alt=""
              className="mx-auto h-24 w-full object-contain"
            />

            <h3 className="text-xl font-black">
              {track.name}
            </h3>
            <p className="mt-1 text-xs font-bold">
              {track.subtitle}
            </p>

            {!track.available ? (
              <span className="track-tag">还在编</span>
            ) : selected === track.id ? (
              <span className="track-tag">已选中 ✓</span>
            ) : null}
          </button>
        ))}
      </section>

      <div className="px-5 pb-6">
        <button
          className="ugly-button w-full"
          onClick={() => onContinue(selected)}
        >
          选好了，开始装懂！
        </button>
      </div>
    </main>
  );
}
```

```css
.track-hero {
  position: relative;
  text-align: center;
  padding: 28px 16px 36px;
  background: var(--brand-yellow);
  clip-path: polygon(
    0 0, 100% 0, 100% 94%,
    82% 98%, 60% 94%, 36% 100%,
    13% 95%, 0 99%
  );
}

.track-card {
  position: relative;
  min-height: 172px;
  padding: 14px 10px 30px;
  transform: rotate(-1.5deg);
  transition: transform 150ms ease;
}

.track-card:nth-child(even) {
  transform: rotate(1.5deg);
}

.track-card[aria-pressed="true"] {
  outline: 3px dashed var(--brand-purple);
  outline-offset: 4px;
}

.track-card:disabled {
  opacity: .68;
}

.track-card:active:not(:disabled) {
  transform: rotate(0) scale(.97);
}

.track-tag {
  position: absolute;
  bottom: -8px;
  right: 8px;
  background: var(--bg-card);
  border: 2px solid var(--ink);
  border-radius: 5px 9px 4px 7px;
  padding: 2px 8px;
  font-size: 11px;
  font-weight: 900;
  transform: rotate(-4deg);
}
```

## 03. 页面二：蜿蜒编号路径首页

这是整个产品最重要的视觉页面。

附件里的绿色公路、红色小旗、怪诞几何造型全部保留，但按新的要求调整交互结构：课程节点的圆圈里面只放数字，课程标题放在圆圈外面。怪诞角色作为道路旁的装饰，而不是直接替代课程按钮。

路径结构示意：数字按钮负责交互，插画负责视觉趣味，两者分离。

### 节点状态

- 已完成
- 学习中
- 可学习
- 未解锁

道路使用 SVG 绘制，不要用多个 CSS 边框拼接。这样既能保证曲线连续，也方便未来增加更多课程。

```tsx
const lessons = [
  { id: 1, name: "Wallet / 钱包", x: 148, y: 68, state: "done" },
  { id: 2, name: "Gas", x: 65, y: 168, state: "done" },
  { id: 3, name: "NFT", x: 176, y: 268, state: "active" },
  { id: 4, name: "DeFi", x: 65, y: 368, state: "available" },
  { id: 5, name: "DAO", x: 176, y: 468, state: "locked" },
  { id: 6, name: "Airdrop", x: 92, y: 568, state: "locked" },
];

const road = `
  M 25 8
  Q 148 8 148 68
  C 148 128 65 108 65 168
  S 176 208 176 268
  S 65 308 65 368
  S 176 408 176 468
  S 92 528 92 568
  Q 92 608 260 608
`;

export function LearningPath({
  onLesson,
  onPanel,
  onNavigate,
}: {
  onLesson: (id: number) => void;
  onPanel: (id: string) => void;
  onNavigate: (id: string) => void;
}) {
  return (
    <main className="app-shell">
      <header className="path-header">
        <h1 className="cutout-title">我要学英语</h1>

        <div className="flex justify-center gap-3">
          <span className="stat-pill">连学 12 天</span>
          <span className="stat-pill">XP 3,450</span>
        </div>

        <img
          src="/art/owl-happy.svg"
          alt=""
          className="absolute bottom-0 left-1 w-20"
        />
        <img
          src="/art/purple-companion.svg"
          alt=""
          className="absolute bottom-0 right-1 w-20"
        />
      </header>

      <section className="learning-map">
        <svg
          viewBox="0 0 320 640"
          className="absolute inset-0 h-full w-full"
          aria-hidden="true"
        >
          <path
            d={road}
            fill="none"
            stroke="var(--brand-green)"
            strokeWidth="38"
            strokeLinecap="round"
          />
          <path
            d={road}
            fill="none"
            stroke="#F8E8AC"
            strokeWidth="3"
            strokeDasharray="9 12"
            strokeLinecap="round"
          />
        </svg>

        {lessons.map((lesson) => (
          <div
            key={lesson.id}
            className="lesson-point"
            style={{
              left: `${lesson.x / 320 * 100}%`,
              top: `${lesson.y / 640 * 100}%`,
            }}
          >
            <button
              className={`lesson-node ${lesson.state}`}
              disabled={lesson.state === "locked"}
              aria-label={`${lesson.id}: ${lesson.name}`}
              onClick={() => onLesson(lesson.id)}
            >
              {lesson.id}
            </button>
            <span className="lesson-label">
              {lesson.name}
            </span>
          </div>
        ))}

        <aside className="path-sidebar">
          {[
            ["tasks", "每日任务", "task"],
            ["ranking", "排行榜", "trophy"],
            ["chest", "宝箱", "chest"],
          ].map(([id, name, art]) => (
            <button
              key={id}
              onClick={() => onPanel(id)}
              className="ugly-card side-card"
            >
              <img src={`/art/${art}.svg`} alt="" />
              <span>{name}</span>
            </button>
          ))}
        </aside>

        <img
          src="/art/weird-star.svg"
          alt=""
          className="pointer-events-none absolute right-4 top-[52%] w-14 rotate-12"
        />

        <img
          src="/art/abstract-coin.svg"
          alt=""
          className="pointer-events-none absolute left-3 bottom-[18%] w-12 -rotate-12"
        />
      </section>

      <nav className="ugly-nav">
        {[
          ["home", "首页"],
          ["words", "词库"],
          ["review", "复习"],
          ["ranking", "排行"],
          ["profile", "我的"],
        ].map(([id, title]) => (
          <button
            key={id}
            className={id === "home" ? "selected" : ""}
            aria-current={id === "home" ? "page" : undefined}
            onClick={() => onNavigate(id)}
          >
            <img src={`/art/nav-${id}.svg`} alt="" />
            <span>{title}</span>
          </button>
        ))}
      </nav>
    </main>
  );
}
```

```css
.path-header {
  position: relative;
  text-align: center;
  padding: 20px 8px 72px;
  background: var(--brand-yellow);
}

.stat-pill {
  background: var(--bg-card);
  border: var(--stroke);
  border-radius: 24px 18px 22px 16px;
  padding: 6px 12px;
  font-size: 13px;
  font-weight: 900;
}

.learning-map {
  position: relative;
  width: 100%;
  aspect-ratio: 320 / 640;
}

.lesson-point {
  position: absolute;
  z-index: 2;
  display: flex;
  flex-direction: column;
  align-items: center;
  transform: translate(-50%, -50%);
}

.lesson-node {
  display: grid;
  place-items: center;
  width: clamp(48px, 14vw, 64px);
  aspect-ratio: 1;
  background: var(--bg-card);
  border: var(--stroke-thick);
  border-radius: var(--radius-node);
  box-shadow: 2px 4px 0 var(--ink);
  font-size: 26px;
  font-weight: 900;
}

.lesson-node.done {
  background: var(--state-success);
}

.lesson-node.active {
  background: var(--brand-yellow);
  outline: 3px dashed var(--ink);
  outline-offset: 5px;
}

.lesson-node.available {
  background: var(--bg-card);
}

.lesson-node.locked {
  background: var(--state-locked);
  color: var(--ink-disabled);
  box-shadow: 0 2px 0 #99948B;
}

.lesson-label {
  position: absolute;
  top: calc(100% + 8px);
  white-space: nowrap;
  font-size: 13px;
  font-weight: 900;
  background: var(--bg-paper);
  padding: 2px 7px;
  border-radius: 5px 8px 4px 6px;
}

.path-sidebar {
  position: absolute;
  top: 3%;
  right: 3%;
  width: 24%;
  display: grid;
  gap: 12px;
}

.side-card {
  display: flex;
  flex-direction: column;
  align-items: center;
  min-height: 68px;
  padding: 8px 3px;
  font-size: 12px;
  font-weight: 900;
}

.side-card:nth-child(2) {
  transform: rotate(2deg);
}

.side-card img {
  width: 32px;
  height: 32px;
  object-fit: contain;
}

.ugly-nav {
  position: fixed;
  z-index: 20;
  bottom: 0;
  left: 50%;
  transform: translateX(-50%);
  width: min(100%, var(--mobile-max-width));
  min-height: var(--nav-height);
  padding: 10px 6px
    calc(8px + env(safe-area-inset-bottom));
  display: grid;
  grid-template-columns: repeat(5, 1fr);
  background: var(--brand-purple);
  border-top: 3px solid var(--ink);
}

.ugly-nav button {
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  gap: 4px;
  background: transparent;
  border: none;
  color: var(--bg-card);
  font-size: 12px;
  font-weight: 900;
}

.ugly-nav button img {
  width: 26px;
  height: 26px;
}

.ugly-nav button.selected {
  background: var(--brand-yellow);
  color: var(--ink);
  border: 2px solid var(--ink);
  border-radius: 16px 11px 19px 12px;
  transform: rotate(-3deg);
}
```

## 04. 页面三：上课做题页

做题页不要照搬首页的高密度插画。保留丑萌视觉，但减少装饰，让题目成为视觉中心。

示例题面：

- ♥ 5
- Unit 01 · Wallet · 第 4/10 题
- 以下哪一个才是 Gas Fee？
- 提示：不是你家煤气费。
- A 区块链交易所需的手续费
- B 给汽车加油的费用
- C 交易所的会员订阅费
- D 一种新发行的 Meme 币
- 按钮：我就选这个！

### 页面改造要求

题目区保留充足留白，插画主要用在提示、答对、答错三种场景。紫发角色负责吐槽，绿鸟负责催促学习。

| 状态 | 反馈文案示例 |
| --- | --- |
| 正常提示 | 你不会真的不知道吧？ |
| 答对 | 可以啊，今天不像韭菜。 |
| 答错 | 坏了，差点又交学费。 |
| 连续答对 | 你小子是不是偷偷上过班？ |
| 课程完成 | 恭喜你，距离行业专家又近了 0.01%。 |
| 连续打卡中断 | 知识还没学会，人先失踪了。 |

```tsx
import { useState } from "react";

export function QuestionPage({
  question,
  onNext,
  onExit,
}: {
  question: {
    id: string;
    progress: number;
    title: string;
    options: string[];
    correctIndex: number;
    hint: string;
    explanation: string;
  };
  onNext: (correct: boolean) => void;
  onExit: () => void;
}) {
  const [selected, setSelected] = useState(-1);
  const [checked, setChecked] = useState(false);

  const isCorrect = selected === question.correctIndex;

  return (
    <main className="app-shell question-shell">
      <header className="flex items-center gap-3 p-5">
        <button
          className="text-2xl font-black"
          onClick={onExit}
          aria-label="退出课程"
        >
          ×
        </button>

        <div
          className="question-progress flex-1"
          role="progressbar"
          aria-valuemin={0}
          aria-valuemax={100}
          aria-valuenow={question.progress}
        >
          <div
            style={{
              width: `${Math.min(100, Math.max(0, question.progress))}%`
            }}
          />
        </div>

        <img src="/art/heart.svg" alt="生命值" className="w-7" />
        <span className="font-black">5</span>
      </header>

      <section className="px-5">
        <p className="text-sm font-bold text-stone-500">
          Crypto · 专业黑话
        </p>
        <h1 className="mt-3 text-2xl font-black">
          {question.title}
        </h1>

        <div className="my-5 flex items-center gap-3">
          <img
            src="/art/owl-confused.svg"
            className="mascot h-28 w-28"
            alt=""
          />
          <div className="hint-bubble ugly-card">
            {question.hint}
          </div>
        </div>

        <div className="grid gap-3">
          {question.options.map((option, i) => (
            <button
              key={i}
              disabled={checked}
              aria-pressed={selected === i}
              className={[
                "answer-option",
                selected === i ? "selected" : "",
                checked && i === question.correctIndex
                  ? "correct" : "",
                checked && selected === i && !isCorrect
                  ? "incorrect" : "",
              ].join(" ")}
              onClick={() => setSelected(i)}
            >
              <span className="answer-letter">
                {String.fromCharCode(65 + i)}
              </span>
              {option}
            </button>
          ))}
        </div>
      </section>

      <footer
        className={`question-footer ${
          checked ? isCorrect ? "correct" : "incorrect" : ""
        }`}
      >
        {checked && (
          <div className="mb-4 flex items-center gap-3" role="status">
            <img
              src={
                isCorrect
                  ? "/art/owl-celebrate.svg"
                  : "/art/purple-disappointed.svg"
              }
              className="h-20 w-20 object-contain"
              alt=""
            />

            <div>
              <h3 className="font-black">
                {isCorrect
                  ? "可以啊，今天不像韭菜。"
                  : "坏了，差点又交学费。"}
              </h3>
              <p className="mt-1 text-sm">
                {question.explanation}
              </p>
            </div>
          </div>
        )}

        <button
          className="ugly-button w-full"
          disabled={selected === -1}
          onClick={() => {
            if (checked) {
              onNext(isCorrect);
              setSelected(-1);
              setChecked(false);
            } else {
              setChecked(true);
            }
          }}
        >
          {checked ? "继续装懂 →" : "我就选这个！"}
        </button>
      </footer>
    </main>
  );
}
```

```css
.question-shell {
  padding-bottom: 0;
  display: flex;
  flex-direction: column;
}

.question-progress {
  height: 18px;
  background: var(--bg-muted);
  border: 2px solid var(--ink);
  border-radius: 12px 9px 14px 10px;
  overflow: hidden;
}

.question-progress > div {
  height: 100%;
  background: var(--brand-green);
  border-radius: 10px;
  transition: width 250ms ease;
}

.hint-bubble {
  flex: 1;
  padding: 12px;
  background: var(--brand-yellow);
  font-size: 14px;
  font-weight: 800;
  transform: rotate(2deg);
}

.answer-option {
  display: flex;
  align-items: center;
  gap: 12px;
  min-height: 60px;
  padding: 12px;
  text-align: left;
  background: var(--bg-card);
  border: var(--stroke);
  border-radius: var(--radius-card);
  box-shadow: 0 3px 0 var(--ink);
  font-weight: 700;
}

.answer-option:nth-child(even) {
  border-radius: 12px 20px 15px 18px;
}

.answer-option.selected {
  background: #E5D4F8;
  border-color: var(--brand-purple);
  box-shadow: 0 3px 0 var(--brand-purple);
}

.answer-letter {
  display: grid;
  place-items: center;
  flex-shrink: 0;
  width: 30px;
  height: 30px;
  border: 2px solid var(--ink);
  border-radius: 7px 4px 8px 5px;
  background: var(--bg-paper);
  font-weight: 900;
}

.answer-option.correct,
.question-footer.correct {
  background: #BCE69A;
}

.answer-option.incorrect,
.question-footer.incorrect {
  background: #F8B1A8;
}

.question-footer {
  position: sticky;
  bottom: 0;
  margin-top: auto;
  padding: 20px 16px
    calc(20px + env(safe-area-inset-bottom));
  background: var(--bg-paper);
}
```

## 05. 给实现侧的视觉执行要求

将现有「我要学英语」网页 App 从默认 Tailwind 风格改造为 Ugly-Cute Collage UI（丑萌抽象手绘拼贴风格）。

以 uglier-01 为唯一锁定的视觉标准，另一张图片只作为早期参考。不得将插画重新美化成精致、圆润、标准化的商业卡通。

### 必须实现

1. 建立统一的 CSS Design Tokens，所有页面共用配色、描边、字体、圆角和交互状态。
2. 重构赛道选择页、蜿蜒路径首页、课程答题页。
3. 使用高饱和黄、绿、紫、粉与暖奶油背景，搭配粗黑不规则描边。
4. 首页使用连续 SVG 绿色蜿蜒道路，课程节点为只包含数字的不规则圆形按钮，课程名称放在按钮外部。
5. 保留原有业务逻辑、路由、课程数据、答题判定、用户进度和状态管理，不要为了视觉改造删除现有功能。
6. 吉祥物和功能图标使用独立 SVG 或透明 PNG 资产，统一丑萌画风。
7. 使用夸张错位的五官、大小眼、歪斜比例、几何色块和轻微手绘质感。
8. 优先适配 375px–480px 手机屏幕，同时兼容桌面浏览器。
9. 所有按钮必须可交互，支持选中、按压、完成、错误、锁定状态。
10. 保留「我要学英语」品牌名，禁止使用第三方官方 Logo。

### 禁止出现

- 默认 Tailwind SaaS 风格
- 大面积渐变
- 玻璃拟态
- 精致商业 3D 插画
- 过于对称、工整的吉祥物
- 用 Emoji 替代全部原创插画
- 将完整 UI 示意图直接作为网页背景

目标是让产品看起来像一个审美独特、故意画歪、有互联网抽象梗的学习游戏，而不是传统在线教育平台。

**开发说明：** 上述代码是独立 React + Tailwind 示例，尚未接入现有代码仓库；`/art/` 下的 SVG 路径是待制作的插画资产占位符。实际改造时应复用原项目的数据与路由，生命值、XP 和打卡数字也应接入真实状态，而不是保留示例常量。

## 06. 三张新版视觉设计稿

第一条回复只写了标题、没有出图。追问后 ChatGPT 生成了 3 张手机竖屏示意图（941×1672 PNG），已另存：

- `tracks.png` — 赛道选择页（Crypto / Finance / AI / Meme / DeFi / NFT）
- `path.png` — 蜿蜒编号路径首页（圆圈只显示 1–6，课名在圆圈外：Wallet、Gas、NFT、DeFi、DAO、Airdrop）
- `lesson.png` — 上课做题页（HODL 选择题）

三张标题都是「我要学英语」，画风是丑萌抽象拼贴（绿鸟、紫发角色、粗黑描边、奶油纸底）。比起锁定参考 uglier-01，这三张更干净、更可爱一点，没有完全丑到参考图那个程度。
