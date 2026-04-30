# 毫秒时钟 (Millisecond Clock)

一个简洁的 Electron 桌面时钟应用，显示精确到毫秒的时间。

## 功能特性

- 🕐 **毫秒精度显示** - 显示时间精确到百分秒（10ms 更新）
- 🎨 **多种主题** - 深色、绿色、浅色、渐变四种预设主题，支持自定义颜色
- 📌 **窗口置顶** - 可设置窗口始终在最上层
- 🔊 **整点报时** - 可选的整点语音报时功能
- ⚡ **紧凑设计** - 无边框窗口，右键菜单操作，占用空间小
- 💾 **状态保存** - 自动保存窗口位置、大小和设置

## 下载安装

前往 [Releases](https://github.com/freenby/millisecond-clock/releases) 页面下载最新版本。

解压后直接运行 `Millisecond Clock.exe`，无需安装。

## 使用方法

| 操作 | 说明 |
|------|------|
| 右键点击 | 打开菜单（置顶、报时、颜色、设置） |
| 拖拽窗口顶部 | 移动窗口位置 |
| 拖拽窗口边缘 | 调整窗口大小 |
| 点击 × 按钮 | 关闭窗口 |

## 界面预览

![时钟界面](screenshot.png)

## 技术栈

- Electron 28
- 原生 HTML/CSS/JavaScript
- Node.js

## 开发构建

```bash
# 安装依赖
npm install

# 运行开发版
npm start

# 打包发布版
npm run build
```

## 许可证

MIT License