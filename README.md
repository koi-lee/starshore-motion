# Starshore Motion · 星岸动效

[Try the reading editor · 在线制作阅读书塔](https://www.starshoreai.com/motion/?utm_source=github&utm_medium=referral&utm_campaign=reading_003&utm_content=readme) · [Download ZIP · 下载源码](https://github.com/koi-lee/starshore-motion/archive/refs/heads/main.zip)

[作品库 · Gallery](gallery/index.html) · 下载解压后打开 `gallery/index.html`，选择案例。天气卡按城市读取本地 WebP 插画，请保留完整的 `weather/inputs/` 目录。

## 004 · Seasonal city postcards · 四季城市天气卡

![Paris in autumn, from daylight to dusk · 巴黎秋景实录](weather/preview.gif)

Unzip the full project. Open [weather/index.html](weather/index.html) locally in desktop Chrome. Pick Paris (巴黎), choose autumn (秋), then press 播放. Watch the Seine ripple as the lamps come on. Select 导出无声 WebM to export 12 seconds of silent video. Weather is illustrative and entered manually.

解压后用新版桌面 Chrome 打开 `weather/index.html`。选巴黎和秋季，播放到第 8 秒看塞纳河的灯光。再选「飘雪」，确认切换到冬景。输入自己的寄语，点「导出无声 WebM」，保持页面在前台，下载后点「查看成片」。

杭州、东京、巴黎各有四季。上海、布拉格使用简化地标。天气由你填写。自选图片保留原样，不自动换季。内置 AI 插画随源码提供，离线制作无需账号或付费接口。编辑器为中文。

**How it works · 动手改一个效果**

- [weather.js](weather/weather.js) selects a quadrant from each seasonal sheet. 每张图按左上、右上、左下、右下排列春夏秋冬。
- [dusk.js](weather/dusk.js) controls light, ripples and moving boats. 把巴黎的 `route:[215,281,216]` 改为 `route:[230,265,216]`，保存刷新后，小船在同样时间内航行的距离会缩短。原图中的游船保持静止。
- [export.js](weather/export.js) encodes the canvas locally. 导出为 864 × 1080、30 fps 的 VP8 WebM。预览 GIF 为缩小版。

## Reading tower

**复现实验室 003 · 把阅读天数叠成一座书塔**

Make a 12-second reading animation in your browser. Open `index.html` in desktop Chrome, change 42 to your reading count, then select “导出无声 WebM” to save the silent video.

把阅读天数做成一条 12 秒的动画。改一个数字就能看到效果，署名、寄语、时间和主色都可以换。离线运行，无需登录或 API 密钥。

![42 天示例的实际导出预览](preview.gif)

## 试一次

1. 下载并解压完整目录，在新版桌面 Chrome 中打开 index.html。请把三个脚本和 HTML 保留在同一目录。
2. 把默认的 42 改成 68，拖到第 10 秒看最终数字。前半段会从零开始计数。七本书只是装饰。
3. 换成自己的记录，点击「导出无声 WebM」，保持标签页可见。打开下载的 `starshore-motion-reading.webm`，核对署名和数字。刷新会清空修改。

支持 1 到 9999 的整数。页面仅读取手动输入，不连接阅读平台。导出需要浏览器支持 WebCodecs 和 VP8 编码。原片为 864 × 1080、30 fps、360 帧。上方 GIF 为实际导出缩小到 240 像素宽、每秒 8 帧的预览。

## 怎么复现

reading.js 用时间计算书本位置和累计天数。player.js 处理表单、播放和进度。export.js 按每秒 30 帧绘制，逐帧编码并写入 WebM。修改动画后，可试填 0 检查拦截，填 68 检查成片，点「恢复示例」检查是否回到 42。

## License

[MIT](LICENSE) · Copyright (c) 2026 koi-lee
