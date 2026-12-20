# 素材来源与使用范围

本仓库的 [MIT 许可证](LICENSE) 只覆盖 Nook-TT 的原创代码。第三方代码、图像、皮肤、声音和商标保留各自的许可及权利归属。示例剧本、音乐和预览图也不在代码许可范围内。以下是项目使用的资源和来源，打包为 JavaScript、合并音轨或导出作品不会改变它们的使用条件。

## 桌面和软件

- Windows XP 开机使用 [XP SP2 启动画面](https://commons.wikimedia.org/wiki/File:Windows_XP_SP2_boot_screen.png) 和 [Windows XP Startup.wav](https://lelegofrog.github.io/winwavxp.html)。原始图像、标志和声音属于 Microsoft。滚动进度条、中文欢迎屏和桌面加载由项目时间轴绘制。第三方素材不在原创代码的 MIT 许可内。

- QQ 2006 的皮肤、头像、图标和消息、文件提示音来自 [mengkunsoft/QQ2006](https://github.com/mengkunsoft/QQ2006)。来源说明素材提取自腾讯 QQ 安装包，仅供学习交流，请勿用于商业用途。
- XP 与 Internet Explorer 图标和错误提示音来自 [ShizukuIchi/winXP](https://github.com/ShizukuIchi/winXP)。该项目的代码许可附在文末。Bliss 壁纸来自 [windows-ui-assets 的 XP 壁纸目录](https://github.com/bartekl1/windows-ui-assets/blob/main/Tables/Windows%20XP%20Wallpapers.md)。相应图像、标志和声音的权利由各自权利人保留。
- 千千静听的 TT Experience 皮肤来自 [GeekLee2012/jTTPlayer](https://github.com/GeekLee2012/jTTPlayer/tree/2e8e26405f2dfb16f146dd0f17ba979112a6d840/src/main/resources/xyz/rive/jttplayer/skin)。未为这套皮肤另行授予商业许可。
- 文件图标包 docs/src/file-art.js 内的 [JPG](https://github.com/softwarehistorysociety/XPIcons/blob/3887f20148463a100b2cc6fb053fc620fefd0858/XP/JPG.png) 和 [TXT](https://github.com/softwarehistorysociety/XPIcons/blob/3887f20148463a100b2cc6fb053fc620fefd0858/XP/TXT.png) 来自 [Software History Society / XPIcons](https://github.com/softwarehistorysociety/XPIcons)，保留原 PNG，按界面大小显示。三本书图标取自 [RARLAB 主题页](https://www.rarlab.com/themes.htm) 所列 Francesco Indrio 的 [WinRAR Classic 主题](https://www.rarlab.com/themes/WinRAR_Classic_48x36.theme.rar)，从 RAR.ico 选取 32 像素帧转存为 PNG。这些图标不包含在本项目 MIT 代码许可中。
- 其余图形位于 `docs/src/icons.js`，音频采样位于 `docs/src/bank.js`。网页、软件和品牌名用于模拟 2000 年代的桌面环境。本项目与相关厂商无隶属关系。

画面中的文字采用滕讯OO、万万静听、百渡、新朗等近似名称。4.1.3 恢复 4.1.1 的系统和应用图标、开机位图、搜索页图形，部分图像中包含原有标志与名称。OO 2008 界面沿用上列 QQ 2006 素材。深蓝水晶皮肤基于 TT Experience 控件配合 CSS 绘制。百渡、新闻、游戏等网页使用本地模板，未打包参考视频的截图、音轨或视频文件。其他新增软件界面、关机提示音与《毕业纪念册》插画由代码绘制或合成，第三方品牌和已有素材仍受原条款约束。

## 门户网页与配图

新闻门户的栏目与版式参考 [2008 年 10 月 11 日新浪新闻中心](https://news.sina.com.cn/head/news20081011am.shtml)，页面使用本地 HTML 与 CSS 绘制。示例报道为剧情演示。内置的 12 格配图由 OpenAI 图像生成工具生成，合并储存在 docs/src/press.js，分栏裁切显示，未使用存档网页或参考视频的新闻照片。更换应用名称和图标不改变已有素材的使用条件。

## 声音与运行库

- 鼠标声采自 Darklanlan 的 [Computer mouse single click.ogg](https://commons.wikimedia.org/wiki/File:Computer_mouse_single_click.ogg)，采用 [CC0 1.0](https://creativecommons.org/publicdomain/zero/1.0/)。工程内嵌 NEC ECM-S5002 原始 OGG 录音。「原声」播放时裁去首尾空白，淡入淡出并降低音量。「按住」和「松开」可分开播放。「清脆」对同一录音做均衡、变调叠加与包络处理。

- Keyboard sounds from Mechvibes (https://mechvibes.com) · Hai Nguyen · [CC BY 4.0](https://creativecommons.org/licenses/by/4.0/)。[Cherry MX Blue ABS 录音与配置](https://github.com/hainguyents13/mechvibes/tree/7074575c7af03f9ea644e8fee3cdbd564b453a0f/soundpacks/keyboard/cherrymx-blue-abs) 按键位切分为按下与回弹，调整时间、音量和声像后混入作品。分享使用这些声音的成片时请保留作者、来源、许可链接和改动说明。
- `docs/src/gsap-min.js` 为 GreenSock 的 GSAP 3.15.1，保留原文件头，适用 [GSAP Standard License](https://gsap.com/standard-license/)。
- Playwright Core、浏览器、FFmpeg 和系统字体由使用者在本机安装，适用各自条款。请自行确认导入文件和输出内容的使用范围。计划商用时，请先取得所需授权或替换受限素材。

## ShizukuIchi/winXP 的许可声明


```text
The MIT License (MIT)

Copyright (c) 2019 Shizuku Yang

Permission is hereby granted, free of charge, to any person obtaining a copy
of this software and associated documentation files (the "Software"), to deal
in the Software without restriction, including without limitation the rights
to use, copy, modify, merge, publish, distribute, sublicense, and/or sell
copies of the Software, and to permit persons to whom the Software is
furnished to do so, subject to the following conditions:

The above copyright notice and this permission notice shall be included in all
copies or substantial portions of the Software.

THE SOFTWARE IS PROVIDED "AS IS", WITHOUT WARRANTY OF ANY KIND, EXPRESS OR
IMPLIED, INCLUDING BUT NOT LIMITED TO THE WARRANTIES OF MERCHANTABILITY,
FITNESS FOR A PARTICULAR PURPOSE AND NONINFRINGEMENT. IN NO EVENT SHALL THE
AUTHORS OR COPYRIGHT HOLDERS BE LIABLE FOR ANY CLAIM, DAMAGES OR OTHER
LIABILITY, WHETHER IN AN ACTION OF CONTRACT, TORT OR OTHERWISE, ARISING FROM,
OUT OF OR IN CONNECTION WITH THE SOFTWARE OR THE USE OR OTHER DEALINGS IN THE
SOFTWARE.
```


## 拼音转换

[pinyin-pro 3.29.5](https://github.com/zh-lx/pinyin-pro) 用于离线生成拼音。分发的 UMD 版本位于 docs/src/pinyin.js，保留以下 MIT 许可。

MIT License

Copyright (c) 2022-present zh-lx

Permission is hereby granted, free of charge, to any person obtaining a copy
of this software and associated documentation files (the "Software"), to deal
in the Software without restriction, including without limitation the rights
to use, copy, modify, merge, publish, distribute, sublicense, and/or sell
copies of the Software, and to permit persons to whom the Software is
furnished to do so, subject to the following conditions:

The above copyright notice and this permission notice shall be included in all
copies or substantial portions of the Software.

THE SOFTWARE IS PROVIDED "AS IS", WITHOUT WARRANTY OF ANY KIND, EXPRESS OR
IMPLIED, INCLUDING BUT NOT LIMITED TO THE WARRANTIES OF MERCHANTABILITY,
FITNESS FOR A PARTICULAR PURPOSE AND NONINFRINGEMENT. IN NO EVENT SHALL THE
AUTHORS OR COPYRIGHT HOLDERS BE LIABLE FOR ANY CLAIM, DAMAGES OR OTHER
LIABILITY, WHETHER IN AN ACTION OF CONTRACT, TORT OR OTHERWISE, ARISING FROM,
OUT OF OR IN CONNECTION WITH THE SOFTWARE OR THE USE OR OTHER DEALINGS IN THE
SOFTWARE.
