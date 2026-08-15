# dsh-server-controls

DeepSeek Harness 通用设置增强插件：在「设置 → 通用」页新增两个操作项。

## 功能

| 操作 | 说明 |
|---|---|
| 刷新前端 | 重新加载当前页面界面（`window.location.reload()`） |
| 关闭后台服务 | 优雅退出 dsh web 后台进程（`POST /dsh-server-controls/shutdown`），需重新启动才能访问 |

## 安装

```bash
dsh plugin --profile web add <本插件目录路径>
```

## 结构

- `src/index.js` —— 宿主半：注册 `/dsh-server-controls/shutdown` 路由
- `client/client.js` —— 客户端半：在「通用设置」注册两个操作行
- `cordis.patch.yml` —— bundle 补丁层

## License

MIT
