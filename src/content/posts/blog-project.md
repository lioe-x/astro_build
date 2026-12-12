---
title: 从零搭建 Astro 博客：1 小时完成部署指南
published: 2026-12-11
description: 从创建项目、编写第一篇文章，到配置标签、RSS 和站点地图，最后用 Vercel 或 Netlify 上线博客。
image: "/images/posts/astro-guide.webp"
tags: [前端开发, 博客搭建, Astro]
category: 个人作品集
draft: false
---

上周在掘金刷文章，点开一个技术博客，0.8秒就完整加载完了，页面切换丝滑得像在看App。再看看自己的WordPress博客——3秒白屏，等得我自己都想关了。

我想，是不是该换个框架了。

之前也折腾过Hexo、Hugo，甚至试过用Gatsby，但每次都卡在某个环节：要么官方文档看得云里雾里，要么教程太碎片化，从安装到部署总感觉少了点什么。

直到我遇到Astro。第一次听说这个名字时，我还以为是又一个来蹭热度的框架。但当我真的动手搭了一遍后，才发现这东西确实有点东西——性能飞起，开发体验也不错，最重要的是，整个流程居然比我想象的简单太多。

如果你也跟我一样，想搭个个人博客但不知道从哪开始，或者厌倦了WordPress的臃肿和Hexo的单调，这篇文章就是写给你的。我会手把手带你完成从零到部署的全流程，1小时内你就能上线一个包含首页、文章列表、标签分类、RSS订阅的完整博客。

## 为什么选择Astro？

### 性能真的有那么大差别吗？


我一开始也半信半疑。官网说”比传统React框架快40%”、“默认零JavaScript输出”，这听起来像营销话术对吧？但当我真的把WordPress博客迁移到Astro后，数据不会骗人：

- 首屏加载时间：从3.2秒降到0.8秒
- Lighthouse评分：直接拉满100分（之前WordPress只有65分）
- JavaScript体积：从280KB减少到不到20KB

这么大的性能提升是怎么做到的？其实秘密就在Astro的核心理念——内容优先，JavaScript按需加载。它默认输出的是纯HTML+CSS，只有你明确需要交互功能的地方才会加载JavaScript。这和React那种”全家桶一起上”的思路完全相反。

我用同一篇文章分别在Next.js和Astro上测试，Next.js首屏会加载框架运行时（约100KB），而Astro就是一个干净的HTML文件。对于博客这种以阅读为主的场景，这种差异太明显了。

### 开发体验怎么样？


说完性能，再聊聊开发体验。我最喜欢Astro的一点是它的”Islands架构”——听起来很高大上，其实就是”哪里需要交互，哪里才用JavaScript”。

比如你有一个文章详情页：

- 文章主体内容 → 静态HTML（快）
- 评论区 → 用React组件（可交互）
- 导航栏 → 用Vue组件（是的，可以混用！）

这种灵活性让我不用为了一个小功能就把整个网站变成SPA。而且Astro对新手特别友好的一点是，你可以直接用Markdown写文章，不需要折腾数据库和后台管理系统。我现在写博客就是在VSCode里写Markdown，写完推送到GitHub，自动部署。

### 和其他框架比呢？


我知道你肯定想问这个问题，因为我当时也纠结了半天。咱们实际点，拿表格说话：

| 框架 | 适用场景 | 学习曲线 | 性能 | 维护成本 |
| --- | --- | --- | --- | --- |
| Astro | 博客/文档站 | 低（会HTML就行） | ⭐⭐⭐⭐⭐ | 低（几乎零维护） |
| Next.js | 复杂应用 | 中（需要懂React） | ⭐⭐⭐⭐ | 中（需要维护API） |
| Hexo | 纯静态博客 | 低（但扩展性差） | ⭐⭐⭐ | 低 |
| WordPress | 需要CMS | 中（插件生态好） | ⭐⭐ | 高（安全+更新烦） |


我的建议是：

- 如果你要搭博客或技术文档站，首选Astro，性能和开发体验都在线
- 如果要做电商或复杂交互应用，那还是Next.js更合适
- 如果你就是想要个最简单的静态博客，不需要任何定制，Hexo也够用
- 如果你需要非技术团队也能发文章的后台，那还是WordPress吧

对了，2025年的数据显示，Astro的npm下载量已经突破300万次，市场份额增长到18%。这说明越来越多开发者在用脚投票，它不是小众框架了。

## 环境准备

### 安装Node.js（如果还没装的话）


Astro需要Node.js v18或更高版本。先检查一下你的版本：

```bash
node -v
npm -v
```

如果显示版本号了，那就跳过这步。如果还没装，去Node.js官网下载LTS版本就行。

Windows用户的小坑：安装时记得勾选”Add to PATH”，不然后面命令找不到。还有就是有些杀毒软件会拦截npm安装，装完后最好重启一次命令行。

### 创建Astro项目


这步比你想象的简单。打开命令行，输入：

```bash
npm create astro@latest
```

然后会弹出一堆选项，别慌，我告诉你怎么选：

- 项目名称：随便起一个，比如 my-blog
- 选择模板：选 Blog 模板（用方向键+回车）
- 安装依赖：选 Yes
- TypeScript配置：选 Strict 或 Strictest（相信我，类型检查能帮你省很多bug）
- 初始化Git仓库：选 Yes

整个过程大概1-2分钟，它会自动下载模板和依赖包。

**为什么推荐Blog模板？**因为它已经内置了文章列表、标签分类、RSS订阅的基础代码，比从空白模板开始省太多事了。我第一次用空白模板，光搞分页就折腾了两个小时。

### 启动开发服务器


进入项目目录，启动服务：

```bash
cd my-blog
npm run dev
```

看到 Local: http://localhost:4321 就成功了。打开浏览器访问这个地址，你应该能看到一个已经搭好的博客框架了。

新手坑预警：

- 如果端口4321被占用，可以改 astro.config.mjs 文件里的 server.port
- 如果启动报错 EACCES，可能是权限问题，试试 sudo npm run dev（Mac/Linux）
- 如果看到乱码，检查命令行编码是不是UTF-8

到这里，环境就准备好了。你现在已经有一个可以运行的Astro博客了，接下来我们看看这些文件都是干什么的。

## 项目结构详解

### 项目目录长什么样？


用VSCode或任何编辑器打开 my-blog 文件夹，你会看到这样的结构：

```text
my-blog/
├── src/
│   ├── pages/           # 路由页面，文件名就是URL
│   ├── layouts/         # 布局模板（头部、底部等）
│   ├── components/      # 可复用组件（按钮、卡片等）
│   └── content/         # 你的Markdown文章存这里
├── public/              # 静态资源（图片、字体、favicon）
├── astro.config.mjs     # Astro配置文件
└── package.json         # 项目依赖
```

看起来跟普通前端项目差不多对吧？但Astro有几个特别的地方，理解了这些你就知道为什么它这么好用了。

### pages/ 目录：文件即路由


这是Astro最让我喜欢的地方。你不需要配置路由，文件名自动对应URL：

- pages/index.astro → 网站首页 /
- pages/about.astro → 关于页面 /about
- pages/blog/index.astro → 博客列表 /blog
- pages/blog/[...slug].astro → 文章详情页 /blog/xxx

最后那个 [...slug].astro 是动态路由，方括号包裹的部分会变成变量。这个文件会处理所有 /blog/ 下的文章链接。

比Next.js的路由系统简单太多了，我当时从Next迁移过来，看到这个设计直接爱了。

### content/ 目录：文章存放地


打开 src/content/blog/ 文件夹，里面已经有几篇示例文章了。每篇文章都是一个 .md 或 .mdx 文件，开头有个Frontmatter（就是三个短横线包起来的那部分）：

```md
---
title: '我的第一篇文章'
description: '这是一篇测试文章'
pubDate: 'Dec 02 2025'
heroImage: '/blog-placeholder.jpg'
tags: ['Astro', '教程']
---

这里开始写正文...
```

Astro会自动识别这些信息，你在页面里就能用 post.data.title 这样调用。而且它有类型校验，如果你写错字段名，构建时会报错，这点对强迫症很友好。

### layouts/ 和 components/：复用你的代码


layouts/ 放页面布局，比如所有文章都要有的头部、底部、侧边栏等。Blog模板里自带了 BaseLayout.astro 和 BlogPost.astro 两个布局。

components/ 放可复用的小组件，比如按钮、卡片、标签云等。这些组件可以用Astro语法写，也可以直接用React/Vue，超级灵活。

### public/ 目录：直接复制到输出文件夹


这里放的文件会原封不动地复制到最终网站根目录。比如 public/favicon.ico 部署后就是 https://你的域名/favicon.ico。

我一般把博客配图、字体文件、robots.txt 这些东西放这里。

### astro.config.mjs：核心配置文件


这个文件控制着Astro的行为。常用的配置项：

```js
export default defineConfig({
  site: 'https://你的域名.com',  // 部署的域名
  integrations: [mdx()],          // 插件（Markdown扩展、RSS等）
  server: {
    port: 4321                    // 开发服务器端口
  }
})
```

现在你不需要改太多，等后面添加功能时再回来调整。

理解这个目录结构真的很重要。我见过不少人直接开始写代码，结果不知道文件该放哪，最后项目结构乱得一塌糊涂。花5分钟搞清楚这个，后面能省1小时。

## 核心功能实现

### 首页布局：展示最新文章


Blog模板已经帮你搭好了首页框架，但我们要稍微调整一下，让它更实用。打开 src/pages/index.astro，你会看到类似这样的代码：

```astro
---
import { getCollection } from 'astro:content';
import BaseLayout from '../layouts/BaseLayout.astro';

// 获取所有博客文章，按日期排序，取最新5篇
const allPosts = (await getCollection('blog'))
  .sort((a, b) => b.data.pubDate.valueOf() - a.data.pubDate.valueOf())
  .slice(0, 5);

---

<BaseLayout>
  <h1>欢迎来到我的博客</h1>
  <ul>
    {allPosts.map((post) => (
      <li>
        <a href={`/blog/${post.slug}/`}>{post.data.title}</a>
        <time>{post.data.pubDate.toDateString()}</time>
      </li>
    ))}
  </ul>
</BaseLayout>
```


这段代码做了什么？

- 用 getCollection('blog') 获取所有文章
- 按发布日期倒序排列（最新的在前面）
- 用 slice(0, 5) 只取前5篇
- 循环渲染成列表

新手坑：日期排序时要用 .valueOf()，不然会按字符串排序，结果就乱了。

### 文章列表页：带分页功能


创建 src/pages/blog/index.astro（如果模板里没有的话），实现一个完整的文章列表：

```astro
---
import { getCollection } from 'astro:content';
import BaseLayout from '../../layouts/BaseLayout.astro';

const allPosts = (await getCollection('blog'))
  .sort((a, b) => b.data.pubDate.valueOf() - a.data.pubDate.valueOf());

const pageSize = 10;
const currentPage = 1;
const totalPages = Math.ceil(allPosts.length / pageSize);
const posts = allPosts.slice(0, pageSize);

---

<BaseLayout title="文章列表">
  <h1>所有文章</h1>

  <div class="post-list">
    {posts.map((post) => (
      <article>
        <h2><a href={`/blog/${post.slug}/`}>{post.data.title}</a></h2>
        <p>{post.data.description}</p>
        <time>{post.data.pubDate.toLocaleDateString('zh-CN')}</time>
        <div class="tags">
          {post.data.tags?.map(tag => <span>#{tag}</span>)}
        </div>
      </article>
    ))}
  </div>

  {totalPages > 1 && (
    <div class="pagination">
      <span>第 {currentPage} / {totalPages} 页</span>
    </div>
  )}
</BaseLayout>
```


这里我简化了分页逻辑，实际项目中你可以用Astro的 paginate() 函数自动生成分页。但对于文章数量不多的博客（<100篇），单页展示也够用。

体验优化建议：

- 加个阅读时长估算（按字数÷400字/分钟计算）
- 文章摘要截断（取前150字+省略号）
- 添加缩略图（用 heroImage 字段）


### 文章详情页：最核心的页面


这是最关键的部分，用动态路由实现。如果Blog模板里有 src/pages/blog/[...slug].astro，直接编辑它；没有就新建一个：

```astro
---
import { getCollection } from 'astro:content';
import BlogPost from '../../layouts/BlogPost.astro';

// 生成所有文章的静态路径
export async function getStaticPaths() {
  const posts = await getCollection('blog');
  return posts.map(post => ({
    params: { slug: post.slug },
    props: { post },
  }));
}

const { post } = Astro.props;
const { Content } = await post.render();

---

<BlogPost {...post.data}>
  <Content />
</BlogPost>
```


这段代码的魔法：

- getStaticPaths() 在构建时运行，为每篇文章生成静态HTML
- post.render() 把Markdown转成HTML组件
- &#60;Content /> 就是你文章的正文

新手容易卡的地方：

- 代码高亮不生效：需要安装Shiki插件（Blog模板已自带）
- Markdown样式不好看：推荐装 @tailwindcss/typography 插件
- 图片路径错误：图片放 public/ 文件夹，引用时写 /images/xxx.jpg

如果你想加目录导航（TOC），可以用社区插件 remark-toc，在 astro.config.mjs 里配置：

```js
import { defineConfig } from 'astro/config';
import remarkToc from 'remark-toc';

export default defineConfig({
  markdown: {
    remarkPlugins: [remarkToc],
  },
});
```


### 标签分类系统：让内容更有序


创建 src/pages/tags/[tag].astro，实现标签筛选功能：

```astro
---
import { getCollection } from 'astro:content';
import BaseLayout from '../../layouts/BaseLayout.astro';

export async function getStaticPaths() {
  const allPosts = await getCollection('blog');

  // 收集所有唯一标签
  const allTags = [...new Set(allPosts.flatMap(post => post.data.tags || []))];

  // 为每个标签生成一个页面
  return allTags.map(tag => ({
    params: { tag },
    props: {
      posts: allPosts.filter(post =>
        post.data.tags?.includes(tag)
      ).sort((a, b) =>
        b.data.pubDate.valueOf() - a.data.pubDate.valueOf()
      ),
    },
  }));
}

const { tag } = Astro.params;
const { posts } = Astro.props;

---

<BaseLayout title={`标签: ${tag}`}>
  <h1>#{tag} 相关文章 ({posts.length})</h1>

  <ul>
    {posts.map((post) => (
      <li>
        <a href={`/blog/${post.slug}/`}>{post.data.title}</a>
      </li>
    ))}
  </ul>
</BaseLayout>
```


这样每个标签都会生成一个独立页面，比如 /tags/astro、/tags/教程 等。

进阶玩法：做一个标签云页面（src/pages/tags/index.astro），展示所有标签和文章数量，字体大小根据文章数量动态变化，很酷炫。

### RSS订阅：让读者及时收到更新


安装RSS插件：

```bash
npx astro add rss
```

创建 src/pages/rss.xml.js：

```js
import rss from '@astrojs/rss';
import { getCollection } from 'astro:content';

export async function GET(context) {
  const posts = await getCollection('blog');

  return rss({
    title: '我的技术博客',
    description: '分享前端开发经验和学习心得',
    site: context.site,
    items: posts.map((post) => ({
      title: post.data.title,
      pubDate: post.data.pubDate,
      description: post.data.description,
      link: `/blog/${post.slug}/`,
    })),
  });
}
```


部署后，你的RSS订阅地址就是 https://你的域名.com/rss.xml。虽然现在用RSS的人不多了，但技术博客加个这个还是挺专业的。

到这里，核心功能就搭好了。你已经有了一个功能完整的博客系统：首页展示、文章列表、详情页、标签分类、RSS订阅。接下来我们让它对搜索引擎更友好。

## SEO优化

搭好博客不是终点，你还得让别人找得到对吧？这就是SEO（搜索引擎优化）的意义。好消息是，Astro在SEO方面天生有优势——静态HTML、快速加载、语义化标签，这些都是搜索引擎喜欢的。

### 配置Meta标签：告诉搜索引擎你的内容是什么


打开 src/layouts/BaseLayout.astro（或者你的基础布局文件），在 &#60;head> 标签里加上这些：

```astro
---
interface Props {
  title: string;
  description?: string;
  image?: string;
}

const { title, description = '我的技术博客', image = '/og-image.jpg' } = Astro.props;
const canonicalURL = new URL(Astro.url.pathname, Astro.site);

---

<head>
  <meta charset="UTF-8" />
  <meta name="viewport" content="width=device-width" />
  <link rel="icon" type="image/svg+xml" href="/favicon.svg" />

  <title>{title} | 我的博客</title>
  <meta name="description" content={description} />
  <link rel="canonical" href={canonicalURL} />

  <!-- Open Graph (社交媒体分享) -->
  <meta property="og:title" content={title} />
  <meta property="og:description" content={description} />
  <meta property="og:image" content={new URL(image, Astro.site)} />
  <meta property="og:url" content={canonicalURL} />

  <!-- Twitter Card -->
  <meta name="twitter:card" content="summary_large_image" />
  <meta name="twitter:title" content={title} />
  <meta name="twitter:description" content={description} />
  <meta name="twitter:image" content={new URL(image, Astro.site)} />
</head>
```


这样每个页面都有完整的Meta信息，分享到微信、Twitter时也会显示漂亮的卡片。

### 生成Sitemap：让搜索引擎知道你有哪些页面


超级简单，一行命令搞定：

```bash
npx astro add sitemap
```

然后在 astro.config.mjs 里配置你的域名：

```js
export default defineConfig({
  site: 'https://你的域名.com',
  integrations: [sitemap()],
});
```

部署后，sitemap会自动生成在 https://你的域名.com/sitemap-index.xml。去Google Search Console提交这个地址，过几天你的文章就能被搜到了。

### 性能优化：速度也是SEO的重要因素


Astro本身已经够快了，但还有几个小技巧：

#### 1. 图片优化

用Astro的 &#60;Image> 组件代替普通的 &#60;img> 标签：

```astro
---
import { Image } from 'astro:assets';
import myImage from '../assets/photo.jpg';
---

<Image src={myImage} alt="描述文字" />
```

这会自动：

- 转换成现代格式（WebP/AVIF）
- 生成多尺寸响应式图片
- 懒加载

#### 2. CSS/JS压缩

生产构建时Astro会自动压缩，你不需要额外配置。但记得删掉没用的依赖包，能减小体积。

#### 3. 字体优化

如果你用Google Fonts或自定义字体，记得加上 font-display: swap，避免字体加载阻塞渲染。

```css
@font-face {
  font-family: 'MyFont';
  src: url('/fonts/myfont.woff2') format('woff2');
  font-display: swap;
}
```

做完这些优化，你的博客Lighthouse评分基本能稳定在95+。我现在的博客除了”Best Practices”因为第三方脚本扣了点分，其他项都是满分。

## 部署上线

代码写完了，现在是最激动人心的部分——让全世界都能访问你的博客！我会介绍两个免费且好用的托管平台，你选一个就行。

### 方案一：Vercel部署（推荐新手）


Vercel是我最推荐的，因为它对Astro有原生支持，零配置就能跑起来。

#### 步骤1：推送代码到GitHub

如果还没建仓库，在项目根目录运行：

```bash
git add .
git commit -m "Initial commit"
git branch -M main
git remote add origin https://github.com/你的用户名/my-blog.git
git push -u origin main
```

#### 步骤2：在Vercel导入项目

- 去 vercel.com 注册账号（用GitHub登录最方便）
- 点击”New Project”
- 选择你的 my-blog 仓库
- Vercel会自动识别Astro框架，不需要改任何配置
- 点击”Deploy”，等1-2分钟就好了

#### 步骤3：访问你的博客

部署成功后，Vercel会给你一个 xxx.vercel.app 的域名，直接访问就能看到你的博客了！

#### 绑定自定义域名（可选）

如果你有自己的域名，在Vercel项目设置里添加域名，然后去域名服务商添加CNAME记录指向Vercel给的地址就行。

新手坑提醒：

- 确保 astro.config.mjs 里配置了正确的 site 地址
- 环境变量要在Vercel后台配置，不能直接写在代码里
- 第一次部署可能需要5分钟，别着急


### 方案二：Netlify部署（备选方案）


Netlify和Vercel差不多，但在国内访问速度稍好一些。

#### 步骤1：推送代码到GitHub

（和Vercel一样，先把代码推到GitHub）

#### 步骤2：在Netlify导入项目

- 去 netlify.com 注册账号
- 点击”Add new site” → “Import an existing project”
- 连接GitHub，选择你的仓库
- 构建设置：
- Build command: npm run build
- Publish directory: dist
- 点击”Deploy”

#### 步骤3：访问你的博客

同样会给你一个 xxx.netlify.app 的域名，访问测试。

### 两个平台怎么选？


| 平台 | 优势 | 劣势 | 适合人群 |
| --- | --- | --- | --- |
| Vercel | 识别Astro自动配置、边缘网络快、CI/CD体验好 | 国内访问偶尔慢 | 追求极致体验的开发者 |
| Netlify | 国内访问稳定、免费额度大、插件生态丰富 | 配置稍复杂一点 | 面向中文用户的博客 |


我的建议：先用Vercel试试，如果国内访问慢再换Netlify。两个平台都支持自动部署，你往GitHub推送代码后，它们会自动构建和更新网站。

### 自动部署的魔法


现在你只需要：

- 在本地写好文章（Markdown文件）
- git add . → git commit -m "新文章" → git push
- 等2分钟，文章就自动发布到网站了

不需要登录服务器，不需要手动构建，不需要上传文件。这就是现代化部署的魔力，第一次体验的时候我真的惊到了。

## 常见问题与解决方案

这部分是我和社区里其他人真实踩过的坑，提前知道能帮你省不少时间。

### 问题1：Tailwind样式不生效


症状：写了Tailwind类名，但页面上没效果。

原因：tailwind.config.mjs 的 content 路径配置不对，Tailwind没扫描到你的文件。

解决方案：

打开 tailwind.config.mjs，确保 content 数组包含了所有需要扫描的文件：

```js
export default {
  content: [
    './src/**/*.{astro,html,js,jsx,md,mdx,svelte,ts,tsx,vue}',
  ],
  theme: {
    extend: {},
  },
  plugins: [],
}
```

改完后重启开发服务器（Ctrl+C 停止，再 npm run dev）。

### 问题2：构建时报错”Invalid frontmatter”


症状：本地运行正常，但 npm run build 时报错。

原因：Markdown文章的frontmatter格式不对，或者缺少必需字段。

解决方案：

检查 src/content/config.ts（如果有的话），看看定义了哪些必需字段。Blog模板一般要求：

```md
---
title: '文章标题'           # 必需
description: '文章描述'     # 必需
pubDate: 'Dec 02 2025'     # 必需，注意日期格式
tags: ['标签1', '标签2']   # 可选
---
```

用Content Collections的好处就是这个——它会在构建时校验，避免线上出问题。

### 问题3：部署后404，本地正常


症状：本地开发一切正常，部署到Vercel/Netlify后访问文章页面显示404。

原因：astro.config.mjs 里的 base 路径配置错误，或者 site 没配置。

解决方案：

确保配置文件里有：

```js
export default defineConfig({
  site: 'https://你的域名.com',  // 必须配置
  // base: '/blog',  // 只有子目录部署才需要
});
```

如果你的博客不是部署在子目录（比如 xxx.com/blog），就不要设置 base。

### 问题4：图片加载很慢


症状：文章里的图片加载慢，影响体验。

原因：没用Astro的Image组件优化，或者图片本身太大。

解决方案：

- 使用Image组件（推荐）：

```astro
---
import { Image } from 'astro:assets';
---

<Image src="/images/photo.jpg" alt="描述" width={800} height={600} />
```

- 压缩图片：用TinyPNG或Squoosh.app压缩后再上传

- 使用CDN：把图片放到图床（比如Cloudinary、Imgur），用CDN链接引用


### 问题5：代码块没有语法高亮


症状：Markdown里的代码块显示纯文本，没有颜色。

原因：主题没配置，或者Shiki插件有问题。

解决方案：

在 astro.config.mjs 里配置代码高亮主题：

```js
export default defineConfig({
  markdown: {
    shikiConfig: {
      theme: 'github-dark',  // 或者 'dracula', 'nord' 等
    },
  },
});
```

Blog模板一般自带Shiki，如果还是不行，试试重装依赖：rm -rf node_modules && npm install。

### 问题6：开发服务器启动慢


症状：npm run dev 等半天才启动。

原因：文章太多，或者安装了太多插件。

解决方案：

- 删掉 node_modules 和 package-lock.json，重新安装
- 减少不必要的插件
- 升级到最新版Astro（npm install astro@latest）

Astro 5.x版本启动速度有大幅优化，如果你还在用4.x，建议升级。

## 我的踩坑记录

第一次用Astro时，选择模板这步花了很久。一开始选了空模板，结果什么都没有，从零开始搭了三天才明白Blog模板的好处。后来直接用Blog模板，1小时就搞定了。

Tailwind配置也踩过坑。写了一堆类名，结果页面上完全不生效。排查了半天才发现是tailwind.config.mjs里的content路径没配置对。加上./src/**/*.{astro,html}就好了。

部署到Vercel时忘记配置site字段，结果sitemap生成的全是相对路径，Google根本抓不到。改完重新部署就好了。

图片优化这块也花了不少时间。一开始用的都是普通&#60;img>标签，图片动辄2-3MB，Lighthouse性能分数只有80分。后来改用Astro的Image组件，自动转WebP加懒加载，分数直接干到100分。

代码高亮一开始用的是默认主题，白底黑字太刺眼。后来改成github-dark，舒服多了。如果你也要用Shiki，记得在配置文件里指定主题。

现在我的博客用的是Astro + Vercel + GitHub Actions，写完文章推送代码，2分钟自动发布。Lighthouse 100分，首屏加载0.8秒，维护起来特别轻松。

搭博客这件事，技术只是第一步，更重要的是持续写作。
