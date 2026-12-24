---
title: 'macOS FlClash 双通道分流实战：内网 GitLab 与外网 AI 工具同时在线'
description: '将两个 FlClash 配置合并为一个独立的分流配置，记录内网 CIDR、企业 DNS、Fake-IP 与全局规则优先级的排查和验证过程。'
publishDate: '2026-12-24'
tags: ['macOS', 'FlClash', '网络', '开发工具']
draft: false
---

工作时经常需要一边使用外网开发工具，一边从公司 GitLab 拉取代码。之前每次都要在 FlClash 的外网订阅和公司内网配置之间切换，切换之后还可能影响正在运行的开发任务。

这次在 macOS、FlClash 0.9.5 上做了一次实测，把两个配置放进同一个工作配置，最终通过了 GitLab 和外网的连通性验证。文中的地址、域名和配置名称均为示例，不是实际公司网络信息。

## 先认清现状：不是两套 VPN

一开始以为公司网络使用的是 macOS 自带 VPN，打算检查两个虚拟网卡之间的路由。核对之后才发现，公司网络也是通过 FlClash 的独立配置连接的，里面包含一个 Hysteria2 节点和公司内网的路由规则。

所以问题不是让两个 TUN 网卡共存，而是让同一个 Mihomo 内核按目标选择不同的出站：

```text
macOS → FlClash TUN → 规则匹配
                      ├─ 公司网段 → 公司节点
                      ├─ 外网 AI / 开发服务 → 原有外网策略组
                      └─ 其他流量 → 保留原有规则
```

本次没有改动原始订阅，也没有额外启动一套 VPN。实际方案是创建一份独立的本地合并配置。

## 第一步：合并节点、策略组和规则

以当前外网订阅作为基础，保留已有的节点、策略组和路由规则。从公司配置中导入完整的公司节点和原有策略组，不重新填写认证参数，也不修改协议和证书校验设置。

在合并配置中，把公司网段的规则放在普通私有网段直连规则之前。下面是示意片段，不是可以直接替换原配置的完整文件：

```yaml
proxy-groups:
  - name: Corporate
    type: select
    proxies:
      - Office-Example

rules:
  - IP-CIDR,10.42.0.0/24,Corporate
  - IP-CIDR,10.43.0.0/24,Corporate
  # 保留原有其他规则；通用的私网 DIRECT 规则靠后
  - IP-CIDR,10.0.0.0/8,DIRECT
```

公司节点 `Office-Example` 应当来自本人已有且获授权使用的公司配置。真实节点凭据不要出现在博客、截图或公共仓库中。

[Mihomo 官方路由文档](https://wiki.metacubex.one/en/config/rules/) 说明规则按从上到下的顺序匹配；先命中的规则优先。如果通用规则 `10.0.0.0/8,DIRECT` 在前，公司网段就可能根本匹配不到专用策略组。

## 第二步：保留企业 DNS

仅仅能访问内网 IP 还不够。很多 GitLab、Jenkins 或办公系统使用公司 DNS，域名可能解析出私有 IP。外网配置中的 DNS 不一定能正确解析这些域名。

本次将公司配置中已有的域名解析策略一起合并，并且在现有 Fake-IP 黑名单过滤中添加了企业域名后缀。示例：

```yaml
dns:
  nameserver-policy:
    '+.company.example':
      - 'tcp://10.42.0.53#Corporate'
  fake-ip-filter:
    - '+.company.example'
```

这里保留公司原有的 DNS 访问方式和策略组绑定，不能随意换成公共 DNS。若当前是 Fake-IP 模式，过滤指定域名可令其使用真实解析结果，便于后续按实际目标网段匹配。其他 DNS 配置保持不变。详见 [Mihomo DNS 官方文档](https://wiki.metacubex.one/en/config/dns/)。

## 第三步：导入独立配置，排查全局规则覆盖

把合并后的 YAML 保存到仅本机用户可读的位置，然后在 FlClash 的「配置」页面选择「+ → 文件」导入，启用该配置并保持 TUN 开启、规则模式不变。原外网订阅和公司配置仍可随时切回。

当时出现一个很容易漏掉的问题：公司内网 IP 的 TCP 端口测试已经成功，GitLab 的域名也解析出了正确内网地址，但 HTTPS 握手和 Git 命令仍失败。

打开 FlClash 的「请求」页面，找到 GitLab 请求。它仍然命中了 DIRECT。原来之前设置过一条企业域名后缀的**全局附加直连规则**，它被 FlClash 自动插入到配置文件规则前面，抢先命中了请求。

解决方式不是删除所有全局规则，而是在新建的双通道配置上做局部修正：

1. 在配置列表右键新配置，进入「扩展」。
2. 打开「控制全局附加规则」。
3. 仅关闭这个配置继承的、会抢先匹配企业域名的 DIRECT 规则。
4. 保留其他全局附加规则，点「立即应用」。

公司 CIDR 规则随后排在合并配置原有企业域名 DIRECT 规则之前。这样内部地址可以走公司的策略组，而不需要将所有公司公开域名一律改为内网代理。其他原始配置也不受影响。

FlClash 维护者在 [Issue #2251](https://github.com/chen08209/FlClash/issues/2251) 中确认附加规则位于配置自身规则之前；这正是此次排查中的关键。不是改了 YAML 就一定生效，还需要核对运行时的实际匹配结果。

## 第四步：一次验证两条通道

以下命令中的域名和 IP 均为示例。只对获授权访问的公司服务执行验证。

```bash
# 1. 公司服务的 TCP 连通性
nc -z -G 4 -w 4 10.43.0.20 443

# 2. 企业域名是否解析到预期内网地址
dscacheutil -q host -a name gitlab.company.example

# 3. GitLab HTTPS（保留证书校验）
curl -I --max-time 10 https://gitlab.company.example/

# 4. 在已授权的项目目录下验证 Git 远端
GIT_TERMINAL_PROMPT=0 git ls-remote --exit-code origin HEAD

# 5. 公网连通性，不使用任何账号凭据
curl -sS -o /dev/null -w '%{http_code}\n' https://www.google.com/generate_204
curl -sS -o /dev/null -w '%{http_code}\n' https://api.openai.com/v1/models
```

本次实际测试结果：

| 验证项 | 结果 |
| --- | --- |
| 内网服务 TCP 443 | 成功 |
| GitLab HTTPS | 302 |
| Git 远端只读 HEAD 查询 | exit 0 |
| Google 连通性 | 204 |
| OpenAI API 未携带凭据 | 401 |

其中 302 表示 GitLab 返回了重定向，401 表示 OpenAI 服务收到了请求但未进行授权，并不代表已经成功调用模型。Git 的只读 HEAD 查询返回 0，才是此次 Git 远端访问的关键证据。未执行真实 push，也没有关闭 TLS 校验。

所有测试都是在同一份配置下完成的，中间没有切换配置。

## 后续维护

目前采用本地合并快照，优点是原订阅不受影响、容易回退；缺点是订阅更新后，新配置不会自动同步节点。后续有需要，可以评估 FlClash 支持的扩展脚本或 Mihomo 的 proxy-providers，避免重复手动合并；这些方案不属于本次已验证的结果。

FlClash 维护者在 [Issue #2741](https://github.com/chen08209/FlClash/issues/2741) 中说明脚本覆写使用 JavaScript 的 `main(config)`，并非 Clash Verge 的 Merge YAML。不同客户端的配置扩展机制不能直接混用。

这次最值得记住的是：分流是否正确，不看虚拟网卡的数量，而看目标请求命中了什么规则、从哪个策略组出站，以及应用层是否真正完成了操作。企业网络的分流还应遵守所在公司的安全与访问策略。