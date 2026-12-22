# 阶段 3：每日阅读和文章

2026 年 12 月 20 日。只改了网页原型和文档，没有动 `android/`。

## 做了什么

- **“今天”有了第二部分：每日阅读。** 复习仍然在最前面，也最醒目。后面是外刊、学术资料、科研新闻三栏，每栏两篇，另有一页列出全部 17 篇。
- **文章都是真的，内容停在 2026 年 12 月 19 日，** 页面上写明了。标题、日期、作者和链接都取自原网页，摘要是我们自己写的，也写明了不是原文。
- **和课程有关的排在前面。** 标题、摘要或文章内容里真的出现了课程里的词，才会写“因为你在学经济学”，并列出是哪些词。没有对上的，不写理由，排在后面。
- **可以喜欢、收藏，** 收藏的文章有自己的列表。喜欢或收藏一篇以后，同一门课的其他文章第二天会再靠前一点。
- **可以去原站阅读，** 会打开新标签页，并写明去哪个网站。
- **可以加入资料库。** 只存标题、摘要和链接，不复制文章。同一篇不会加两次。
- **想细读的段落自己粘贴进来。** 粘贴的段落和课本一样，能标“没看懂”、加术语、写笔记、生成卡片。也能改、能删。没有译文就写“还没有译文”，你可以自己写，标的是“你写的译文”，永远不会标成 AI 翻译。
- **粘贴框里还没添加的文字会留着，** 返回、换页、刷新都不会丢。浏览器存不下时会直接说，文字留在框里。
- **删除一段之前会说清楚后果：** 卡片、笔记、高亮和术语都留下，你给这一段写的译文会一起删除。
- **没有要点的卡片也能练了。** 写完以后和原文对照，自己选“讲清了”或“还没讲清”。后面的规则和别的卡片一样，记录里会标“自评”。看过原文还没选就离开，回来还是这一页，不会变成一张新的空白页，所以照着原文写的答案过不了自测。如果原来的段落已经删除，页面会说没有原文可以对照。
- **7 篇有图片，全部是开放许可的，** 图下写了作者和许可。其余 10 篇用标题排成封面。

## 改了哪些文件

| 文件 | 改动 |
|---|---|
| `prototype/js/articles.js`（新） | 17 篇文章的资料，开头写了怎么加一篇 |
| `prototype/js/recommend.js`（新） | 排序和理由 |
| `prototype/js/article-source.js`（新） | 把文章放进资料库，拆分、修改和删除粘贴的段落 |
| `prototype/js/reading-list.js`、`prototype/css/reading-list.css`（新） | 每日阅读、文章页、全部文章，以及阅读器里和文章有关的部分 |
| `prototype/img/articles/`（新） | 7 张图片，缩小过 |
| `prototype/js/screens.js` | “今天”接上每日阅读；阅读器能显示中文原文、文章段落和没有译文的段落 |
| `prototype/js/review.js`、`domain.js` | 没有要点的卡片由学生自己判断 |
| `prototype/js/data.js`、`store.js` | 每门课的主题词；喜欢和收藏的记录。以前存的内容都在 |
| `prototype/js/i18n.js`、`docs/MICROCOPY.md` | 这一部分的文案 |
| `prototype/css/review.css` | 横放平板上，复习在左，每日阅读在右 |
| `prototype/directions/shared/articles.js` | 三个方向样例也换成了这批文章里的六篇 |
| `prototype/js/app.js` | `persistSoon` 可以带一个“保存失败”的回调，粘贴框用得上 |
| `prototype/index.html` | 加载 1 个样式表和 4 个脚本（`articles.js`、`recommend.js`、`article-source.js`、`reading-list.js`） |
| `prototype/js/checks.js` | 新的检查，放在最后 |
| `prototype/tools/walk.js`、`journeys-3.js` | `walk.js` 加了每日阅读的页面，并接上 `journeys-3.js`；`journeys-3.js`（新）是这一阶段的操作流程 |
| `prototype/tools/check-articles.js`（新） | 手动核对链接，不在检查里 |
| `prototype/tools/scan.js` | **改了一条规则：** 学生自己写的译文不再要求带 AI 标签，但必须标明是“你写的译文”。其他译文仍然要有 AI 标签 |

## 怎么走一遍

像阶段 1 那样打开原型。

**看一篇文章**

1. 在“今天”往下滚，到“每日阅读”。
2. 点一篇。手机和竖放的平板上会打开一页，横放的平板上开在旁边。
3. 看摘要和“因为你在学……”。点“喜欢”和“收藏”。
4. 返回。“今天”还在刚才的位置。
5. 点“收藏 1 篇”，收藏的文章在这里。

**放进资料库，细读一段**

1. 打开一篇，点“加入资料库”，选一门课程，再点“加入”。
2. 点“在阅读器中打开”。这时只有摘要和原文链接。
3. 点“去原站阅读”，复制一两段，粘贴到“粘贴原文段落”。可以先返回再进来，文字还在。然后点“添加段落”。
4. 点一下粘贴的段落，再点“写译文”，写一句，保存。
5. 在这段里选中一句，点“没看懂”，生成卡片。

**自己判断讲清了没有**

1. 打开刚才的卡片，用自己的话写几句，提交。
2. 原文出现在你的答案旁边。先返回，再打开这张卡片，还是这一页。
3. 选“还没讲清”或“讲清了”。
4. 选“讲清了”，卡片变成“能讲清”，两天后自测。

**核对文章链接**

`node prototype/tools/check-articles.js` 会逐篇打开原网页，看链接、标题和日期还对不对，也看网站的 robots.txt 是否允许，包括有没有点名拒绝 AI 抓取。要联网，只在改动文章时手动跑。12 月 20 日跑过一次，17 篇都对。

**跑检查**

命令和阶段 1 一样，12 月 21 日合并后的结果是 `135 passed, 0 failed`，用时约七分半。

## 17 篇文章

| 栏目 | 标题 | 来源 | 日期 | 文字许可 | 图片 |
|---|---|---|---|---|---|
| 外刊 | [Millions of Renters Could Benefit From $360M in Settlements Over Alleged Price-Fixing Scheme](https://www.propublica.org/article/realpage-yieldstar-rent-landlord-price-fixing-settlement) | ProPublica | 2026-12-17 | CC BY-NC-ND 3.0 | 无，用排版封面 |
| 外刊 | [India’s vehicle scrappage policy stuck in the slow lane](https://360info.org/indias-vehicle-scrappage-policy-stuck-in-the-slow-lane/) | 360info | 2026-12-14 | CC BY 4.0 | CC BY-SA 4.0，Kottakkalnet/Creative Commons Attribution-Share Alike 4.0 International license |
| 外刊 | [In science of writing, why the pen still outperforms the keyboard and AI](https://360info.org/in-science-of-writing-why-the-pen-still-outperforms-the-keyboard-and-ai/) | 360info | 2026-12-08 | CC BY 4.0 | CC0 1.0，Wikimedia Commons, CC0 1.0. |
| 外刊 | [全球贸易总额2026年预计再创历史新高 但增长集中在特定经济体和行业](https://news.un.org/zh/story/2026/12/1143306) | 联合国新闻 | 2026-12-04 | 未注明开放许可，只用标题、自写摘要和链接 | 无，用排版封面 |
| 外刊 | [粮农组织食品价格指数11月下跌 玉米和糖价大幅下降](https://news.un.org/zh/story/2026/12/1143307) | 联合国新闻 | 2026-12-04 | 未注明开放许可，只用标题、自写摘要和链接 | 无，用排版封面 |
| 外刊 | [No matter how you ask, more Americans are negative than positive about AI](https://ourworldindata.org/no-matter-how-you-ask-more-americans-are-negative-than-positive-about-ai) | Our World in Data | 2026-11-16 | CC BY 4.0 | CC BY 4.0，Max Roser, Our World in Data |
| 学术资料 | [Price elasticity of demand for cigarettes in Nepal: Evidence from a lower middle-income country in South Asia using Deaton’s demand model](https://journals.plos.org/plosone/article?id=10.1371/journal.pone.0345594) | PLOS One | 2026-03-30 | CC BY 4.0 | 无，用排版封面 |
| 学术资料 | [Pricing strategies of the tobacco companies in response to cigarette excise tax increases in Montenegro](https://journals.plos.org/plosone/article?id=10.1371/journal.pone.0335670) | PLOS One | 2026-06-02 | CC BY 4.0 | CC BY 4.0，© 2026 Čizmović et al. |
| 学术资料 | [Inferences of p-values, statistically significant results, and confidence intervals – A systematic review of empirical studies](https://journals.plos.org/plosone/article?id=10.1371/journal.pone.0362071) | PLOS One | 2026-11-11 | CC BY 4.0 | 无，用排版封面 |
| 学术资料 | [Demand Estimation for Rationally Inattentive Consumers](https://arxiv.org/abs/2610.29600) | arXiv | 2026-10-21 | arXiv.org perpetual, non-exclusive license 1.0 | 无，用排版封面 |
| 学术资料 | [Academic integrity across educational levels: Exploring students’ engagement with grey-zone and non-compliant practices in four European countries](https://journals.plos.org/plosone/article?id=10.1371/journal.pone.0342227) | PLOS One | 2026-03-04 | CC BY 4.0 | CC BY 4.0，© 2026 Johansen et al. |
| 学术资料 | [Academic writing challenges and supports for early-stage Chinese postgraduates: A mixed-methods study on teaching-research integration, supervisor engagement, and self-efficacy](https://journals.plos.org/plosone/article?id=10.1371/journal.pone.0317470) | PLOS One | 2025-02-14 | CC BY 4.0 | CC BY 4.0，© 2025 Zhang et al. |
| 科研新闻 | [Disclosure is not enough – What an AI-use statement cannot tell readers](https://blogs.lse.ac.uk/impactofsocialsciences/2026/12/16/disclosure-is-not-enough-what-an-ai-use-statement-cannot-tell-readers/) | LSE Impact | 2026-12-16 | CC BY 4.0 | CC BY 4.0，Knowledge Sweatshop, Leo Lau & Digit, Better Images of AI, (CC BY 4.0) |
| 科研新闻 | [Data visualisation is not neutral – How charts and maps shape research policy](https://blogs.lse.ac.uk/impactofsocialsciences/2026/12/08/data-visualisation-is-not-neutral-how-charts-and-maps-shape-research-policy/) | LSE Impact | 2026-12-08 | CC BY 4.0 | 无，用排版封面 |
| 科研新闻 | [Extreme cold traps low-income households in a ‘vicious cycle’ of heating emissions](https://www.cam.ac.uk/research/news/extreme-cold-traps-low-income-households-in-a-vicious-cycle-of-heating-emissions) | 剑桥大学 | 2026-12-07 | CC BY-NC-SA 4.0 | 无，用排版封面 |
| 科研新闻 | [研究｜明旒：外卖“到店自提”，谁赚了，谁吃亏？](https://sme.cuhk.edu.cn/article/3704) | 香港中文大学（深圳）经管学院 | 2026-11-09 | 未注明开放许可，只用标题、自写摘要和链接 | 无，用排版封面 |
| 科研新闻 | [人工智能导致平庸论文涌现](https://www.cssn.cn/skgz/bwyc/202601/t20260128_5971017.shtml) | 中国社会科学网 | 2026-01-28 | 未注明开放许可，只用标题、自写摘要和链接 | 无，用排版封面 |

## 还有什么没做

- **不会自动更新。** 应用不联网取文章，换一批要手动改 `articles.js`。
- **理由只看词，不懂意思。** 一个词在文章里是别的意思，也会算对上。
- **粘贴的段落不会自动翻译。** “提问”仍是固定的示例回答，不会读你粘贴的内容。
- **在摘要上做的高亮只跟着那种语言。** 切换界面语言后，摘要换成另一种语言，高亮不显示，但还在笔记里。
- **粘贴的文字没有页码，** 出处写的是“第几段”。
- **清除浏览器数据，粘贴的段落也会没有。**
- **Android** 还没有每日阅读。

## 请你确认

- “今天”写的是 12 月 17 日，文章却截至 12 月 19 日。前一个是示例课程固定的第一天，后一个是真实的收集日期，所以没有改。
- 按现在的排序，“今天”上的六篇都没有图片，外刊两篇都是联合国新闻的中文稿。有图片的 7 篇在“全部”里。如果想让“今天”有图片，可以换文章，或者在排序里给有图片的稍微加一点。
- 外刊里放了两篇联合国新闻的中文稿。它们没有开放许可，所以只用了标题、自己写的摘要和链接。
- 中国社会科学网也是这样处理的。
- “讲清了”和“还没讲清”两个按钮一样重，不暗示该选哪个。
