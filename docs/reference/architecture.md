# 工作原理与开发参考

本页面向开发者、维护者及希望深入了解模块内部机制的进阶用户。普通使用请优先看 [快速上手](/guide/quickstart) 与 [常见问题排查](/guide/faq)。

## 开机注入流水线

证书桥**不保存**系统 CA 基线、**不修改**系统分区文件。每次开机按以下阶段执行：

1. **`post-fs-data.sh`（早期注入）**：
   - 准备挂载模式目录（`compatible` 清空模块 `system/` 叠层；`magic` 按需生成 addon 叠层）。
   - 清理历史残留绑定，读取实时未挂载的 system / Conscrypt APEX 信任库（`hash.N`），并与已启用的 addon 合并生成本次启动的证书集（`certs/generation/current`）。
   - 校验基线数量、复制完整性与 SELinux 上下文；任一步校验失败即中止注入，保持系统原始信任库不变。
   - 拷贝到短路径 tmpfs（默认 `/dev/.fs*`）并 bind 到目标信任库，完成后拆除临时 staging 挂载点。
2. **`service.sh`（开机后收尾）**：
   - 等待 `sys.boot_completed=1`（带超时保护）。
   - Android 14–18 上将 APEX 挂载在 zygote 侧转为 private 后从 init 卸掉，使 `/proc/1/mountinfo` 不再长期暴露该 tmpfs。
   - 若开启 `hide_allow=1`，执行 umount 路径登记（ksud 内核表 / SuSFS / NoHello / FolkPatch `apd mount-cleanup save`），并对 APEX 挂载以 `MNT_DETACH`（flags `2`）重登记。
   - 刷新运行时状态缓存与模块 `module.prop` 简介。

## 设备上目录结构

```text
/data/adb/certbridge/                  # 模块外持久化目录（跨热更新/升级保留）
├── user.conf                          # 用户开关与配置（优先于模块内默认 conf）
├── addon-sources/                     # 已导入的内置 / 预设证书源
└── cb                                 # 推荐 CLI 入口（转发至模块 cert_manager.sh）

/data/adb/modules/CertBridge/
├── module.prop
├── post-fs-data.sh / service.sh / action.sh / uninstall.sh
├── bin/
│   ├── common.sh / cert_manager.sh / apex_inject.sh / cb
│   ├── lib/                           # 按域拆分的脚本库（certs / inject / hide / status / cli）
│   └── i18n/                          # 编译期生成的 shell 多语言目录
├── certs/
│   ├── builtin/                       # 仅 ProxyPin 兜底证书
│   ├── custom/                        # 用户自定义证书
│   ├── generation/                    # 本次开机合并生成的完整证书集
│   └── hot/                           # 免重启热挂载临时会话
├── config/
│   ├── certs.conf
│   ├── zn_blacklist.txt / zn_whitelist.txt
│   └── install-profile.conf
├── zygisk/                            # 可选：Zygisk 挂载痕迹过滤 *.so
├── data/
│   ├── install.log / runtime.log      # 双日志（安装与开机运行分离）
│   └── state/                         # 状态缓存、applied 指纹、hide / FolkPatch 登记记录
└── webroot/                           # 可选：React 构建产物
```

## 本地构建与验证（仓库开发）

仓库使用 Node.js 统一编排 WebUI、Zygisk 原生组件、文档站与模块打包：

```bash
# 安装依赖
npm install

# 前端 WebUI 开发与类型检查
npm run dev:web
npm run typecheck:web
npm run build:web

# 构建完整模块包（WebUI + Zygisk + 打包各架构 zip 与 lite zip）
npm run build:module

# 单包多架构（旧式 fat 包）
PACKAGE_FAT=1 npm run package:module

# Zygisk 挂载过滤主机单测
npm run test:zygisk-filter

# 全量校验（TS + ESLint + Stylelint + Markdownlint + ShellCheck + Prettier）
npm run check

# 文档站本地预览与构建
npm run dev:docs
npm run build:docs
```

更多构建环境要求（NDK / Java / OpenSSL）、分支约定与发版流程，请参阅仓库内的 `docs-dev/` 目录：

- `docs-dev/BUILD.md` — 完整构建与环境依赖
- `docs-dev/BRANCHING.md` — 分支与 CI 构建流说明
- `docs-dev/RELEASE.md` — 发版与 `changelog` 同步约定
