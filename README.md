# LiMingyao 校园手记

Astro + Fuwari 静态博客，使用 Giscus 连接 GitHub Discussions。原模板许可见 LICENSE-Fuwari。日常修改见 [网站维护目录](docs/maintenance.md)。

## 本地开发

使用 Node.js 22 和 pnpm 9.14.4，在仓库根目录执行 pnpm install --frozen-lockfile 和 pnpm dev。pnpm test 会构建网站并检查静态资源与评论页面。pnpm preview 可预览 dist。

## 开通评论

1. 使用一个公开 GitHub 仓库，建议为评论单独建库。打开 Settings → General → Features → Discussions。只为讨论仓库安装 https://github.com/apps/giscus 。
2. 在 https://giscus.app/zh-CN 输入仓库全名，使用 pathname 映射，开启严格匹配，建议选 Announcements 分类。
3. 将生成脚本的 data-repo、data-repo-id、data-category、data-category-id 分别填入 .env.example 对应的四个 PUBLIC_GISCUS_* 变量。本地复制为 .env.local 后填写，重启开发服务器。四项均为公开值，切勿填写令牌。
4. 缺少配置时评论区显示暂未开放。每篇文章和留言板按路径分开讨论，首次发言后检查 GitHub Discussions。访客登录 GitHub 后可参与，博主在 GitHub 管理。旧记录只在原浏览器和原站点下可见，不会自动上传。

## 发布

在 Vercel 导入 lioe-x/astro_build，使用根目录、Astro、pnpm run build、dist 和 main。将上述四个变量填入生产环境，可选 SITE_URL 指定正式域名。重新部署后测试留言、文章切换、深浅主题和回复。完整学号默认隐藏，设置 STUDENT_ID 会公开显示。
