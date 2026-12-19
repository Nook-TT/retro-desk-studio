# XP 怪谈创作台 · 第三版

在 2006 年的桌面上讲一个故事。从 QQ 收到一份值班记录，打开文件夹，去贴吧查一栋只有六层的楼，再看一段停在七楼的监控。

**[在线打开创作台](https://nook-tt.github.io/retro-desk-studio/)**　·　[下载完整工程](https://github.com/Nook-TT/retro-desk-studio/archive/refs/heads/main.zip)　·　[素材来源与使用限制](THIRD_PARTY.md)

本版保留 XP 桌面、QQ 2006 和千千静听等第三方素材，供学习交流。**MIT 只覆盖原创代码。** QQ 素材来源注明请勿商用。

![《第七层》里的 QQ 文件传输、百度贴吧、QQ 空间和监控录像](preview.png)

## 做一集自己的短片

1. 用桌面版 Edge 或 Chrome 打开上面的创作台。离线使用时，解压完整工程，打开 `docs/index.html`，保留旁边的 `src` 文件夹。
2. 点「从头播放」看 73 秒的《第七层》。点左侧「QQ 文件传输」，改右边的正文和文件名，再点「播本镜」。片名在左上角，昵称、签名和起始时间在「角色与时间」。
3. 点「添加镜头」插入新的场景。用 ↑ 和 ↓ 调整顺序，改时长可同步改变动作和按键节奏。空格播放或暂停，左右键移动一秒。
4. 点「保存剧本」下载 JSON。导入的图片、音乐和视频会一起写进文件。下次点「打开剧本」继续制作。关闭页面前请确认文件已保存。

默认 [《第七层》剧本](examples/demo.json) 有 13 个镜头。要试用全部 17 种场景，打开工程中的 [examples/scenes.json](examples/scenes.json)。

| 类型 | 镜头 |
| --- | --- |
| 桌面与文件 | 桌面时钟、我的电脑、文件夹浏览、记事本 |
| QQ 2006 | 文件传输、QQ 聊天 |
| IE 网页 | 百度搜索、百度贴吧、QQ 空间、个人博客、论坛 |
| 媒体 | 图片查看器、视频播放、千千静听 |
| 系统异常 | 系统报错、死机残影、蓝屏 |

QQ 聊天记录每行写一条，例如 `好友 | 你听见门铃了吗？`。记事本、QQ 聊天和百度搜索支持青轴键盘声。要显示拼音候选框，可把「现场输入」写成“我家”，拼音写成 `wo 我|jia 家`。画面中的网页、聊天、文件路径和错误提示均为模拟。替换真实素材时请点「选择本地」。

## 在本机导出视频

下载完整工程并解压。Windows 需要 Node.js 20 或更高版本、可在命令行运行的 FFmpeg 和 Edge。建议使用带宋体、Tahoma 的环境以还原示例字形。

把保存的 JSON 拖到根目录的 `export.cmd`，或直接双击它导出《第七层》。首次使用会按需安装 Playwright Core。命令行也可以在工程根目录运行以下命令。

```sh
npm ci --ignore-scripts
npm run render -- examples/demo.json
```

在 `output/片名/` 查看 1600 × 1200、30 fps 的 MP4、可离线播放的 HTML 和剧本副本。相同片名会自动编号。分享前请确认剧本和播放器内嵌的素材可以公开。

## 开发

镜头模板、时间轴、窗口和网页分别位于 `docs/src/` 下的 `library.js`、`timeline.js`、`windows.js` 和 `pages.js`。图形与采样已内嵌为本地资源，首次播放时由 `mix.js` 生成音轨。在线编辑器和本地导出使用同一套绘制代码。GitHub Pages 从 `main` 分支的 `/docs` 目录发布。

运行 `npm test` 检查镜头切换和素材加载，`npm run check:publish` 核对发布文件。代码许可见 [LICENSE](LICENSE)，使用素材前请阅读 [THIRD_PARTY.md](THIRD_PARTY.md)。
