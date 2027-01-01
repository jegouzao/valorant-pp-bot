'use strict';
// A separate, token-protected iPhone widget endpoint. No unauthenticated data.
const { createHash, createHmac, timingSafeEqual } = require('node:crypto');
const { PRIVATE_TASTE_USER, mergePrivateTaste } = require('./letterboxd-taste');
const HOUR = 60 * 60 * 1000;
const RSS_INTERVAL = 10 * 60 * 1000;
const DISCORD_EVENTS_CAP = 10000;
const MAX_BODY = 256 * 1024;
const DOT_KEYS = ['sncf', 'gmail', 'discord', 'culture', 'bts'];
const KEYS = [...DOT_KEYS, 'letterboxd', 'roulette'];
function parseAccountLabels(raw) {
  try {
    const labels=JSON.parse(raw);
    if(!Array.isArray(labels)||labels.length!==6||
       labels.some(label=>typeof label!=='string'||! /^\p{L}[\p{L}\p{N} ._'’()\-]{0,49}$/u.test(label)||label.trim()!==label)||
       new Set(labels.map(label=>label.toLocaleLowerCase('fr-FR'))).size!==6)return null;
    return new Set(labels);
  } catch { return null; }
}
class InputError extends Error {}
function bad() { throw new InputError('Invalid data'); }
const object = value => value !== null && typeof value === 'object' && !Array.isArray(value);
function shape(value, required, optional = []) {
  if (!object(value) || Object.keys(value).some(k => !required.includes(k) && !optional.includes(k))
      || required.some(k => !Object.hasOwn(value, k))) bad();
  return value;
}
function string(v, max = 120, allowEmpty = false) {
  if (typeof v !== 'string' || v.length > max || (!allowEmpty && !v.trim()) || /[\u0000-\u001f\u007f]/.test(v)) bad();
  return v;
}
function count(v, nullable = false) {
  if (nullable && v === null) return null;
  if (!Number.isSafeInteger(v) || v < 0 || v > 10000000) bad();
  return v;
}
function timestamp(v, now = Date.now()) {
  if (typeof v !== 'string' || !/^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}:\d{2}(?:\.\d{1,3})?(?:Z|[+-]\d{2}:\d{2})$/.test(v) || !Number.isFinite(Date.parse(v)) || Date.parse(v) > now + 5 * 60000) bad();
  return new Date(v).toISOString();
}
function array(v, max) { if (!Array.isArray(v) || v.length > max) bad(); return v; }
function https(v) {
  string(v, 1200);
  let u; try { u = new URL(v); } catch { bad(); }
  if (u.protocol !== 'https:' || u.username || u.password) bad();
  return u.href;
}
function bool(v) { if (typeof v !== 'boolean') bad(); return v; }
function optionalString(v, max, empty = true) { return v === null ? null : string(v, max, empty); }
function parisDay(now) {
  const parts=new Intl.DateTimeFormat('fr-FR',{timeZone:'Europe/Paris',year:'numeric',month:'2-digit',day:'2-digit'}).formatToParts(new Date(now));
  const get=type=>parts.find(p=>p.type===type)?.value;
  return get('year')+'-'+get('month')+'-'+get('day');
}

function validateDotPayload(payload, now = Date.now(), accountLabels = null) {
  if (!object(payload) || !Object.keys(payload).length || Object.keys(payload).some(k => !DOT_KEYS.includes(k))) bad();
  const result = {};
  for (const key of DOT_KEYS) {
    if (!Object.hasOwn(payload, key)) continue;
    const value = payload[key];
    if (key === 'sncf') {
      shape(value, ['checkedAt', 'partial', 'trains']);
      result[key] = { checkedAt: timestamp(value.checkedAt, now), partial: bool(value.partial), trains: array(value.trains, 180).map(row => {
        shape(row, ['date', 'operator', 'origin', 'destination', 'depart', 'arrive', 'duration', 'places', 'number', 'direct']);
        const number = typeof row.number === 'number' ? String(count(row.number)) : string(row.number, 20);
        return { date: string(row.date, 32), operator: string(row.operator, 32), origin: string(row.origin, 80), destination: string(row.destination, 80),
          depart: string(row.depart, 20), arrive: string(row.arrive, 20), duration: string(row.duration, 32), places: count(row.places, true), number, direct: bool(row.direct) };
      }) };
    } else if (key === 'gmail') {
      shape(value, ['checkedAt', 'accounts', 'total']);
      const accounts = array(value.accounts, 6).map(row => {
        shape(row, ['label', 'count']);
        if (!(accountLabels instanceof Set) || !accountLabels.has(row.label)) bad();
        return { label: row.label, count: count(row.count, true) };
      });
      if (new Set(accounts.map(x => x.label)).size !== accounts.length) bad();
      result[key] = { checkedAt: timestamp(value.checkedAt, now), accounts, total: count(value.total, true) };
    } else if (key === 'discord') {
      shape(value, ['checkedAt', 'arrivals', 'departures', 'status', 'commit', 'errorSummary'], ['day', 'dayJoins', 'dayDepartures', 'dayCheckedAt']);
      const errorSummary = optionalString(value.errorSummary, 200);
      if (errorSummary && /\b[^\s@]+@[^\s@]+\.[^\s@]+\b/.test(errorSummary)) bad();
      result[key] = { checkedAt: timestamp(value.checkedAt, now), arrivals: count(value.arrivals, true), departures: count(value.departures, true),
        status: optionalString(value.status, 40), commit: optionalString(value.commit, 64), errorSummary };
      if (['day','dayJoins','dayDepartures','dayCheckedAt'].some(k=>Object.hasOwn(value,k))) {
        if (!['day','dayJoins','dayDepartures','dayCheckedAt'].every(k=>Object.hasOwn(value,k))) bad();
        const dayCheckedAt=timestamp(value.dayCheckedAt,now);
        if (value.day!==parisDay(Date.parse(dayCheckedAt)) || Date.parse(dayCheckedAt)>Date.parse(result[key].checkedAt)) bad();
        Object.assign(result[key],{day:value.day,dayCheckedAt,dayJoins:count(value.dayJoins),dayDepartures:count(value.dayDepartures)});
      }
    } else if (key === 'culture') {
      shape(value, ['checkedAt', 'items']);
      result[key] = { checkedAt: timestamp(value.checkedAt, now), items: array(value.items, 30).map(row => {
        shape(row, ['title', 'category', 'date', 'time', 'venue', 'city', 'format', 'price', 'url']);
        return { title: string(row.title, 150), category: string(row.category, 40), date: string(row.date, 40),
          time: optionalString(row.time, 30), venue: optionalString(row.venue, 120), city: optionalString(row.city, 80),
          format: optionalString(row.format, 60), price: optionalString(row.price, 50), url: row.url === null ? null : https(row.url) };
      }) };
    } else {
      shape(value, ['events'], ['checkedAt']);
      result[key] = { checkedAt: value.checkedAt === undefined ? new Date(now).toISOString() : timestamp(value.checkedAt, now),
        events: array(value.events, 40).map(row => {
          if (!Array.isArray(row) || row.length !== 3) bad();
          return [string(row[0], 150), string(row[1], 40), https(row[2])];
        }) };
    }
  }
  return result;
}
// Financial amounts are integer cents, never raw transaction records.
function financeDate(v) {
  if(typeof v!=='string'||!/^\d{4}-\d{2}-\d{2}$/.test(v)||!Number.isFinite(Date.parse(v+'T00:00:00Z'))||
     new Date(v+'T00:00:00Z').toISOString().slice(0,10)!==v)bad();
  return v;
}
function cents(v,nonnegative=false) {
  if(!Number.isSafeInteger(v)||(nonnegative&&v<0))bad();
  return v;
}
function validateFinances(value,now=Date.now()) {
  shape(value,['checkedAt','firstEntry','lastEntry','month','total','inflows','outflows','variation','points'],['orbitx','bookmakers']);
  const checkedAt=timestamp(value.checkedAt,now);
  financeDate(value.checkedAt.slice(0,10));
  if(!/^\d{4}-\d{2}-\d{2}T(?:[01]\d|2[0-3]):[0-5]\d:[0-5]\d(?:\.\d{1,3})?(?:Z|[+-](?:[01]\d|2[0-3]):[0-5]\d)$/.test(value.checkedAt))bad();
  const firstEntry=financeDate(value.firstEntry),lastEntry=financeDate(value.lastEntry);
  if(firstEntry>lastEntry||typeof value.month!=='string'||!/^\d{4}-(?:0[1-9]|1[0-2])$/.test(value.month))bad();
  const total=cents(value.total),inflows=cents(value.inflows,true),outflows=cents(value.outflows,true),variation=cents(value.variation);
  if(inflows-outflows!==variation)bad();
  let previous=null;
  const points=array(value.points,2000).map(p=>{
    shape(p,['date','value']);
    const date=financeDate(p.date);
    if(previous!==null&&date<=previous)bad();
    previous=date;
    return {date,value:cents(p.value)};
  });
  if(!points.length||points[0].date!==firstEntry||points.at(-1).date!==lastEntry||points.at(-1).value!==total)bad();
  const result={checkedAt,firstEntry,lastEntry,month:value.month,total,inflows,outflows,variation,points};
  const hasOrbitx=Object.hasOwn(value,'orbitx'),hasBookmakers=Object.hasOwn(value,'bookmakers');
  if(hasOrbitx!==hasBookmakers)bad();
  if(hasOrbitx){result.orbitx=cents(value.orbitx);result.bookmakers=cents(value.bookmakers);}
  return result;
}
// Private shipment display only: no tracking numbers, URLs, order IDs, addresses or pickup codes.
function validateParcels(value,now=Date.now()) {
  shape(value,['checkedAt','partial','parcels']);
  const checkedAt=timestamp(value.checkedAt,now);
  if(typeof value.partial!=='boolean')bad();
  const carriers=['dpd','dhl','ups','fedex','colissimo','mondialrelay','chronopost','shop2shop','inpost','vintedgo','gls','other'];
  const modes=['truck','airplane','ship','unknown'];
  const destinations=['home','relay','unknown','mailbox'];
  const states=['preparing','transit','france','out_for_delivery','ready_for_pickup','delivered','verify'];
  const parcels=array(value.parcels,40).map(p=>{
    shape(p,['title','carrier','state','stage','mode','destination','observedAt'],['pickupUntil']);
    const title=string(p.title,64);
    if(!carriers.includes(p.carrier)||!modes.includes(p.mode)||!destinations.includes(p.destination)||!states.includes(p.state))bad();
    if(!Number.isInteger(p.stage)||p.stage<0||p.stage>4)bad();
    const expected={preparing:0,transit:1,france:2,out_for_delivery:3,ready_for_pickup:4,delivered:4};
    if(p.state!=='verify'&&p.stage!==expected[p.state])bad();
    if(p.state==='ready_for_pickup'&&p.destination!=='relay')bad();
    if(p.destination==='mailbox'&&p.state!=='delivered')bad();
    const observedAt=timestamp(p.observedAt,now);
    if(observedAt>checkedAt)bad();
    const result={title,carrier:p.carrier,state:p.state,stage:p.stage,mode:p.mode,destination:p.destination,observedAt};
    if(Object.hasOwn(p,'pickupUntil')){
      if(p.state!=='ready_for_pickup')bad();
      const pickupUntil=financeDate(p.pickupUntil);
      if(pickupUntil.startsWith('0000-'))bad();
      result.pickupUntil=pickupUntil;
    }
    return result;
  });
  return {checkedAt,partial:value.partial,parcels};
}
const digest = value => createHash('sha256').update(value, 'utf8').digest();
function same(a, b) { return timingSafeEqual(digest(a), digest(b)); }
function tokenValid(v) { return typeof v === 'string' && /^[A-Za-z0-9_-]{43,256}$/.test(v); }
function auth(req, token) {
  const h = typeof req.headers.authorization === 'string' ? req.headers.authorization : '';
  return h.startsWith('Bearer ') && same(h.slice(7), token);
}
function send(res, status, value, headers = {}) {
  res.writeHead(status, {'Content-Type':'application/json; charset=utf-8','Cache-Control':'private, no-store, max-age=0','X-Content-Type-Options':'nosniff',...headers});
  res.end(JSON.stringify(value));
}
function readBody(req) {
  return new Promise((resolve, reject) => {
    let chunks = [], size = 0, finished = false;
    const fail = err => { if (!finished) { finished = true; reject(err); } };
    req.on('data', chunk => {
      if (finished) return;
      size += chunk.length;
      if (size > MAX_BODY) { chunks = []; const e = new InputError('Too large'); e.status = 413; fail(e); return; }
      chunks.push(chunk);
    });
    req.on('end', () => {
      if (finished) return;
      finished = true;
      try { resolve(JSON.parse(Buffer.concat(chunks).toString('utf8'))); }
      catch { reject(new InputError('Invalid JSON')); }
    });
    req.on('error', fail);
    req.on('aborted', () => fail(new InputError('Aborted')));
  });
}
async function setIfNewer(Config, scope, name, value) {
  try {
    const r = await Config.updateOne(
      { key: scope.prefix + name, $or: [{'value.checkedAt': {$lt: value.checkedAt}}, {'value.checkedAt': {$exists: false}}] },
      { $set: { value } }, { upsert: true }
    );
    return Boolean(r.modifiedCount || r.upsertedCount);
  } catch (e) {
    if (e?.code === 11000) return false; // another writer committed a newer item
    throw e;
  }
}
// A legacy writer may run while the enriched writer is updating. Compare-and-swap
// on the last verified timestamp ensures that older-schema writes cannot erase
// independently supplied metrics for the same unchanged aggregate and month.
function sameFinanceSource(a,b) {
  return ['firstEntry','lastEntry','month','total','inflows','outflows','variation'].every(k=>a[k]===b[k])&&
    Array.isArray(a.points)&&a.points.length===b.points.length&&
    a.points.every((p,i)=>p.date===b.points[i].date&&p.value===b.points[i].value);
}
async function setFinanceIfNewer(Config,scope,value) {
  const key=scope.prefix+'finances';
  for(let i=0;i<5;i++){
    const docs=await Config.find({key:{$in:[key]}}).select({key:1,value:1,_id:0}).lean();
    const previous=docs.find(d=>d.key===key)?.value;
    if(previous&&typeof previous.checkedAt==='string'&&previous.checkedAt>=value.checkedAt)return false;
    let next=value;
    if(!Object.hasOwn(value,'orbitx')&&previous&&
       Number.isSafeInteger(previous.orbitx)&&Number.isSafeInteger(previous.bookmakers)&&sameFinanceSource(previous,value)){
      next={...value,orbitx:previous.orbitx,bookmakers:previous.bookmakers};
    }
    const filter={key,'value.checkedAt':previous&&Object.hasOwn(previous,'checkedAt')?previous.checkedAt:{$exists:false}};
    try{
      const r=await Config.updateOne(filter,{$set:{value:next}},{upsert:!previous});
      if(r.modifiedCount||r.upsertedCount)return true;
    }catch(e){if(e?.code!==11000)throw e;}
  }
  return false;
}
async function claimRefresh(Config, scope, now, leaseKey=scope.leaseKey, duration=HOUR) {
  const start = new Date(now).toISOString();
  try {
    const r = await Config.updateOne(
      { key: leaseKey, $or: [{value: {$lte: start}}, {value: {$exists: false}}] },
      { $set: {value: new Date(now + duration).toISOString()} }, {upsert: true}
    );
    return Boolean(r.modifiedCount || r.upsertedCount);
  } catch (e) { if (e?.code === 11000) return false; throw e; }
}
function normalizeFilms(list, max = 3000) {
  if (!Array.isArray(list) || list.length === 0 || list.length > max) throw new Error('Film list unavailable');
  const output = list.map(f => {
    if (!object(f) || typeof f.slug !== 'string' || !/^[a-z0-9-]{1,160}$/i.test(f.slug) || typeof f.title !== 'string' || !f.title.trim() || f.title.length > 200) throw new Error('Invalid film');
    return {slug: f.slug.toLowerCase(), title: f.title};
  });
  if (new Set(output.map(f => f.slug)).size !== output.length) throw new Error('Duplicate film');
  return output;
}
async function refreshLetterboxd(deps, scope, now = Date.now()) {
  const {Config, findProfile, findTracking, getWatched, getWatchlist, getTop500, syncTracking} = deps;
  const {guildId, username} = scope;
  const profile = await findProfile(guildId, username);
  if (!profile || profile.guildId !== guildId || profile.username !== username || typeof profile.userId !== 'string') return false;
  const saved = await findTracking({guildId, userId: profile.userId, username});
  if (!saved || !Array.isArray(saved.pendingSlugs) || !Array.isArray(saved.completedSlugs)) return false;
  // Accept a complete watched list or an explicitly successful, recent official RSS merge.
  // Never publish the pre-existing fallback alone as if it were fetched now.
  const [watched, watchlist, top] = await Promise.all([
    getWatched(username, {allowStale:true, conservative:true}), getWatchlist(username), getTop500()
  ]);
  if (!watched) return false;
  const full = watched.stale === false;
  const rssTime = Date.parse(watched.rssSyncedAt);
  const rss = watched.stale === true && watched.rssUpdated === true &&
    Number.isFinite(rssTime) && rssTime >= now-10*60000 && rssTime<=now+10*60000;
  if (!full && !rss) return false;
  const watchedFilms = normalizeFilms(watched.films);
  const watch = normalizeFilms(watchlist);
  const top500 = normalizeFilms(top, 500);
  if (top500.length !== 500) return false;
  const seen = new Set(watchedFilms.map(f=>f.slug)), watchSet = new Set(watch.map(f=>f.slug));
  // Existing scraper has no independent total check. A full-mode unexplained removal is suspicious.
  // RSS mode conservatively retains every previously pending film that was not positively watched.
  if ((full && saved.pendingSlugs.some(slug => !watchSet.has(slug) && !seen.has(slug))) ||
      saved.completedSlugs.some(slug => !seen.has(slug))) return false;
  const tracking = await syncTracking(profile, seen, watch, rss, true);
  if (!tracking || !Number.isSafeInteger(tracking.seen) || !Number.isSafeInteger(tracking.total)
      || tracking.seen < 0 || tracking.total < tracking.seen) return false;
  const checkedAt = new Date(now).toISOString();
  const date = new Intl.DateTimeFormat('fr-FR',{day:'numeric',month:'short',timeZone:'Europe/Paris'}).format(new Date(now));
  const topSeen = top500.filter(f=>seen.has(f.slug)).length;
  const source = rss ? 'RSS + watchlist' : 'Letterboxd';
  const baseTime = Date.parse(watched.syncedAt);
  const metadata={source,partial:rss,watchedSyncedAt:Number.isFinite(baseTime)?new Date(baseTime).toISOString():null,
    rssSyncedAt:rss?new Date(rssTime).toISOString():null};
  const letterboxd = {checkedAt,watchSeen:tracking.seen,watchTotal:tracking.total,topSeen,topTotal:500,
    date:rss?date+' · RSS':date,...metadata};
  const watchMap = new Map(watch.map(f=>[f.slug,f]));
  if (rss) {
    // Preserve previously verified titles for conservative pending entries missing from the new watchlist.
    const docs=await Config.find({key:{$in:[scope.prefix+'roulette']}}).select({key:1,value:1,_id:0}).lean();
    const previous=docs.find(d=>d.key===scope.prefix+'roulette')?.value?.watchlist;
    const pending = new Set(saved.pendingSlugs);
    if (Array.isArray(previous) && previous.length) {
      try { for (const film of normalizeFilms(previous)) {
        if(pending.has(film.slug)&&!seen.has(film.slug)&&!watchMap.has(film.slug))watchMap.set(film.slug,film);
      } } catch { /* Do not fabricate missing titles. */ }
    }
  }
  const roulette = {checkedAt,watchlist:[...watchMap.values()].filter(f=>!seen.has(f.slug)),top500:top500.filter(f=>!seen.has(f.slug)),...metadata};
  await setIfNewer(Config, scope, 'letterboxd', letterboxd);
  await setIfNewer(Config, scope, 'roulette', roulette);
  return true;
}
// Apply only exact journal matches to one previously verified pair; never infer a watchlist edit.
function validRssBase(p,r) {
  if(!p||!r||typeof p.checkedAt!=='string'||p.checkedAt!==r.checkedAt||p.topTotal!==500||
     ![p.watchSeen,p.watchTotal,p.topSeen,p.topTotal].every(n=>Number.isSafeInteger(n)&&n>=0)||
     p.watchSeen>p.watchTotal||p.topSeen>p.topTotal)return false;
  const valid=(list,n)=>Array.isArray(list)&&list.length===n&&list.every(f=>typeof f?.slug==='string'&&
    /^[a-z0-9-]{1,160}$/.test(f.slug))&&new Set(list.map(f=>f.slug)).size===list.length;
  return valid(r.watchlist,p.watchTotal-p.watchSeen)&&valid(r.top500,p.topTotal-p.topSeen);
}
function applyRssOverlay(p,r,overlay) {
  if(!validRssBase(p,r)||!overlay||overlay.baseCheckedAt!==p.checkedAt||
     !Array.isArray(overlay.slugs)||!overlay.slugs.length||overlay.slugs.length>3500||
     overlay.slugs.some(s=>typeof s!=='string'||! /^[a-z0-9-]{1,160}$/.test(s)))return null;
  const seen=new Set(overlay.slugs),watchlist=r.watchlist.filter(f=>!seen.has(f.slug)),top500=r.top500.filter(f=>!seen.has(f.slug));
  const w=r.watchlist.length-watchlist.length,t=r.top500.length-top500.length;
  if(!w&&!t)return null;
  // checkedAt is the original list verification date, not the feed check date.
  const metadata={source:'RSS + watchlist',partial:true,rssSyncedAt:overlay.rssSyncedAt,
    watchlistCheckedAt:p.checkedAt,top500CheckedAt:r.checkedAt};
  return {letterboxd:{...p,watchSeen:p.watchSeen+w,topSeen:p.topSeen+t,...metadata},
    roulette:{...r,watchlist,top500,...metadata}};
}
async function refreshLetterboxdRss(deps,scope,now=Date.now()) {
  const {Config,findProfile,getWatched}=deps;
  const profile=await findProfile(scope.guildId,scope.username);
  if(!profile||profile.guildId!==scope.guildId||profile.username!==scope.username||typeof profile.userId!=='string')return false;
  const keys=['letterboxd','roulette','letterboxdRssOverlay'];
  const docs=await Config.find({key:{$in:keys.map(k=>scope.prefix+k)}}).select({key:1,value:1,_id:0}).lean();
  const get=k=>docs.find(d=>d.key===scope.prefix+k)?.value;
  const p=get('letterboxd'),r=get('roulette'),old=get('letterboxdRssOverlay');
  if(!validRssBase(p,r))return false;
  // rssOnly is an explicit no-HTML operation on the existing watched snapshot.
  const seen=await getWatched(scope.username,{allowStale:true,conservative:true,rssOnly:true});
  if(!seen||seen.rssUpdated!==true||!Array.isArray(seen.rssFilms))return false;
  const feedTime=Date.parse(seen.rssSyncedAt);
  if(!Number.isFinite(feedTime)||feedTime<now-RSS_INTERVAL||feedTime>now+60000)return false;
  let tasteUpdated=false;
  if(scope.username===PRIVATE_TASTE_USER){
    try {
      const key=scope.prefix+'letterboxdPreferences';
      const privateDocs=await Config.find({key:{$in:[key]}}).select({key:1,value:1,_id:0}).lean();
      const oldTaste=privateDocs.find(d=>d.key===key)?.value?.films;
      const taste=mergePrivateTaste(scope.username,oldTaste,seen.rssFilms,now);
      if(taste.changed) tasteUpdated=await setIfNewer(Config,scope,'letterboxdPreferences',{
        checkedAt:new Date(now).toISOString(),rssSyncedAt:new Date(feedTime).toISOString(),
        source:'Letterboxd diary RSS',partial:true,films:taste.films
      });
    } catch { /* Existing counters continue regardless of personal preference writes. */ }
  }
  const pending=new Set([...r.watchlist,...r.top500].map(f=>f.slug));
  const previous=old?.baseCheckedAt===p.checkedAt&&Array.isArray(old.slugs)?old.slugs.filter(s=>pending.has(s)):[];
  const exact=seen.rssFilms.map(f=>f?.slug).filter(s=>pending.has(s));
  const slugs=[...new Set([...previous,...exact])].sort();
  if(slugs.length===new Set(previous).size)return tasteUpdated;
  // One overlay record is atomic; readers ignore it after a full refresh replaces its base.
  return (await setIfNewer(Config,scope,'letterboxdRssOverlay',{checkedAt:new Date(now).toISOString(),baseCheckedAt:p.checkedAt,
    rssSyncedAt:new Date(feedTime).toISOString(),slugs}))||tasteUpdated;
}
// Film details are served only for a slug in the current personal roulette lists.
function boundedText(value, max) {
  return typeof value === 'string' ? value.replace(/[\u0000-\u001f\u007f]+/g,' ').trim().slice(0,max) : '';
}
function safePoster(path) {
  return typeof path === 'string' && /^\/[A-Za-z0-9._-]{1,160}\.(?:jpg|jpeg|png|webp)$/i.test(path)
    ? 'https://image.tmdb.org/t/p/w342'+path : null;
}
function safePortrait(path) {
  return typeof path === 'string' && /^\/[A-Za-z0-9._-]{1,160}\.(?:jpg|jpeg|png|webp)$(?![\s\S])/i.test(path)
    ? 'https://image.tmdb.org/t/p/w185'+path : null;
}
function normalizeCastProfiles(items) {
  if (!Array.isArray(items)) return [];
  const billingOrder=item=>Number.isSafeInteger(item?.order)&&item.order>=0?item.order:Number.MAX_SAFE_INTEGER;
  const profiles=[], names=new Set();
  for (const item of [...items].sort((a,b)=>billingOrder(a)-billingOrder(b))) {
    const name=boundedText(item?.name,80).replace(/\s+/gu,' ');
    const key=name.normalize('NFKC').toLowerCase();
    if (!name || names.has(key)) continue;
    names.add(key);
    profiles.push({name,portraitUrl:safePortrait(item?.profile_path)});
    if (profiles.length===5) break;
  }
  return profiles;
}
function safeProviderUrl(value) {
  try {
    const u=new URL(value);
    return u.protocol==='https:' && u.hostname==='www.themoviedb.org' && !u.username && !u.password ? u.href : null;
  } catch { return null; }
}
function providerFamily(name) {
  const n=name.normalize('NFKD').replace(/\p{M}/gu,'').toLowerCase().replace(/\+/g,' plus ').replace(/[^a-z0-9]+/g,' ').trim();
  // Channel/add-on names denote a different subscription; preserve them.
  if (/\b(?:channel|chaine|add on|addon|via)\b/.test(n)) return n.replace(/\s+/g,'');
  if (/^netflix(?: |$)/.test(n)) return 'netflix';
  if (/^(?:amazon )?prime video(?: |$)/.test(n)) return 'primevideo';
  if (/^disney plus(?: |$)/.test(n)) return 'disneyplus';
  if (/^(?:hbo )?max(?: |$)/.test(n)) return 'max';
  if (/^apple tv plus(?: |$)/.test(n)) return 'appletvplus';
  if (/^paramount plus(?: |$)/.test(n)) return 'paramountplus';
  if (/^canal plus(?: |$)/.test(n)) return n.replace(/\s+/g,'');
  return n.replace(/\b(?:with|avec) (?:ads?|advertising|publicite|pubs?)\b/g,'').replace(/\s+/g,'');
}

function normalizeMovie(slug, movie) {
  if (!object(movie) || !Number.isSafeInteger(movie.id) || movie.id<=0 || movie.adult===true || !boundedText(movie.title,200)) throw new Error('Film indisponible');
  const listNames=(items,max,filter=()=>true)=>Array.isArray(items)?[...new Set(items.filter(filter).map(x=>boundedText(x?.name,80)).filter(Boolean))].slice(0,max):[];
  const directors=listNames(movie.credits?.crew,3,x=>x?.job==='Director');
  const genres=listNames(movie.genres,5);
  const cast=listNames(movie.credits?.cast,5);
  const castProfiles=normalizeCastProfiles(movie.credits?.cast);
  const providersData=movie['watch/providers']?.results?.FR;
  const types=[['flatrate','Abonnement'],['free','Gratuit'],['ads','Gratuit avec publicité']];
  const providers=[], unique=new Set(), uniqueIds=new Set();
  for (const [key,label] of types) {
    const list=Array.isArray(providersData?.[key])?[...providersData[key]]:[];
    list.sort((a,b)=>(Number.isFinite(a?.display_priority)?a.display_priority:9999)-(Number.isFinite(b?.display_priority)?b.display_priority:9999));
    for (const item of list) {
      const name=boundedText(item?.provider_name,80),id=Number.isSafeInteger(item?.provider_id)?item.provider_id:null;
      const family=providerFamily(name);
      if (!name || !family || unique.has(family) || (id!==null&&uniqueIds.has(id))) continue;
      unique.add(family);if(id!==null)uniqueIds.add(id);
      const type=key==='flatrate'&&/\b(?:with ads|avec publicit[eé]|with advertising)\b/i.test(name)?'Abonnement avec publicité':label;
      providers.push({name,type});
      if (providers.length===4) break;
    }
    if (providers.length===4) break;
  }
  return {slug,title:boundedText(movie.title,200),year:/^\d{4}-\d{2}-\d{2}$/.test(movie.release_date||'')?Number(movie.release_date.slice(0,4)):null,
    runtime:Number.isSafeInteger(movie.runtime)&&movie.runtime>0&&movie.runtime<3000?movie.runtime:null,
    director:directors.join(', '),directors,synopsis:boundedText(movie.overview,4000),posterUrl:safePoster(movie.poster_path),
    genres,cast,castProfiles,providers,providersUrl:safeProviderUrl(providersData?.link),attribution:'TMDB · disponibilités JustWatch (France)',language:'fr-FR'};
}
function filmRoute(url) { return url==='/dot-widgets/film' || url.startsWith('/dot-widgets/film?'); }
function filmSlug(url) {
  try{const u=new URL(url,'http://127.0.0.1');const values=u.searchParams.getAll('slug');
    if(u.pathname!=='/dot-widgets/film'||[...u.searchParams.keys()].some(k=>k!=='slug')||values.length!==1||! /^[a-z0-9-]{1,160}$/.test(values[0]))bad();
    return values[0];}catch{bad();}
}

function widgetScope(env) {
  const username=env.DOT_WIDGET_USERNAME, guildId=env.DOT_WIDGET_GUILD_ID;
  if(typeof username!=='string'||! /^[a-z0-9_]{1,30}$/.test(username)||
    typeof guildId!=='string'||! /^\d{17,20}$/.test(guildId)||env.GUILD_ID!==guildId)return null;
  return {username,guildId,prefix:'dotWidgetSnapshot_'+guildId+'_'+username+'_',
    leaseKey:'dotWidgetRefreshLease_'+guildId+'_'+username};
}
// Observe the raw Discord dispatch rather than the cache-dependent GuildMemberRemove event.
// No user ID or member payload is retained. The gateway's per-shard sequence is monotonic
// within a session; READY starts a new session, RESUMED preserves it.
function createDiscordMembershipObserver({guildId,isReady,canRecordDuringGap=()=>false,record,now=Date.now,onError=()=>{}}) {
  const lastSequence=new Map();
  return (packet,shardId) => {
    if (!packet || packet.op!==0 || !Number.isSafeInteger(shardId)) return false;
    if (packet.t==='READY') { lastSequence.delete(shardId); return false; }
    const kind=packet.t==='GUILD_MEMBER_ADD'?'join':packet.t==='GUILD_MEMBER_REMOVE'?'departure':null;
    if (!kind || typeof guildId!=='string' || packet.d?.guild_id!==guildId || !Number.isSafeInteger(packet.s) || packet.s<0) return false;
    const previous=lastSequence.get(shardId);
    if(previous!==undefined && packet.s<=previous)return false;
    lastSequence.set(shardId,packet.s);
    // A replay during a known gap entirely within the same Paris calendar day can be counted.
    // A gap crossing midnight, or an unknown gap, cannot be attributed reliably.
    const receivedAt=now();
    if (!isReady() && !canRecordDuringGap(receivedAt)) return false;
    try { Promise.resolve(record(guildId,kind,receivedAt)).catch(onError); }
    catch { onError(); return false; }
    return true;
  };
}

function createDotWidgetService(deps, env = process.env) {
  const readToken = env.DOT_WIDGET_READ_TOKEN, writeToken = env.DOT_WIDGET_WRITE_TOKEN;
  const scope=widgetScope(env);
  const accountLabels=parseAccountLabels(env.DOT_WIDGET_GMAIL_LABELS);
  const enabled = Boolean(scope && tokenValid(readToken) && tokenValid(writeToken) && !same(readToken, writeToken));
  const financeRead=enabled?createHmac('sha256',writeToken).update('dot-finances-read-v1','utf8').digest('hex'):null;
  const financeWrite=enabled?createHmac('sha256',writeToken).update('dot-finances-write-v1','utf8').digest('hex'):null;
  const financeEnabled=enabled&&!same(financeRead,financeWrite)&&
    ![readToken,writeToken].some(t=>same(t,financeRead)||same(t,financeWrite));
  const parcelRead=enabled?createHmac('sha256',writeToken).update('dot-parcels-read-v1','utf8').digest('hex'):null;
  const parcelWrite=enabled?createHmac('sha256',writeToken).update('dot-parcels-write-v1','utf8').digest('hex'):null;
  const parcelEnabled=enabled&&!same(parcelRead,parcelWrite)&&
    ![readToken,writeToken,financeRead,financeWrite].some(t=>same(t,parcelRead)||same(t,parcelWrite));
  let ready = false, busy = false, timer = null, initial = null, rssTimer = null;
  let discordCoverageSince = null, discordGapSince = null;
  const discordEventKey=day=>scope.prefix+'discordEvents_'+day;
  const filmCache=new Map(), filmPending=new Map(), filmAttempts=[];
  const FILM_TTL=6*HOUR, FILM_LIMIT=60, FILM_CACHE_SIZE=160;
  const FILM_WINDOW_MS=60000, FILM_CONCURRENCY=2;
  let filmBackoffUntil=0;
  function retryFilm(res, retryAt) {
    const seconds=Math.max(1,Math.ceil((retryAt-Date.now())/1000));
    send(res,429,{error:'Try later'},{'Retry-After':String(seconds)});
  }
  function cacheFilm(key,value,expires) {
    if(filmCache.has(key))filmCache.delete(key);
    filmCache.set(key,{value,expires});
    while(filmCache.size>FILM_CACHE_SIZE)filmCache.delete(filmCache.keys().next().value);
  }
  async function handleFilm(req,res) {
    const slug=filmSlug(req.url);
    // Membership is checked again even for cached metadata, so a deleted list entry is not retrievable.
    const docs=await deps.Config.find({key:{$in:['roulette','letterboxd','letterboxdRssOverlay'].map(k=>scope.prefix+k)}}).select({key:1,value:1,_id:0}).lean();
    const get=k=>docs.find(d=>d.key===scope.prefix+k)?.value;
    const overlay=applyRssOverlay(get('letterboxd'),get('roulette'),get('letterboxdRssOverlay'));
    const roulette=overlay?.roulette||get('roulette');
    const validLists=[roulette?.watchlist,roulette?.top500].filter(Array.isArray);
    const film=validLists.flat().find(f=>f?.slug===slug && typeof f.title==='string');
    if(!film){send(res,404,{error:'Film unavailable'});return;}
    if(typeof deps.getDetails!=='function'){send(res,503,{error:'Unavailable'});return;}
    const key=slug+'|'+film.title;
    const current=Date.now();
    const cached=filmCache.get(key);
    if(cached&&cached.expires>current){send(res,cached.value?200:404,cached.value||{error:'Film unavailable'});return;}
    if(cached)filmCache.delete(key);
    let pending=filmPending.get(key);
    if(!pending){
      while(filmAttempts.length&&filmAttempts[0]<=current-FILM_WINDOW_MS)filmAttempts.shift();
      // Leave successful cache hits and in-flight duplicates available during backoff.
      const windowRetryAt=filmAttempts.length>=FILM_LIMIT?filmAttempts[0]+FILM_WINDOW_MS:0;
      const retryAt=Math.max(filmBackoffUntil,windowRetryAt);
      if(retryAt>current){retryFilm(res,retryAt);return;}
      if(filmPending.size>=FILM_CONCURRENCY){retryFilm(res,current+2000);return;}
      filmAttempts.push(current);
      pending=Promise.resolve().then(async()=>{
        try {
          const movie=await deps.getDetails({slug,title:film.title});
          const details=normalizeMovie(slug,movie);
          cacheFilm(key,details,Date.now()+FILM_TTL);return {value:details};
        }catch(e) {
          // A provider rate limit is not a missing film. Never negative-cache it.
          if(e?.status===429){
            const delay=Number.isSafeInteger(e.retryAfterMs)&&e.retryAfterMs>0?e.retryAfterMs:FILM_WINDOW_MS;
            filmBackoffUntil=Math.max(filmBackoffUntil,Date.now()+delay);
            return {retryAt:filmBackoffUntil};
          }
          cacheFilm(key,null,Date.now()+60000);return {value:null};
        }finally{filmPending.delete(key);}
      });
      filmPending.set(key,pending);
    }
    const {value,retryAt}=await pending;
    if(retryAt){retryFilm(res,Math.max(retryAt,filmBackoffUntil));return;}
    send(res,value?200:404,value||{error:'Film unavailable'});
  }
  function noteDiscordGap(now=Date.now()) { if (enabled && ready) { if(discordGapSince===null)discordGapSince=now;discordCoverageSince=null; } }
  function noteDiscordReady(now=Date.now()) { if(enabled&&ready){if(discordCoverageSince===null)discordCoverageSince=now;discordGapSince=null;} }
  function canRecordDiscordDuringGap(now=Date.now()) {return enabled&&ready&&discordGapSince!==null&&now>=discordGapSince&&parisDay(discordGapSince)===parisDay(now);}
  async function recordDiscordEvent(guildId, kind, now=Date.now()) {
    if(!enabled||!ready||guildId!==scope.guildId||!['join','departure'].includes(kind)||!Number.isSafeInteger(now))return false;
    const day=parisDay(now), field=kind==='join'?'joinTimes':'departureTimes', countField=kind==='join'?'joinTotal':'departureTotal';
    const key=discordEventKey(day);
    const update={$setOnInsert:{'value.day':day},
      $inc:{['value.'+countField]:1},$push:{['value.'+field]:{$each:[now],$slice:-DISCORD_EVENTS_CAP}}};
    try {
      try{await deps.Config.updateOne({key},update,{upsert:true});}
      catch(e){if(e?.code!==11000)throw e;await deps.Config.updateOne({key},update);}
      return true;
    } catch { noteDiscordGap(); return false; }
  }
  async function discordLiveSnapshot(stored,now=Date.now()) {
    if(typeof deps.getDiscordLive!=='function')return stored;
    // The source is the ready bot's gateway state, not the public approximate invite counts.
    let live;try{live=await deps.getDiscordLive(scope.guildId);}catch{live=null;}
    const valid=live?.botActive===true&&Number.isSafeInteger(live.members)&&live.members>=0&&Number.isSafeInteger(live.voiceUsers)&&live.voiceUsers>=0;
    if(valid)noteDiscordReady(now);else noteDiscordGap();
    const day=parisDay(now);
    let result={...(stored||{}),members:valid?live.members:null,voiceUsers:valid?live.voiceUsers:null,
      botActive:valid,liveCheckedAt:valid?new Date(now).toISOString():null,day,dayJoins:null,dayDepartures:null,dayComplete:false,observedDayJoins:null,observedDayDepartures:null,observedJoins24h:null,observedDepartures24h:null,movement24hComplete:false};
    // Persisted events remain readable while the Discord connection is unavailable.
    try {
      const key=discordEventKey(day);
      const since=now-24*HOUR;
      const windowKeys=[...new Set([parisDay(since),parisDay(since+12*HOUR),day])].map(discordEventKey);
      const docs=await deps.Config.find({key:{$in:windowKeys}}).select({key:1,value:1,_id:0}).lean();
      // Report only persisted, positively observed events; never derive joins or departures from a net member count.
      let windowIntact=true,observedJoins=0,observedDepartures=0;
      for(const doc of docs){
        if(!windowKeys.includes(doc.key))continue;
        const value=doc.value||{};
        for(const [arrayField,totalField,kind] of [['joinTimes','joinTotal','join'],['departureTimes','departureTotal','departure']]){
          const events=Array.isArray(value[arrayField])?value[arrayField].filter(Number.isSafeInteger):[];
          const total=Number.isSafeInteger(value[totalField])?value[totalField]:events.length;
          if(total>events.length&&(!events.length||Math.min(...events)>since))windowIntact=false;
          const n=events.filter(t=>t>since&&t<=now).length;
          if(kind==='join')observedJoins+=n;else observedDepartures+=n;
        }
      }
      result.observedJoins24h=observedJoins;
      result.observedDepartures24h=observedDepartures;
      result.movement24hComplete=windowIntact&&discordCoverageSince!==null&&discordCoverageSince<=since;
      const observed=docs.find(d=>d.key===key)?.value||{};
      const joins=Array.isArray(observed.joinTimes)?observed.joinTimes.filter(Number.isSafeInteger):[];
      const departures=Array.isArray(observed.departureTimes)?observed.departureTimes.filter(Number.isSafeInteger):[];
      const joinTotal=Number.isSafeInteger(observed.joinTotal)?observed.joinTotal:joins.length;
      const departureTotal=Number.isSafeInteger(observed.departureTotal)?observed.departureTotal:departures.length;
      // Persisted civil-day totals remain available even when coverage was interrupted.
      // The separate dayComplete flag continues to distinguish observed from exhaustive counts.
      result.observedDayJoins=joinTotal;result.observedDayDepartures=departureTotal;
      if(discordCoverageSince!==null&&parisDay(discordCoverageSince)<day) {
        result.dayJoins=joinTotal;result.dayDepartures=departureTotal;result.dayComplete=true;
      } else {
        const cutoff=Date.parse(stored?.dayCheckedAt);
        const baseline=stored?.day===day&&Number.isSafeInteger(stored?.dayJoins)&&Number.isSafeInteger(stored?.dayDepartures)&&
          Number.isFinite(cutoff)&&cutoff<=now&&discordCoverageSince!==null&&cutoff>=discordCoverageSince;
        const coveredAfter= (events,total)=>total<=events.length||(events.length&&cutoff>=Math.min(...events));
        if(baseline&&coveredAfter(joins,joinTotal)&&coveredAfter(departures,departureTotal)){
          result.dayJoins=stored.dayJoins+joins.filter(t=>t>cutoff).length;
          result.dayDepartures=stored.dayDepartures+departures.filter(t=>t>cutoff).length;
          result.dayComplete=true;
        }
      }
    } catch { noteDiscordGap(); }
    return result;
  }

  async function handleFinances(req,res) {
    if(!financeEnabled){send(res,404,{error:'Not found'});return;}
    const token=req.method==='GET'?financeRead:req.method==='PUT'?financeWrite:null;
    if(!token){send(res,405,{error:'Method not allowed'});return;}
    if(!auth(req,token)){send(res,401,{error:'Unauthorized'});return;}
    if(!ready){send(res,503,{error:'Unavailable'});return;}
    try {
      if(req.method==='GET'){
        // Finance is deliberately excluded from the ordinary widget keys.
        const key=scope.prefix+'finances';
        const docs=await deps.Config.find({key:{$in:[key]}}).select({key:1,value:1,_id:0}).lean();
        const value=docs.find(d=>d.key===key)?.value;
        if(!value){send(res,404,{error:'Not found'});return;}
        send(res,200,validateFinances(value));return;
      }
      const length=req.headers['content-length'];
      if(length&&Number(length)>MAX_BODY){send(res,413,{error:'Too large'});return;}
      if(!/^application\/json(?:\s*;|$)/i.test(req.headers['content-type']||'')){send(res,415,{error:'Unsupported media type'});return;}
      const value=validateFinances(await readBody(req));
      const updated=await setFinanceIfNewer(deps.Config,scope,value);
      send(res,updated?200:409,{updated});
    }catch(e){
      if(!res.headersSent)send(res,e instanceof InputError?(e.status||400):503,{error:e instanceof InputError?'Invalid request':'Unavailable'});
    }
  }
  async function handleParcels(req,res) {
    if(!parcelEnabled){send(res,404,{error:'Not found'});return;}
    const token=req.method==='GET'?parcelRead:req.method==='PUT'?parcelWrite:null;
    if(!token){send(res,405,{error:'Method not allowed'});return;}
    if(!auth(req,token)){send(res,401,{error:'Unauthorized'});return;}
    if(!ready){send(res,503,{error:'Unavailable'});return;}
    try {
      if(req.method==='GET'){
        // Parcel data is deliberately excluded from the ordinary widget keys.
        const key=scope.prefix+'parcels';
        const docs=await deps.Config.find({key:{$in:[key]}}).select({key:1,value:1,_id:0}).lean();
        const value=docs.find(d=>d.key===key)?.value;
        if(!value){send(res,404,{error:'Not found'});return;}
        send(res,200,validateParcels(value));return;
      }
      const length=req.headers['content-length'];
      if(length&&Number(length)>MAX_BODY){send(res,413,{error:'Too large'});return;}
      if(!/^application\/json(?:\s*;|$)/i.test(req.headers['content-type']||'')){send(res,415,{error:'Unsupported media type'});return;}
      const value=validateParcels(await readBody(req));
      const updated=await setIfNewer(deps.Config,scope,'parcels',value);
      send(res,updated?200:409,{updated});
    }catch(e){
      if(!res.headersSent)send(res,e instanceof InputError?(e.status||400):503,{error:e instanceof InputError?'Invalid request':'Unavailable'});
    }
  }
  async function handle(req, res) {
    if(req.url==='/dot-widgets'&&req.headers['x-dot-widget']==='parcels'){await handleParcels(req,res);return true;}
    if(req.url==='/dot-widgets/finances'){await handleFinances(req,res);return true;}
    const detail=filmRoute(req.url);
    const preferences=req.url==='/dot-widgets/letterboxd-preferences';
    if (req.url !== '/dot-widgets' && !detail && !preferences) return false;
    if (!enabled || (preferences && scope.username!==PRIVATE_TASTE_USER)) { send(res,404,{error:'Not found'}); return true; }
    const token = req.method === 'GET' ? readToken : !detail && !preferences && req.method === 'PUT' ? writeToken : null;
    if (!token) { send(res,405,{error:'Method not allowed'}); return true; }
    if (!auth(req,token)) { send(res,401,{error:'Unauthorized'}); return true; }
    if (!ready) { send(res,503,{error:'Unavailable'}); return true; }
    try {
      if (detail) { await handleFilm(req,res); return true; }
      if (preferences) {
        const key=scope.prefix+'letterboxdPreferences';
        const docs=await deps.Config.find({key:{$in:[key]}}).select({key:1,value:1,_id:0}).lean();
        const value=docs.find(d=>d.key===key)?.value;
        if(!value){send(res,404,{error:'Not found'});return true;}
        send(res,200,value);return true;
      }
      if (req.method === 'GET') {
        const docs = await deps.Config.find({key:{$in:[...KEYS,'letterboxdRssOverlay'].map(k=>scope.prefix+k)}}).select({key:1,value:1,_id:0}).lean();
        const data = {};
        for (const key of KEYS) {
          const doc = docs.find(d=>d.key===scope.prefix+key);
          if (doc && object(doc.value)) data[key]=doc.value;
        }
        const overlay=applyRssOverlay(data.letterboxd,data.roulette,docs.find(d=>d.key===scope.prefix+'letterboxdRssOverlay')?.value);
        if(overlay)Object.assign(data,overlay);
        const discord=await discordLiveSnapshot(data.discord);
        if(discord)data.discord=discord;
        send(res,200,data);
      } else {
        const length = req.headers['content-length'];
        if ((length && Number(length) > MAX_BODY)) { send(res,413,{error:'Too large'}); return true; }
        if (!/^application\/json(?:\s*;|$)/i.test(req.headers['content-type']||'')) { send(res,415,{error:'Unsupported media type'}); return true; }
        const values = validateDotPayload(await readBody(req),Date.now(),accountLabels);
        const updated=[],ignored=[];
        for (const key of DOT_KEYS) if (Object.hasOwn(values,key)) {
          (await setIfNewer(deps.Config,scope,key,values[key]) ? updated : ignored).push(key);
        }
        send(res,200,{updated,ignored});
      }
    } catch (e) {
      // Deliberately never log request/headers/body, errors or credentials here.
      if (!res.headersSent) send(res,e instanceof InputError?(e.status||400):503,{error:e instanceof InputError?'Invalid request':'Unavailable'});
    }
    return true;
  }
  async function refresh(now = Date.now()) {
    if (!enabled || !ready || busy) return false;
    busy = true;
    try {
      if (!await claimRefresh(deps.Config, scope, now)) return false;
      return await refreshLetterboxd(deps,scope,now);
    } catch { return false; } finally { busy = false; }
  }
  async function refreshRss(now=Date.now()) {
    if(!enabled||!ready||busy)return false;
    busy=true;
    try {
      if(!await claimRefresh(deps.Config,scope,now,scope.leaseKey+'_rss',RSS_INTERVAL))return false;
      return await refreshLetterboxdRss(deps,scope,now);
    }catch{return false;}finally{busy=false;}
  }
  function start({schedule=true}={}) {
    if (!enabled || ready) return;
    ready = true;
    noteDiscordReady();
    if (!schedule) return;
    initial=setTimeout(()=>void refresh(), 5000); initial.unref?.();
    timer=setInterval(()=>void refresh(), HOUR); timer.unref?.();
    rssTimer=setInterval(()=>void refreshRss(),RSS_INTERVAL);rssTimer.unref?.();
  }
  function stop() { discordCoverageSince=null; discordGapSince=null; ready=false; if (timer)clearInterval(timer); if(initial)clearTimeout(initial); if(rssTimer)clearInterval(rssTimer); timer=initial=rssTimer=null; }
  return {enabled, handle, start, stop, refresh, refreshRss, recordDiscordEvent, noteDiscordGap, noteDiscordReady, canRecordDiscordDuringGap, discordLiveSnapshot};
}
module.exports = {createDotWidgetService, validateDotPayload, refreshLetterboxd, widgetScope, parseAccountLabels, parisDay, providerFamily, createDiscordMembershipObserver, applyRssOverlay, refreshLetterboxdRss};



