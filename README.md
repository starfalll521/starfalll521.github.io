# B 面 · 试听室

[打开试听室](https://starfalll521.github.io/)　·　[博客](https://starfalll521.github.io/blog/)　·　[资源库](https://starfalll521.github.io/library/)　·　[作品](https://starfalll521.github.io/works/)　·　[关于我](https://starfalll521.github.io/about/)

[![唱片店里的四人，前景是转动的黑胶唱片](assets/booth.webp)](https://starfalll521.github.io/)

一间可以逛的唱片店，也是一本个人杂志。点一下黑胶放首歌，选一个人物走进她的章节。想把四幕从头看到尾，可以点右下角的「连播四幕」。

## 可以试试

- **纸飞机**　翻开一篇手记，复制文章链接，分享给朋友。
- **耳机**　在资源库搜「白发」，打开「腾空动作分镜」，挑一帧做成海报。
- **滑板**　调网点、换油墨，保存 PNG。也能在八拍鼓机里编一段节奏。
- **紫辫**　翻开建站手记，写一张雨中的明信片。

首页左上角的标志可以返回唱片店。支持键盘操作、手机竖屏和减少动效。

## 运行与编辑

前端由 GitHub Pages 托管。克隆仓库后，在仓库根目录运行 `python -m http.server 8080 --bind 127.0.0.1`，打开 [本机预览](http://127.0.0.1:8080/)。

网站标题、版面和对话框在 `index.html`，文章和人物资料在 `content.js`，分镜动画在 `motion.js`，作品制作工具在 `studio.js`。

仓库已包含可直接预览的成品。修改源码时，先用 Node.js 24 运行一次 `npm ci`。每次改动 HTML、CSS 或 JavaScript 后运行 `npm run build`，同步提交生成的 `bside.bundle.css`、`bside.bundle.js` 和五个入口页。构建会按文件内容更新版本号。不要直接修改合并后的文件。

需要重新压缩素材时，可运行 `npm run media -- <原始PNG目录>`。若个别原图只在本地存放，未提供该目录时会保留仓库里对应的 AVIF。修改纸飞机的人物、动作或开场坐姿之后，再运行 `npm run poster` 生成手机和桌面共用的静态首帧。网页优先加载 AVIF，兼容旧浏览器的 WebP 和提供下载的原图仍分别保留。

## 音乐与数据

随身听自带四段为本站合成的器乐短曲，也能播放访客选择的本地音频。进入[公开站](https://starfalll521.github.io/)后，可以在右上角选择「QQ 音乐」，按歌手、歌曲或详情链接搜索，扫码后用自己的账号请求播放。曲目和音质由平台按账号授权，云端提供无损 FLAC 和高品质 320K。缺少相应版本时会标注，未获授权时不会自动换档。

QQ 音乐使用[非官方开源组件](https://github.com/yakult-green-tea/qq-music-api)。独立服务仅允许本站正式域名跨站调用，本地预览和第三方副本不连接你的账号。只在自己打开的页面上扫码，先核对手机上的授权对象。临时登录信息只在当前标签页内存中保留，最长 45 分钟，刷新或退出后需重扫。本站不索要账号密码，不托管平台歌曲。

访客添加的收藏保存在自己的浏览器中。清空站点数据会移除这些收藏。明信片在当前页面合成，需自行保存和转发。

## 素材

角色与场景使用 AI 辅助创作，动效由分镜、Canvas 和页面交互共同完成。动画使用 [GSAP 与 ScrollTrigger](https://gsap.com/)，保留原库许可声明。字体使用 [Anton](assets/anton-LICENSE.txt) 和 [Barlow Condensed](assets/barlow-condensed-LICENSE.txt)，许可文件随字体一同存放。
