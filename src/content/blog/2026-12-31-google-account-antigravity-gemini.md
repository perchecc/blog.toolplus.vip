---
title: '谷歌账号解封后，让 Antigravity 和 Gemini 免费版正常使用'
description: '谷歌账号解封后，重置密码并开启两步验证，在个人信息中添加与代理出口城市一致的美国住址，再用同一美国出口代理完成扫码验证，即可正常使用 Antigravity 和 Gemini 网页免费版。'
publishDate: '2026-12-31'
tags: ['Google', 'Antigravity', 'Gemini']
draft: false
---

谷歌账号解封后，可以按下面几步把安全设置、个人资料和登录验证处理好，让 Antigravity 免费版和 Gemini 网页免费版正常使用。截图中的个人信息已做遮盖。

## 1. 重置密码并开启两步验证

账号解封后，先重置密码，再开启两步验证（2FA）。

验证器可以用 Mac 或 iPhone 自带的「密码」App，安卓可以用 Microsoft Authenticator。设置时，两台设备扫描同一个二维码，生成的验证码会一致。

## 2. 添加与代理出口城市一致的美国住址

在 Google 个人信息里添加美国住址和工作地址。城市要和代理出口 IP 所在城市一致。比如出口在纽约，就填纽约的住址。

![Google 个人信息页，已遮盖姓名、邮箱、电话、生日、头像和具体地址](/images/2026-12-31-google-account-antigravity-gemini/01-google-personal-info.png)

## 3. 登录 Antigravity 时完成扫码验证

登录 Antigravity 时，如果出现「验证您的信息后才能继续」，选择「扫描二维码」。

手机要开启美国出口的代理，并且和电脑使用同一个代理、同一个出口 IP，然后正常扫码。iPhone 用小火箭（Shadowrocket），安卓装代理软件更方便。

![Google 验证页，提示验证信息后才能继续，可选择扫描二维码](/images/2026-12-31-google-account-antigravity-gemini/02-google-verification.png)

## 4. 确认免费版可以正常使用

完成后，Antigravity 免费版和 Gemini 网页免费版都能正常使用。

![Antigravity 免费版可以正常对话](/images/2026-12-31-google-account-antigravity-gemini/03-antigravity-chat.png)

![Gemini 网页免费版可以正常使用](/images/2026-12-31-google-account-antigravity-gemini/04-gemini-web.png)
