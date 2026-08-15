// dsh-server-controls — Host half(bundle 层挂载)
//
// 提供一个进程控制路由:
//   POST /dsh-server-controls/shutdown   优雅退出 dsh web 进程
// 返回 200 JSON 后短暂延迟再退出,确保响应刷出到浏览器。
// 「刷新前端」是纯客户端动作(location.reload()),不需要宿主端配合。

export const name = 'server-controls'

export const inject = ['webServer']

export function apply(ctx) {
  ctx.effect(() => ctx.webServer.register({
    kind: 'exact',
    path: '/dsh-server-controls/shutdown',
    handler: (req, res) => {
      if (req.method !== 'POST') {
        res.writeHead(405, { 'Content-Type': 'application/json; charset=utf-8', 'Cache-Control': 'no-store' })
        res.end(JSON.stringify({ ok: false, error: 'method-not-allowed' }))
        return
      }
      res.writeHead(200, { 'Content-Type': 'application/json; charset=utf-8', 'Cache-Control': 'no-store' })
      res.end(JSON.stringify({ ok: true, shuttingDown: true }))
      // 给响应一点时间刷出到 socket,再退出进程(优雅关闭)。
      setTimeout(() => {
        process.exit(0)
      }, 200)
    },
  }), 'server-controls: shutdown route')
}
