import type { APIRoute } from "astro";
import { getSortedPosts } from "../utils/content-utils";
import { getPostUrlBySlug, url } from "../utils/url-utils";
import { photos } from "../data/campus";

export const GET: APIRoute = async () => {
  const posts = (await getSortedPosts()).filter(post => !post.data.draft);
  const entries = posts.map(({ slug, data, body }) => ({
    title: data.title,
    href: getPostUrlBySlug(slug),
    text: [data.description, data.category, ...data.tags, body]
      .join(" ").replace(/<!--[^]*?-->/g, "").replace(/[#*`]+/g, "").replace(/\s+/g, " ").trim(),
  }));
  const pages = [
    ["关于我", "/about/", "LiMingyao 的个人介绍"],
    ["生活相册", "/moments/", photos.map(photo => photo.title).join(" · ")],
    ["个人作品集", "/portfolio/", "项目手记与作品展示"],
    ["留言板", "/guestbook/", "写下你的留言"],
    ["手记归档", "/archive/", "按日期、分类和标签浏览文章"],
  ];
  return Response.json([...entries, ...pages.map(([title, path, text]) => ({ title, href: url(path), text }))]);
};
