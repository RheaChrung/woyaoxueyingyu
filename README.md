# 我要学英语

表面学英语，其实学各赛道专业黑话。Web MVP：Crypto 首发，多邻国气质路径 / XP / 连胜 / 讨债吉祥物。无登录。

## Dev

```bash
npm install
npm test
npm run dev
```

Open http://localhost:3000 → 赛道选择 → Crypto → 路径 1–90 → 前 20 关可玩。

生产构建：

```bash
npm run build
npm start
```

## 页面

| 路由 | 内容 |
|---|---|
| `/` | 跳转到 `/tracks` |
| `/tracks` | 赛道选择（Crypto 开放；金融 / 玄学「即将开放」） |
| `/learn/[trackId]` | 蜿蜒编号路径 1–90 + 顶栏（连胜 / XP / 心 / 讨债吉祥物）+ 讨债全屏 |
| `/lesson/[trackId]/[nodeId]` | 上课（五种题型）→ 课末小结 / 心已耗尽 |

## 存档（localStorage）

- Key：`wyxyy.progress.v1:<trackId>`，例如 `wyxyy.progress.v1:crypto`
- 字段：`completedNodeIds`、`xp`、`hearts`（最多 5）、`streakCount`、`lastActiveDate`、`wrongTermIds`、`heartsDate`
- **存档损坏**（非法 JSON、字段类型/范围不对）：回退到空进度，路径页顶部出现「本地存档好像坏了」提示条，可点「重置进度」覆盖坏存档，或点「知道了」先不管。此时讨债全屏会先让位给提示条。
- 路径页右下角常驻一个小「重置进度」按钮（带确认）。

## 心

- 答错扣 1 心；心扣到 0 → 当课结束，显示「心已耗尽」，可回路径。
- 下一天（本地日期）打开路径或上课页时自动回满 5 颗心。
- 「心已耗尽」页有「本地回血，重开本课」按钮，可立即回满并重开本课（MVP 无广告）。
- 心为 0 时从路径点进任何一课，直接显示「心已耗尽」。

## 讨债全屏

- 欠学时打开路径页先撞讨债全屏，阶段随断签天数变化（白天/夜间催、断 1/2/3/5/7 天、失联许久）。
- 点「好，我学还不行吗」→ 切到「回归补卡」捧花全屏 → 再点一次 → 进入路径。

## 刷新

- 上课中刷新浏览器 → 不恢复当课，回到路径页（`/learn/[trackId]`）。直接输入上课页网址同理。
- 进度只在答题/结课时写入 localStorage，刷新不会丢已保存的 XP / 心 / 关卡。

## Success checks

1. 选 Crypto，走编号路径（圆圈只有数字/图标）
2. 打完一课得 XP，连胜 +1
3. 改 localStorage `lastActiveDate` 为多天前，刷新见讨债全屏；点继续先见捧花「回归补卡」，再点进路径
4. 心扣到 0 结束当课回路径；第二天打开自动回满
5. 金融/玄学显示即将开放
6. 把 `wyxyy.progress.v1:crypto` 改成 `{bad`，打开路径页见「本地存档好像坏了」提示条
7. 上课中刷新 → 回到路径页
