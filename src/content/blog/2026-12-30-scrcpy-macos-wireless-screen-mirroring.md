---
title: '在 Mac 上用 scrcpy 无线投屏安卓手机'
description: '记录在 Mac 上安装 scrcpy 的过程，包括解除 macOS 拦截、配置启动脚本，以及通过 USB 和局域网无线连接安卓手机。'
publishDate: '2026-12-30'
tags: ['macOS', 'Mac', 'Android', '调试', '开发工具']
draft: false
---

最近想在 Mac 上看安卓手机的画面，试了开源工具 scrcpy。整个过程不复杂，只在安装时被 macOS 拦了一下，这里简单记一笔。

## 下载安装包

我是从 [scrcpyapp.org](https://scrcpyapp.org/download/) 找到的下载入口。这个站不是官网，好在下到的 `scrcpy-macos-aarch64-v3.3.3.tar.gz` 校验值和官方一致。更稳妥的做法是直接去 [scrcpy 官方发布页](https://github.com/Genymobile/scrcpy/releases)，那里的版本也更新。

M 系列芯片的 Mac 选 `aarch64` 包。

## 安装

scrcpy 是命令行工具，没有能拖进「应用程序」的图标。解压后放个固定位置就行：

```bash
mkdir -p ~/.local/share ~/.local/bin
tar -xzf ~/Downloads/scrcpy-macos-aarch64-v3.3.3.tar.gz -C ~/.local/share
```

第一次运行会被 macOS 拦下，因为官方包没有经过苹果公证。确认文件来源可靠后，只给这个目录解除限制：

```bash
xattr -dr com.apple.quarantine ~/.local/share/scrcpy-macos-aarch64-v3.3.3
```

再写一个启动脚本，以后在终端敲 `scrcpy` 就能用。scrcpy 要找同目录下的 `adb` 和 `scrcpy-server`，所以我用脚本指向真实路径，没有直接建软链接：

```bash
cat > ~/.local/bin/scrcpy <<'SH'
#!/bin/sh
exec "$HOME/.local/share/scrcpy-macos-aarch64-v3.3.3/scrcpy" "$@"
SH
chmod +x ~/.local/bin/scrcpy
scrcpy --version
```

如果提示找不到命令，把 `~/.local/bin` 加进 `PATH` 即可。不想手动折腾的话，也可以用 `brew install scrcpy`。

## 有线连接

在手机的开发者选项里打开 USB 调试，用数据线连上 Mac，手机弹出授权提示时点允许，然后运行：

```bash
scrcpy
```

## 局域网无线连接

先让手机和 Mac 连到同一个局域网，插着数据线运行：

```bash
scrcpy --tcpip
```

它会自动找到手机 IP、开启 TCP/IP 调试并连上。画面出来后就能拔线了。

之后只要手机没重启，直接带上 IP 连接（下文的 `192.168.1.100` 是示例地址，请换成你自己的手机 IP）：

```bash
scrcpy --tcpip=192.168.1.100
```

手机重启后，这个模式会失效，需要再插一次线，重新运行 `scrcpy --tcpip`。手机 IP 变了，也要换成新地址。

## 小结

安装时唯一的坑是 macOS 的拦截，解除限制后就能用。日常用无线最方便，前提是手机别重启。用完想关掉无线调试，可以运行 `adb usb`。
