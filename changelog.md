# CertBridge CI


- **优化 AdGuard**：仅从用户库 `0f4ed297.*` 提升 Personal 到系统自定义；不代装 Intermediate；热挂载仍禁止 Intermediate 进系统
- **Root 识别**：适配 APatch 分支 Aster（`me.yuki.aster`）；并识别 FinaSU（`me.yuki.fina`）、FolkPatch（`me.yuki.folk`）；umount 登记前去掉路径尾 `/`
