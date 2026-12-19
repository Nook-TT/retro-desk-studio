# Retro Desk Studio · 复古桌面创作台

用一连串桌面操作讲故事。写下聊天内容，安排文件传输、搜索、记事本和播放器的出场顺序，预览后导出 4∶3 桌面短片。

[在线打开创作台](https://nook-tt.github.io/retro-desk-studio/) · [下载完整工程](https://github.com/Nook-TT/retro-desk-studio/archive/refs/heads/main.zip)

![创作台预览，左侧分镜、中间桌面、右侧文字与时长](preview.png)

## 立即试用

1. 下载仓库并解压，在桌面版 Edge 或 Chrome 打开 `docs/index.html`。保留旁边的 `src` 文件夹。编辑和试听不需要安装依赖。
2. 直接改写内置示例《零点邮局》。点「添加镜头」插入片段，选中镜头后可调整时长、移动、复制或删除。
3. 点击「播本镜」单看一段，或用「从头播放」检查整个故事。有些素材在首次播放时需要短暂合成。
4. 点击「保存剧本」下载 JSON。下次用「打开剧本」接着编辑。关闭页面前请确认下载成功。

也可以打开 [完整示例](examples/scenes.json) 体验全部 17 种场景，或用 [短剧本](examples/demo.json) 从头试拍。

| 模块 | 可用镜头 |
| --- | --- |
| 桌面与文件 | 桌面时钟、我的电脑、文件夹浏览、记事本 |
| 即时通信 | 聊天、文件传输 |
| 复古网页 | 网页搜索、社区帖子、个人空间、个人博客、旧版论坛 |
| 媒体 | 图片查看器、音乐播放、视频播放 |
| 故障效果 | 弹窗报错、未响应残影、蓝屏 |

### 操作与素材

- 空格播放或暂停，方向键左右移动一秒，Ctrl+S 保存剧本。
- 聊天记录采用 `好友 | 今天有信吗？` 和 `我 | 有一封。` 的格式，每行一条。
- 拼音可填 `mingtian 明天|jian 见|。`，对应“明天见。”。拼音留空时直接逐字上屏。
- 文件名、网址和搜索结果由每个镜头单独填写。画面内的网页、消息、文件和系统故障均为模拟。
- 可导入 JPG、PNG、WebP 图片，MP3、WAV 等音频，以及浏览器可解码的 MP4、WebM 短视频。推荐 H.264 和 AAC。长视频会显著增加内存占用和剧本体积。
- 编辑器在浏览器本地处理媒体。**导出的 JSON 和离线 HTML 会包含所选素材，JSON 还会保存素材文件名。** 分享这些文件前请确认内容和授权。

## 在本机导出 MP4

准备 Node.js 20 或以上、npm、带 libx264 和 libmp3lame 的 FFmpeg，以及本机浏览器。Windows 默认使用 Edge，其他系统默认尝试 Chrome。已在 Windows 和 Edge 上验证。也可以通过环境变量 `BROWSER_PATH` 指定兼容 Chromium 的浏览器可执行文件。

在解压目录打开终端，先安装锁文件中的依赖，再导出内置示例。

```sh
npm ci --ignore-scripts
npm run render -- examples/demo.json
```

把最后的参数换成自己保存的 JSON 路径即可。路径中有空格时请加双引号。在 Windows 上也可以直接把 JSON 拖到 `export.cmd`，首次使用时如缺少依赖，脚本会运行 npm 安装。

输出位于 `output/片名/`，包含 1600 × 1200、30 fps 的 MP4，能跳转场景的离线 HTML，以及剧本副本。同名输出会自动编号。Windows 上若终端限制 PowerShell 脚本，可使用 `npm.cmd` 运行上述命令。

## 部署到 GitHub Pages

编辑器是静态网页。进入仓库 **Settings → Pages**，选择 **Deploy from a branch**，设置分支为 `main`，目录为 `/docs`，保存。部署完成后把 Pages 显示的地址发给使用者。在线版支持编辑、预览和下载剧本。MP4 渲染需要在本地运行。

## 开发与测试

- `docs/src/library.js` 定义镜头模板、输入字段和示例剧本。
- `docs/src/timeline.js` 按秒定位，`windows.js` 和 `pages.js` 绘制窗口及网页。
- `icons.js`、`camera.js`、`synth.js`、`mix.js` 分别生成图标、模拟监控、器乐和合成音效。
- `tools/` 包含本地渲染器、离线打包器和检查脚本。
- `npm test` 测试全部镜头的前后跳转和素材加载。运行 `npm test -- "output/零点邮局/零点邮局.html"` 可同时检查导出的离线播放器。
- `npm run check:publish` 核对预期文件、许可证署名以及常见敏感内容。该命令只读本地文件，不会上传内容。提交前请自行核对图片、剧本和 Git 历史。

## 许可证

代码和内置示例使用 [MIT License](LICENSE)。允许使用、修改、再发布和商用。分发软件副本或实质性部分时保留版权与许可声明。许可不要求在导出的视频上加水印。

用户自行导入的素材及独立安装的 Playwright、浏览器、系统字体和 FFmpeg 适用各自的授权条件。
