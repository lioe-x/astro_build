import assert from "node:assert/strict";
import {readFileSync} from "node:fs";
const read = path => readFileSync("dist"+path,"utf8");
const routes = ["/guestbook/", ...JSON.parse(read("/search.json")).map(item => item.href).filter(path => path.startsWith("/posts/"))];
assert.ok(routes.length>1);
const configured = read("/guestbook/index.html").includes('class="giscus"');
if(process.env.EXPECT_GISCUS) assert.equal(configured,process.env.EXPECT_GISCUS==="1");
for(const path of routes) {
  const html = read(path+"index.html");
  assert.ok(html.includes("<visitor-notes "),path);
  assert.equal(html.includes('class="giscus"'),configured);
  assert.ok(!html.includes("保存到本机"));
  if(configured) {
    for(const key of ["repo","repo-id","category","category-id"]) assert.match(html,new RegExp('data-'+key+'="[^"]+"'));
  } else assert.ok(html.includes("评论区暂未开放"));
}
console.log(routes.length, "comment pages checked, configured:",configured);
