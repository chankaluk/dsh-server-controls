// dsh-server-controls — Client half(零构建 module-loader bundle)
//
// 注册到「通用设置」的 settings.general.item 槽位,添加两个操作行:
//   - 刷新前端:window.location.reload()
//   - 关闭后台服务:POST /dsh-server-controls/shutdown(宿主端退出 dsh web 进程)
// 文案跟随界面中英文,样式全部使用 --dsw-* 主题变量。

window.__ModuleLoader__.load({
  id: 'dsh-server-controls',
  factory: (require) => {
    var module = { exports: {} }
    var exports = module.exports
    const React = require('react')
    const e = React.createElement

    // ── 样式(经 style 标签注入,data 属性防重复) ─────────────────────────
    const TAG_ID = 'dsh-server-controls/style'
    const CSS = [
      '.scctrl-group{box-sizing:border-box;flex-direction:column;gap:4px;padding:16px 0;display:flex;}',
      '.scctrl-row{box-sizing:border-box;display:flex;align-items:center;justify-content:space-between;gap:12px;min-width:0;padding:6px 0;}',
      '.scctrl-text{display:flex;flex-direction:column;gap:2px;min-width:0;}',
      '.scctrl-title{color:var(--dsw-alias-label-primary);font-size:14px;line-height:22px;font-weight:400;}',
      '.scctrl-desc{color:var(--dsw-alias-label-secondary);font-size:12px;line-height:18px;}',
      '.scctrl-btn{box-sizing:border-box;flex:none;cursor:pointer;height:32px;padding:0 14px;border-radius:8px;border:1px solid var(--dsw-alias-border-l2);background:transparent;color:var(--dsw-alias-label-primary);font-family:inherit;font-size:13px;line-height:20px;transition:border-color 140ms ease,background 140ms ease;}',
      '.scctrl-btn:hover:not(:disabled){background:var(--dsw-alias-interactive-bg-hover);border-color:var(--dsw-alias-border-l1);}',
      '.scctrl-btn:disabled{opacity:.55;cursor:default;}',
      '.scctrl-btn-danger{color:var(--dsw-alias-state-error-primary);border-color:color-mix(in srgb,var(--dsw-alias-state-error-primary) 45%,transparent);}',
      '.scctrl-btn-danger:hover:not(:disabled){background:color-mix(in srgb,var(--dsw-alias-state-error-primary) 12%,transparent);border-color:var(--dsw-alias-state-error-primary);}',
    ].join('\n')
    if (typeof document !== 'undefined' && document.querySelector('style[data-plugin-css=' + JSON.stringify(TAG_ID) + ']') === null) {
      const tag = document.createElement('style')
      tag.dataset.plugin = 'dsh-server-controls'
      tag.dataset.pluginCss = TAG_ID
      tag.textContent = CSS
      document.head.appendChild(tag)
    }

    // ── 文案(zh/en) ──────────────────────────────────────────────────────
    const TEXTS = {
      zh: {
        refresh: '刷新前端',
        refreshDesc: '重新加载当前页面界面',
        refreshBtn: '刷新',
        shutdown: '关闭后台服务',
        shutdownDesc: '退出 dsh web 后台进程（页面将断开，需重新启动）',
        shutdownBtn: '关闭',
        confirm: '确定要关闭 dsh 后台服务吗？关闭后需重新启动才能访问。',
        shutting: '正在关闭…',
      },
      en: {
        refresh: 'Refresh frontend',
        refreshDesc: 'Reload the current page UI',
        refreshBtn: 'Refresh',
        shutdown: 'Shut down service',
        shutdownDesc: 'Exit the dsh web background process (page will disconnect)',
        shutdownBtn: 'Shut down',
        confirm: 'Shut down the dsh background service? You will need to restart it to reconnect.',
        shutting: 'Shutting down…',
      },
    }

    // ── 设置行组件 ────────────────────────────────────────────────────────
    function ServerControlsRow(props) {
      const locale = props.locale
      const isZh = () => {
        if (locale === undefined) return true
        try {
          const active = locale.getSnapshot().active
          return typeof active === 'string' && active.indexOf('zh') === 0
        } catch (error) {
          return true
        }
      }
      const [zh, setZh] = React.useState(isZh)
      const [busy, setBusy] = React.useState(false)

      React.useEffect(() => {
        if (locale === undefined) return undefined
        return locale.subscribe(() => { setZh(isZh()) })
      }, [locale])

      const t = zh ? TEXTS.zh : TEXTS.en

      const doRefresh = () => {
        if (typeof window !== 'undefined') window.location.reload()
      }

      const doShutdown = () => {
        if (busy) return
        if (typeof window !== 'undefined' && !window.confirm(t.confirm)) return
        setBusy(true)
        fetch('/dsh-server-controls/shutdown', { method: 'POST' })
          .catch(() => {})
        // 成功后宿主端会退出进程,页面随之断开;这里不恢复 busy 状态。
      }

      return e('div', { className: 'scctrl-group' },
        e('div', { className: 'scctrl-row' },
          e('div', { className: 'scctrl-text' },
            e('div', { className: 'scctrl-title' }, t.refresh),
            e('div', { className: 'scctrl-desc' }, t.refreshDesc)),
          e('button', { type: 'button', className: 'scctrl-btn', onClick: doRefresh }, t.refreshBtn)),
        e('div', { className: 'scctrl-row' },
          e('div', { className: 'scctrl-text' },
            e('div', { className: 'scctrl-title' }, t.shutdown),
            e('div', { className: 'scctrl-desc' }, t.shutdownDesc)),
          e('button', {
            type: 'button',
            className: busy ? 'scctrl-btn scctrl-btn-danger' : 'scctrl-btn scctrl-btn-danger',
            disabled: busy,
            onClick: doShutdown,
          }, busy ? t.shutting : t.shutdownBtn))
      )
    }

    // ── 插件主体 ─────────────────────────────────────────────────────────
    const inject = ['slots', 'locale']

    function apply(ctx) {
      const slots = ctx.get('slots')
      const locale = ctx.get('locale')
      if (slots === undefined) return

      slots.inject('settings.general.item', () => slots.register(
        { name: 'settings.general.item', id: 'server-controls', order: 100 },
        (props) => e(ServerControlsRow, Object.assign({}, props, { locale }))
      ))
    }

    exports.apply = apply
    exports.inject = inject
    return module.exports
  },
})
