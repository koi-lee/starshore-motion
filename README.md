# Starshore Motion · 星岸动效

Make a 12-second city postcard or reading animation in your browser. Change the season or the number of days, then export a silent WebM. No account, API key or build step.

[**Open gallery · 在线试做**](https://www.starshoreai.com/motion/gallery/?utm_source=github&utm_medium=referral&utm_campaign=motion_gallery&utm_content=readme)　·　[Download ZIP · 下载源码](https://github.com/koi-lee/starshore-motion/archive/refs/heads/main.zip)　·　[中文指南](#中文指南)

| 004 · City postcard / 四季天气卡 | 003 · Reading tower / 阅读书塔 |
| :---: | :---: |
| [![Paris at dusk](weather/preview.gif)](https://www.starshoreai.com/motion/weather/) | [![42 days of reading](preview.gif)](https://www.starshoreai.com/motion/) |
| [Make a postcard · 做明信片](https://www.starshoreai.com/motion/weather/) · [Code](weather/weather.js) | [Track your days · 做阅读记录](https://www.starshoreai.com/motion/) · [Code](reading.js) |

## Try it in desktop Chrome

The editor is in Chinese. Click either animation above to open it.

- **Postcard** — Choose 巴黎 (Paris), then 秋 (autumn) under 景观季节. Press 播放 (play). Watch the lamps come on by the Seine. Choose 飘雪 (snow) to switch to winter. Edit 寄语 to leave a note.
- **Reading** — Change 累计阅读天数 from 42 to 68. Scrub to 10 seconds to check the number. The seven books are decorative.
- **Export** — Click 导出无声 WebM and keep the tab visible. Save your video before refreshing. Both examples render locally at 864 × 1080, 30 fps for 360 frames. The GIFs above are reduced previews.

To work offline, unzip the whole project and open `gallery/index.html`. Keep the folder structure intact. Export requires WebCodecs with VP8 encoding.

## 中文指南

点击上方动图就能开始。也可以下载源码，完整解压后用新版桌面 Chrome 打开 `gallery/index.html`。无需登录，输入内容和视频都在浏览器本地处理。

- **四季天气卡**　选巴黎和秋季，播放到第 8 秒看河边的灯光。选「飘雪」会切到冬景。杭州、东京、巴黎各有四季，上海和布拉格使用简化地标。天气手动设置，自选图片不会自动换季。
- **阅读书塔**　把 42 换成自己的阅读天数（1–9999），拖到第 10 秒核对数字。七本书只是装饰，页面不读取阅读平台数据。
- **保存成片**　点击「导出无声 WebM」，保持标签页在前台。刷新会清空修改，请先保存。

## Remix the examples · 改一处试试

| File | What to change · 可以改什么 |
| --- | --- |
| [weather/dusk.js](weather/dusk.js) | Shorten the Paris boat route. 将巴黎的 `route:[215,281,216]` 改为 `route:[230,265,216]`，刷新后小船在相同时间里航行得更短。原图游船保持静止。 |
| [weather/weather.js](weather/weather.js) | Edit seasonal notes. 修改 `notes` 中东京的秋季寄语，切到东京秋景查看。 |
| [reading.js](reading.js) | Explore the counter. 查看 `shown` 如何从零逐步变成输入的天数。 |

Built-in city scenes use AI-generated illustrations. The browser loads each city's WebP sheet on demand. Weather is illustrative. 内置 AI 插画按城市加载，请保留 `weather/inputs/` 目录。天气为示意。

[MIT](LICENSE) · Copyright (c) 2026 koi-lee
