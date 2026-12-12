import test from "node:test";
import assert from "node:assert/strict";
import handler from "../api/notes.js";

const call = async (body, board = "guestbook") => {
  const res = {setHeader(){},status(code){this.code=code;return this},json(data){return {code:this.code,data}}};
  return handler({method:body?"POST":"GET",query:{board},headers:{"content-type":"application/json","x-vercel-forwarded-for":"192.0.2.10"},body},res);
};

test("guestbook API with mocked PostgREST",async () => {
  delete process.env.SUPABASE_URL;
  assert.equal((await call()).code,503);
  Object.assign(process.env,{SUPABASE_URL:"https://example.invalid",SUPABASE_SECRET_KEY:"test",GUESTBOOK_SALT:"test"});
  assert.equal((await call({name:"甲",text:" "})).code,400);
  assert.equal((await call({name:"甲",text:"a".repeat(501)})).code,400);
  assert.equal((await call(null,"*")).code,400);
  global.fetch=async (url,options)=>{
    if(options.body){
      const payload=JSON.parse(options.body);
      assert.equal(payload.visitor.length,64);
      return Response.json(payload.msg==="重复"?"limited":"pending");
    }
    assert.equal(url.searchParams.get("approved"),"eq.true");
    return Response.json(Array(11).fill({nickname:"甲",visitor_hash:"private",campus_likes:[{count:2}]}));
  };
  assert.equal((await call({name:"甲",text:"你好"})).data.status,"pending");
  assert.equal((await call({name:"甲",text:"重复"})).code,429);
  const {data}=await call();
  assert.equal(data.notes.length,10);
  assert.equal(data.more,true);
  assert.equal(data.notes[0].likes,2);
  assert.equal(JSON.stringify(data).includes("private"),false);
});
