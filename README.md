# Starshore Motion · 星岸动效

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
