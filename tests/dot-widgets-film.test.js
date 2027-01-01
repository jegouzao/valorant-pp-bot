'use strict';

const {test} = require('node:test');
const assert = require('node:assert/strict');
const {createDotWidgetService} = require('../dot-widgets');

const readToken='r'.repeat(43), writeToken='w'.repeat(43), guildId='123456789012345678';
const env={DOT_WIDGET_READ_TOKEN:readToken,DOT_WIDGET_WRITE_TOKEN:writeToken,DOT_WIDGET_USERNAME:'test_user',DOT_WIDGET_GUILD_ID:guildId,GUILD_ID:guildId};
const films=Array.from({length:80},(_,i)=>({slug:'film-'+i,title:'Film '+i}));
function movie(film) {return {id:Number(film.slug.slice(5))+1,title:film.title,overview:'Test',poster_path:'/poster.jpg',adult:false};}
function fixture(getDetails) {
  const watchlist=films.map(f=>({...f}));
  const Config={find:()=>({select:()=>({lean:async()=>[{key:'dotWidgetSnapshot_'+guildId+'_test_user_roulette',value:{watchlist,top500:[]}}]})})};
  const svc=createDotWidgetService({Config,getDetails},env);
  svc.start({schedule:false});
  async function get(slug,{token=readToken,method='GET'}={}) {
    const req={method,url:'/dot-widgets/film?slug='+slug,headers:{authorization:'Bearer '+token}};
    const res={headersSent:false,writeHead(status,headers){this.status=status;this.headers=headers;this.headersSent=true;},end(body){this.value=JSON.parse(body);}};
    assert.equal(await svc.handle(req,res),true);
    return res;
  }
  return {get,watchlist,stop:svc.stop};
}

test('60 new metadata entries per rolling minute, cached hits free, auth and current membership enforced', async () => {
  const original=Date.now;
  let now=Date.parse('2027-01-01T20:00:00Z');
  Date.now=()=>now;
  let calls=0;
  const f=fixture(async film=>{calls++;return movie(film);});
  try {
    assert.equal((await f.get('film-0',{token:'bad'})).status,401);
    assert.equal((await f.get('film-0',{method:'PUT',token:writeToken})).status,405);
    assert.equal((await f.get('unknown')).status,404);
    assert.equal(calls,0);
    for(let i=0;i<60;i++) assert.equal((await f.get('film-'+i)).status,200);
    assert.equal(calls,60);
    now+=12345;
    const limited=await f.get('film-60');
    assert.equal(limited.status,429);
    assert.equal(limited.headers['Retry-After'],'48');
    assert.equal(calls,60);
    const cached=await f.get('film-0');
    assert.equal(cached.status,200);
    assert.equal(cached.value.slug,'film-0');
    f.watchlist.shift();
    assert.equal((await f.get('film-0')).status,404);
    assert.equal(calls,60);
    now+=60000-12345;
    assert.equal((await f.get('film-60')).status,200);
    assert.equal(calls,61);
  } finally {f.stop();Date.now=original;}
});

test('two simultaneous metadata requests maximum; duplicate awaits same result',async()=>{
  let calls=0;
  const releases=[];
  const f=fixture(film=>{calls++;return new Promise(resolve=>releases.push(()=>resolve(movie(film))));});
  try {
    const a=f.get('film-0');
    const b=f.get('film-1');
    const same=f.get('film-0');
    await new Promise(resolve=>setImmediate(resolve));
    const limited=await f.get('film-2');
    assert.equal(limited.status,429);
    assert.equal(limited.headers['Retry-After'],'2');
    assert.equal(calls,2);
    releases.splice(0).forEach(fn=>fn());
    const results=await Promise.all([a,b,same]);
    assert.deepEqual(results.map(x=>x.status),[200,200,200]);
    assert.deepEqual(results[0].value,results[2].value);
    const c=f.get('film-2');
    await new Promise(resolve=>setImmediate(resolve));
    assert.equal(calls,3);
    releases.splice(0).forEach(fn=>fn());
    assert.equal((await c).status,200);
  } finally {releases.splice(0).forEach(fn=>fn());f.stop();}
});

test('upstream 429 applies shared backoff and is never negative-cached; cached hits remain valid',async()=>{
  const original=Date.now;
  let now=Date.parse('2027-01-01T20:00:00Z');
  Date.now=()=>now;
  let calls=0;
  let fail=true;
  const f=fixture(async film=>{
    calls++;
    if(film.slug==='film-1'&&fail){const e=new Error('upstream unavailable');e.status=429;e.retryAfterMs=3500;throw e;}
    return movie(film);
  });
  try {
    assert.equal((await f.get('film-0')).status,200);
    const limited=await f.get('film-1');
    assert.equal(limited.status,429);
    assert.equal(limited.headers['Retry-After'],'4');
    const shared=await f.get('film-2');
    assert.equal(shared.status,429);
    assert.equal(shared.headers['Retry-After'],'4');
    assert.equal((await f.get('film-0')).status,200);
    assert.equal(calls,2);
    now+=3000;
    assert.equal((await f.get('film-1')).headers['Retry-After'],'1');
    assert.equal(calls,2);
    now+=500;
    fail=false;
    assert.equal((await f.get('film-1')).status,200);
    assert.equal(calls,3);
    assert.equal((await f.get('film-1')).status,200);
    assert.equal(calls,3);
  } finally {f.stop();Date.now=original;}
});

test('normal missing-film errors retain existing one-minute negative cache',async()=>{
  const original=Date.now;
  let now=Date.parse('2027-01-01T20:00:00Z');
  Date.now=()=>now;
  let calls=0;
  const f=fixture(async()=>{calls++;throw new Error('Film missing');});
  try {
    assert.equal((await f.get('film-0')).status,404);
    assert.equal((await f.get('film-0')).status,404);
    assert.equal(calls,1);
    now+=60000;
    assert.equal((await f.get('film-0')).status,404);
    assert.equal(calls,2);
  } finally {f.stop();Date.now=original;}
});
