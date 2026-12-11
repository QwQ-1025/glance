import {test} from 'node:test';
import assert from 'node:assert/strict';
import {createScanHandler} from './scan.mjs';

const origin='https://qwq-1025.github.io';
const data='data:image/jpeg;base64,/9j/4AAQ/9k=';
const env={GLANCE_ORIGIN:origin,DEEPSEEK_API_KEY:'test-only',GLANCE_TEAM_CODE:'class-team',SCAN_LIMIT:{limit:async()=>({success:true})}};
const foods=[{id:'sample',name:'Example food',gi:47,carbPer100:21}];
function request(body={image:data},options={}) {
  const headers={'content-type':'application/json',origin,'x-glance-code':env.GLANCE_TEAM_CODE,...options.headers};
  return new Request('https://worker.example/scan',{method:'POST',...options,headers,body:JSON.stringify(body)});
}
test('grounded photo request, unknown IDs and provider-added numbers',async()=>{
  let calls=0;
  const scan=createScanHandler({foods,fetchProvider:async(url,init)=>{
    calls++;
    assert.equal(url,'https://api.deepseek.com/chat/completions');
    assert.equal(init.redirect,'manual');
    const payload=JSON.parse(init.body);
    assert.equal(payload.model,'deepseek-flash');
    assert(payload.messages[0].content.includes('"gi":47'));
    assert.equal(payload.messages[1].content[1].image_url.url,data);
    return Response.json({choices:[{finish_reason:'stop',message:{content:JSON.stringify({foods:[
      {name:'Example food',referenceId:'sample',gi:1000},{name:'Uncatalogued food',referenceId:'invented'},
      {name:'Example food',referenceId:'sample'}]})}}]});
  }});
  const result=await scan(request(),env);
  assert.equal(result.status,200); assert.equal(calls,1);
  assert.equal(result.headers.get('access-control-allow-origin'),origin);
  assert.deepEqual(await result.json(),{foods:[{name:'Example food',referenceId:'sample'},{name:'Uncatalogued food',referenceId:null}]});
});
test('validation and authorization prevent upstream calls',async()=>{
  const scan=createScanHandler({foods,fetchProvider:()=>assert.fail('Unexpected network call')});
  assert.equal((await scan(request(),{})).status,403);
  assert.equal((await scan(request(),{...env,DEEPSEEK_API_KEY:''})).status,503);
  assert.equal((await scan(request({}, {headers:{origin:'https://elsewhere.example'}}),env)).status,403);
  assert.equal((await scan(request({}, {headers:{'x-glance-code':'wrong'}}),env)).status,403);
  assert.equal((await scan(request({image:'https://somewhere.example/photo.jpg'}),env)).status,400);
  assert.equal((await scan(request({image:'x'.repeat(2_110_000)}),env)).status,413);
  assert.equal((await scan(request(),{...env,SCAN_LIMIT:{limit:async()=>({success:false})}})).status,429);
});
test('preflight, provider error and blank output',async()=>{
  const scan=createScanHandler({foods,fetchProvider:async()=>Response.json({choices:[{finish_reason:'stop',message:{content:' '}}]})});
  assert.equal((await scan(new Request('https://example.test/scan',{method:'OPTIONS',headers:{origin}}),env)).status,204);
  assert.equal((await scan(request(),env)).status,502);
  const declined=createScanHandler({foods,fetchProvider:async()=>new Response('hidden',{status:402})});
  assert.equal((await declined(request(),env)).status,503);
  const moved=createScanHandler({foods,fetchProvider:async()=>Response.redirect('https://example.test/elsewhere')});
  assert.equal((await moved(request(),env)).status,502);
});
