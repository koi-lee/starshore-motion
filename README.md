# Starshore Motion · 星岸动效

Create a 12-second WebM in desktop Chrome. Pick a template, change the words, and export locally. No build step. Live GitHub data requires Python 3.10+ and curl on your computer. The Git recap and paper letter include optional music.

[**Open gallery · 在线试做**](https://www.starshoreai.com/motion/gallery/?utm_source=github&utm_medium=referral&utm_campaign=motion_gallery&utm_content=readme)　·　[Download ZIP · 下载源码](https://github.com/koi-lee/starshore-motion/archive/refs/heads/main.zip)　·　[中文指南](#中文指南)

<table>
<tr>
<td align="center" width="50%"><b>007 · My Git Year / 我的开发年报</b><br>
<a href="https://www.starshoreai.com/motion/year/"><img src="year/preview.gif" width="288" alt="My Git Year · simulated data"></a><br>
<a href="https://www.starshoreai.com/motion/year/">Try demo · 试做</a> · <a href="#git-recap">Setup · 使用指南</a> · <a href="year/year.js">Code · 源码</a></td>
<td width="50%" align="center"><b>006 · GitHub contribution calendar / 年度贡献墙</b><br>
<a href="https://www.starshoreai.com/motion/contributions/"><img src="contributions/preview.gif" width="288" alt="GitHub 贡献墙模拟数据"></a><br>
<a href="https://www.starshoreai.com/motion/contributions/">Try demo · 试播示例</a> · <a href="#local-calendar-setup">Use your data · 本地查询</a> · <a href="contributions/calendar.js">Code · 源码</a></td></tr>
<tr>
<td align="center" width="50%"><b>004 · City postcard / 四季天气卡</b><br><a href="https://www.starshoreai.com/motion/weather/"><img src="weather/preview.gif" width="320" alt="004 · City postcard / 四季天气卡"></a><br><a href="https://www.starshoreai.com/motion/weather/">Try it · 试做</a> · <a href="weather/weather.js">Code · 源码</a></td>
<td align="center" width="50%"><b>005 · Paper letter / 碎纸来信</b><br><a href="https://www.starshoreai.com/motion/letter/"><img src="letter/preview.gif" width="320" alt="005 · Paper letter / 碎纸来信"></a><br><a href="https://www.starshoreai.com/motion/letter/">Try it · 试做</a> · <a href="letter/letter.js">Code · 源码</a></td>
</tr>
<tr>
<td align="center" width="50%"><b>003 · Reading tower / 阅读书塔</b><br><a href="https://www.starshoreai.com/motion/"><img src="preview.gif" width="320" alt="003 · Reading tower / 阅读书塔"></a><br><a href="https://www.starshoreai.com/motion/">Try it · 试做</a> · <a href="reading.js">Code · 源码</a></td>
<td align="center" width="50%"><b>002 · Product teaser / 新品预告</b><br><a href="https://www.starshoreai.com/motion/launch/"><img src="launch/preview.gif" width="320" alt="002 · Product teaser / 新品预告"></a><br><a href="https://www.starshoreai.com/motion/launch/">Try it · 试做</a> · <a href="launch/launch.js">Code · 源码</a></td>
</tr>
</table>

## Git recap

Open [My Git Year](https://www.starshoreai.com/motion/year/) and choose **English**. Try the sample, switch the soundtrack on or off, then export a 12-second WebM or a PNG card. To use your own data, review and save [summarize.py](year/summarize.py). Run it from a trusted Git checkout using Python 3.10+ and Git. Adjust the paths and year.

在可信的本地 Git 仓库目录运行已检查的脚本，按实际位置和年份调整。将生成的 JSON 导入年报编辑器，可切换中英文、配乐、导出视频或保存图片。

```sh
python3 ~/Downloads/summarize.py 2026 > ~/Downloads/year.json
```

Only non-merge commits reachable from HEAD matching your configured author email count. Hours use author local time. File counts include deletions and count renames as delete plus add. Shallow clones can miss history. The editor processes the JSON locally.

仅统计当前 HEAD 历史中作者邮箱匹配 git user.email 的非合并提交。按作者当地时间统计，浅克隆可能缺少历史。按扩展名统计匹配文件的改动次数，含删除，重命名算删增。汇总含日期、时段和文件类型计数，仅在浏览器本地处理。

## Local calendar setup

Open `contributions/index.html` to export a simulated calendar offline. For real counts, run `python3 run_calendar.py` from the project root with Python 3.10+ and curl. Open http://127.0.0.1:19650/contributions/ on the same computer. Stop with Ctrl+C. Keep this helper local. Each process allows 10 upstream requests per rolling minute and two at once. Cached calendars remain available for five minutes. A GitHub 429 pauses new upstream requests for one minute.

打开 `contributions/index.html` 可离线导出模拟样片。如需真实数据，在项目根目录运行 `python3 run_calendar.py`，用同一台电脑访问终端显示的本地地址。需 Python 3.10+ 和 curl，无需 GitHub 登录，按 Ctrl+C 停止。仅按需读取 GitHub 免登录可见的贡献日期和计数，可能含个人选择公开的私有贡献数量，分享前核对。每格一天，每列一周，两排从左往右接续。可选方格、光点或音柱，按本次峰值分档，不能跨人比较。最长连续天数只在日历范围内计算。

## Try it in desktop Chrome

The Git recap supports English and Chinese. Other editors use Chinese. Click any animation above to open it.

- **Letter** — Write two lines and press 从头播放 to hear the soundtrack. Uncheck the music option for a silent export.
- **Product teaser** — Replace the product name, question, benefit and call to action. Check the URL in the final frame.
- **Postcard** — Choose 巴黎 (Paris), then 秋 (autumn) under 景观季节. Press 播放 (play). Watch the lamps come on by the Seine. Choose 飘雪 (snow) to switch to winter. Edit 寄语 to leave a note.
- **Reading** — Change 累计阅读天数 from 42 to 68. Scrub to 10 seconds to check the number. The seven books are decorative.
- **Export** — Click the WebM export button and keep the tab visible. Save your video before refreshing. All five examples render locally at 864 × 1080, 30 fps for 360 frames. The GIFs above are reduced previews.

To work offline, unzip the whole project and open `gallery/index.html`. Keep the folder structure intact. Export requires WebCodecs with VP8 encoding.

## 中文指南

点击上方动图就能开始。也可以下载源码，完整解压后用新版桌面 Chrome 打开 `gallery/index.html`。6 款模板均可免登录试做。真实日历需通过本机服务查询 GitHub，视频在浏览器本地生成。

- **碎纸来信**　写两行给未来的自己，点「从头播放」试听。取消配乐后导出静音版。
- **新品预告**　换上自己的产品名、开场问题、卖点和行动提示，拖到第 10 秒检查网址。
- **四季天气卡**　选巴黎和秋季，播放到第 8 秒看河边的灯光。选「飘雪」会切到冬景。杭州、东京、巴黎各有四季，上海和布拉格使用简化地标。天气手动设置，自选图片不会自动换季。
- **阅读书塔**　把 42 换成自己的阅读天数（1–9999），拖到第 10 秒核对数字。七本书只是装饰，页面不读取阅读平台数据。
- **保存成片**　点击导出 WebM 按钮，保持标签页在前台。刷新会清空修改，请先保存。

## Remix the examples · 改一处试试

| File | What to change · 可以改什么 |
| --- | --- |
| [weather/dusk.js](weather/dusk.js) | Shorten the Paris boat route. 将巴黎的 `route:[215,281,216]` 改为 `route:[230,265,216]`，刷新后小船在相同时间里航行得更短。原图游船保持静止。 |
| [weather/weather.js](weather/weather.js) | Edit seasonal notes. 修改 `notes` 中东京的秋季寄语，切到东京秋景查看。 |
| [reading.js](reading.js) | Explore the counter. 查看 `shown` 如何从零逐步变成输入的天数。 |

Built-in city scenes use AI-generated illustrations. The browser loads each city's WebP sheet on demand. Weather is illustrative. 内置 AI 插画按城市加载，请保留 `weather/inputs/` 目录。天气为示意。

[MIT](LICENSE) · Copyright (c) 2026 koi-lee
