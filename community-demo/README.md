# 依门社区内部预览

独立预览使用演示数据。通讯、开发动态、问答、经验、收藏和回复保存在当前浏览器。切换身份可体验发布范围，正式团队权限需接入账号和数据库后生效。

- `npm ci` 安装依赖。
- `npm run dev:community` 启动本地预览。
- `npm run build:community` 生成 `dist-community-demo/`。将目录内容放到内部子域名的独立站点根目录。
- 主站测试环境的导航栏也可进入 `/community`。独立预览入口可以直接运行，无需配置 Supabase。

在内部子域名配置访问认证，例如 Nginx Basic Auth 或现有内网访问控制。演示身份切换仅供试用。
