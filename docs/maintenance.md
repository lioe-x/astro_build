# 网站维护目录

| 修改内容 | 文件位置 |
| --- | --- |
| 站点名称、菜单、头像 | src/config.ts |
| 社交链接和相册顺序 | src/data/campus.ts |
| 首页、像素猫、相册、留言表单 | src/components/campus/ |
| 首页和公共样式 | src/styles/home.css、campus.css |
| 文章与关于页 | src/content/posts/、src/content/spec/about.md |
| 个人头像 | public/images/profile/avatar.jpg |
| 首页照片 | public/images/home/campus-cat.webp |
| 文章封面 | public/images/posts/ |
| 相册图片 | public/images/gallery/ |
| 搜索数据生成 | src/pages/search.json.ts |
| GitHub 讨论 | src/components/campus/VisitorNotes.astro、src/scripts/giscus.ts |

## 添加内容

用 pnpm new-post 文件名 创建手记。文章文件名决定网址，已发布的文章改名需要同步调整站内链接。封面路径以 /images/posts/ 开头。

相册图片按同一英文短名配对。例如 autumn.webp 和 autumn-thumb.webp 对应相册配置中的 autumn。原始照片保存在仓库外，避免将原片和拍摄信息一起发布。

## 发布前

执行 pnpm test。检查脚本会核对构建页面中的本地图片引用。Giscus 配置见根目录 README.md。

node_modules、.astro 和 dist 分别为依赖、缓存、生成站点。它们由工具管理，不手工编辑，不提交。开发环境的个人配置放在 .env.development.local。只提交 .env.example。
