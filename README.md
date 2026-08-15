# dsh-server-controls

DeepSeek Harness 通用设置增强插件：在「设置 → 通用」页新增两个操作项。

## 功能

| 操作 | 说明 |
|---|---|
| 刷新前端 | 重新加载当前页面界面（`window.location.reload()`），带「刷新中…」反馈 |
| 关闭后台服务 | 优雅退出 dsh web 后台进程（`POST /dsh-server-controls/shutdown`），带二次确认防误点 |

关闭后台服务采用「点击一次进入待确认态 → 3 秒内再次点击确认」的两段式交互，避免误触。

## 安装

从 GitHub 安装（推荐）：

```bash
dsh plugin --profile web add github:chankaluk/dsh-server-controls
```

或本地安装：

```bash
dsh plugin --profile web add /path/to/dsh-server-controls
```

安装后重启 dsh web 服务即可在「设置 → 通用」看到两个操作行。

## 结构

```
dsh-server-controls/
├── package.json          # 包元信息 + dsh.bundle/dsh.client/dshhub 声明
├── cordis.patch.yml      # bundle 补丁层
├── src/
│   └── index.js          # 宿主半：POST /dsh-server-controls/shutdown 路由
├── client/
│   └── client.js         # 客户端半：settings.general.item 两个操作行
├── README.md
└── LICENSE               # MIT
```

## dshhub 元信息

插件在 `package.json` 中声明了 `dshhub` 字段（schemaVersion 1），包含：

- **surfaces**：`host` + `web`（同时挂载宿主半和客户端半）
- **capabilities**：提供 `route:/dsh-server-controls/shutdown`
- **compatibility**：dsh `>=0.1.0-rc.5`，node `>=20`

## License

MIT © 2026 Luke Chen (chankaluk)
