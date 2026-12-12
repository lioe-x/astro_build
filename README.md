# LiMingyao 校园手记

基于 Astro 和 Fuwari 的中文个人博客。原模板许可见 LICENSE-Fuwari。

## 本地开发

使用 Node.js 22 和 pnpm 9.14.4。在仓库根目录依次运行以下命令。

    pnpm install --frozen-lockfile
    pnpm dev

开发模式的留言只存当前浏览器。生产构建通过同源 /api/notes 访问 Supabase。旧留言不会自动上传。
运行 node --test tests/notes.test.mjs 测试接口逻辑，运行 pnpm build 生成 dist 和搜索数据。pnpm preview 仅预览静态文件，无法启动 Vercel 函数。

## 目录

日常修改见 [网站维护目录](docs/maintenance.md)。

- src/content/posts 存放文章，src/content/spec 存放关于页
- src/data/campus.ts 配置社媒和相册，public 存放公开图片
- src/components/campus 和 src/styles 存放页面组件与样式
- src/lib/notes.ts 负责线上留言，src/scripts/campus.ts 负责本地交互
- api/notes.js 是 Vercel 服务端函数，supabase/migrations 存放 SQL

## GitHub 持续部署

1. 在新 Supabase 项目 SQL Editor 执行 supabase/migrations/202612120001_guestbook.sql 一次。表默认不允许浏览器直接访问。
2. 在 Vercel 导入 lioe-x/astro_build，目录选择根目录，框架 Astro，生产分支 main。保留根目录 api 函数，不能仅上传 dist。
3. 在 Vercel 的 Production 环境填写 SUPABASE_URL、SUPABASE_SECRET_KEY 和 GUESTBOOK_SALT。第二项使用服务端 secret key，第三项用独立高强度随机值。不要加 PUBLIC_ 前缀或提交真实密钥。可用 SITE_URL 指定完整正式网址，默认读取 Vercel 生产域名。预览环境应使用独立测试库。
4. 部署后检查 /api/notes?board=guestbook 返回 JSON。发布测试留言，在 Supabase Table Editor 的 campus_notes 表将 approved 改为 true，填写 reply 即可回复。删除记录会级联删除点赞。用另一台设备确认公开内容。未审核留言不展示。
5. 以后推送 main 触发已关联的 Vercel 部署。数据库迁移需单独执行。GitHub Pages 单独托管静态文件无法运行此接口。

## 维护

同一网络地址一分钟限发一次，相同内容一天限发一次，同一条留言每个网络地址只能点赞一次。共享网络可能共用额度。定期清理未审核数据。完整学号默认不显示，设置 STUDENT_ID 会使其出现在构建后的公开 HTML 中。发布前检查个人照片、班级及文章授权。
