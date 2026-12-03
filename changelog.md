# CertBridge CI


- **优化 AdGuard**：仅从用户库 `0f4ed297.*` 提升 Personal 到系统自定义；不代装 Intermediate；热挂载仍禁止 Intermediate 进系统
- **Root 识别**：适配 APatch 分支 _**Aster**_（`me.yuki.aster`）与 _**FolkPatch**_（`me.yuki.folk`）；并识别KernelSU分支 _**FinaSU**_（`me.yuki.fina`）、；umount 登记前去掉路径尾 `/`
- **隐藏协助**：只写/清内核 umount 表；清理冗余代码
- **证书预设**：新增 HTTPGlass（`com.nutiverse.httpglass` / `Download/HTTPGlass-Root-CA.crt`）、VNET（`com.vnet.tech` / `CA.pem`）；安装扫描与 WebUI 一键导入可用
