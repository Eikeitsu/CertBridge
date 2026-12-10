# How it works & developer reference

This page is for developers, maintainers, and advanced users who want to understand the module internals. For everyday use, start with the [Quick start](/en/guide/quickstart) and [FAQ](/en/guide/faq).

## Boot-time injection pipeline

CertBridge **does not store** a system CA baseline and **does not modify** files on system partitions. Each boot runs these stages:

1. **`post-fs-data.sh` (early injection)**:
   - Prepares the mount-mode directories (`compatible` clears the module's `system/` overlay; `magic` generates addon overlays as needed).
   - Cleans up leftover bind mounts from earlier runs, reads the live unmounted system and Conscrypt APEX trust stores (`hash.N`), and merges them with the enabled addons into this boot's certificate set (`certs/generation/current`).
   - Verifies the baseline count, copy integrity, and SELinux context. If any check fails, injection stops and the system trust store is left unchanged.
   - Copies the set to a short-path tmpfs (`/dev/.fs*` by default), binds it onto the target trust store, then tears down the temporary staging mount point.
2. **`service.sh` (post-boot finishing)**:
   - Waits for `sys.boot_completed=1` (with a timeout guard).
   - On Android 14–18, turns the APEX mount private on the zygote side and then detaches it from init, so `/proc/1/mountinfo` no longer exposes the tmpfs for long.
   - If `hide_allow=1`, registers umount paths (ksud kernel table / SuSFS / NoHello / FolkPatch `apd mount-cleanup save`), and re-registers APEX mounts with `MNT_DETACH` (flags `2`).
   - Refreshes the runtime status cache and the `module.prop` description.

## Directory layout on the device

```text
/data/adb/certbridge/                  # Persistent directory outside the module (kept across hot updates and upgrades)
├── user.conf                          # User switches and config (overrides the module's default conf)
├── addon-sources/                     # Imported built-in / preset certificate sources
└── cb                                 # Recommended CLI entry (forwards to the module's cert_manager.sh)

/data/adb/modules/CertBridge/
├── module.prop
├── post-fs-data.sh / service.sh / action.sh / uninstall.sh
├── bin/
│   ├── common.sh / cert_manager.sh / apex_inject.sh / cb
│   ├── lib/                           # Script libraries split by domain (certs / inject / hide / status / cli)
│   └── i18n/                          # Shell i18n catalogs generated at build time
├── certs/
│   ├── builtin/                       # ProxyPin fallback certificate only
│   ├── custom/                        # User custom certificates
│   ├── generation/                    # Full certificate set merged for this boot
│   └── hot/                           # Temporary no-reboot hot-mount sessions
├── config/
│   ├── certs.conf
│   ├── zn_blacklist.txt / zn_whitelist.txt
│   └── install-profile.conf
├── zygisk/                            # Optional: Zygisk mount-trace filter *.so
├── data/
│   ├── install.log / runtime.log      # Dual logs (install and runtime are kept separate)
│   └── state/                         # Status cache, applied fingerprints, hide / FolkPatch registration records
└── webroot/                           # Optional: React build output
```

## Local build and verification (repository development)

The repository uses Node.js to orchestrate the WebUI, the Zygisk native components, the documentation site, and module packaging:

```bash
# Install dependencies
npm install

# WebUI development and type checking
npm run dev:web
npm run typecheck:web
npm run build:web

# Build the full module package (WebUI + Zygisk + zips for each architecture and the lite zip)
npm run build:module

# Single multi-architecture package (legacy fat package)
PACKAGE_FAT=1 npm run package:module

# Unit tests for the Zygisk mount-filter host
npm run test:zygisk-filter

# Full checks (TS + ESLint + Stylelint + Markdownlint + ShellCheck + Prettier)
npm run check

# Local preview and build of the documentation site
npm run dev:docs
npm run build:docs
```

For more about build environment requirements (NDK / Java / OpenSSL), branch conventions, and the release process, see the `docs-dev/` directory in the repository:

- `docs-dev/BUILD.md`: full build and environment dependencies
- `docs-dev/BRANCHING.md`: branch and CI build flow
- `docs-dev/RELEASE.md`: release and `changelog` synchronization conventions
