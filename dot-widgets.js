'use strict';
// A separate, token-protected iPhone widget endpoint. No unauthenticated data.
const { createHash, timingSafeEqual } = require('node:crypto');
const HOUR = 60 * 60 * 1000;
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
      shape(value, ['checkedAt', 'arrivals', 'departures', 'status', 'commit', 'errorSummary']);
      const errorSummary = optionalString(value.errorSummary, 200);
      if (errorSummary && /\b[^\s@]+@[^\s@]+\.[^\s@]+\b/.test(errorSummary)) bad();
      result[key] = { checkedAt: timestamp(value.checkedAt, now), arrivals: count(value.arrivals, true), departures: count(value.departures, true),
        status: optionalString(value.status, 40), commit: optionalString(value.commit, 64), errorSummary };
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
const digest = value => createHash('sha256').update(value, 'utf8').digest();
function same(a, b) { return timingSafeEqual(digest(a), digest(b)); }
function tokenValid(v) { return typeof v === 'string' && /^[A-Za-z0-9_-]{43,256}$/.test(v); }
function auth(req, token) {
  const h = typeof req.headers.authorization === 'string' ? req.headers.authorization : '';
  return h.startsWith('Bearer ') && same(h.slice(7), token);
}
function send(res, status, value) {
  res.writeHead(status, {'Content-Type':'application/json; charset=utf-8','Cache-Control':'private, no-store, max-age=0','X-Content-Type-Options':'nosniff'});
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
async function claimRefresh(Config, scope, now) {
  const start = new Date(now).toISOString();
  try {
    const r = await Config.updateOne(
      { key: scope.leaseKey, $or: [{value: {$lte: start}}, {value: {$exists: false}}] },
      { $set: {value: new Date(now + HOUR).toISOString()} }, {upsert: true}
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
// Film details are served only for a slug in the current personal roulette lists.
function boundedText(value, max) {
  return typeof value === 'string' ? value.replace(/[\u0000-\u001f\u007f]+/g,' ').trim().slice(0,max) : '';
}
function safePoster(path) {
  return typeof path === 'string' && /^\/[A-Za-z0-9._-]{1,160}\.(?:jpg|jpeg|png|webp)$/i.test(path)
    ? 'https://image.tmdb.org/t/p/w342'+path : null;
}
function safeProviderUrl(value) {
  try {
    const u=new URL(value);
    return u.protocol==='https:' && u.hostname==='www.themoviedb.org' && !u.username && !u.password ? u.href : null;
  } catch { return null; }
}
function normalizeMovie(slug, movie) {
  if (!object(movie) || !Number.isSafeInteger(movie.id) || movie.id<=0 || movie.adult===true || !boundedText(movie.title,200)) throw new Error('Film indisponible');
  const listNames=(items,max,filter=()=>true)=>Array.isArray(items)?[...new Set(items.filter(filter).map(x=>boundedText(x?.name,80)).filter(Boolean))].slice(0,max):[];
  const directors=listNames(movie.credits?.crew,3,x=>x?.job==='Director');
  const genres=listNames(movie.genres,5);
  const cast=listNames(movie.credits?.cast,5);
  const providersData=movie['watch/providers']?.results?.FR;
  const types=[['flatrate','Abonnement'],['free','Gratuit'],['ads','Gratuit avec publicité'],['rent','Location'],['buy','Achat']];
  const providers=[], unique=new Set();
  for (const [key,label] of types) {
    const list=Array.isArray(providersData?.[key])?[...providersData[key]]:[];
    list.sort((a,b)=>(Number.isFinite(a?.display_priority)?a.display_priority:9999)-(Number.isFinite(b?.display_priority)?b.display_priority:9999));
    for (const item of list) {
      const name=boundedText(item?.provider_name,80),id=Number.isSafeInteger(item?.provider_id)?'id:'+item.provider_id:'name:'+name.toLowerCase();
      if (!name || unique.has(id)) continue;
      unique.add(id);providers.push({name,type:label});
      if (providers.length===3) break;
    }
    if (providers.length===3) break;
  }
  return {slug,title:boundedText(movie.title,200),year:/^\d{4}-\d{2}-\d{2}$/.test(movie.release_date||'')?Number(movie.release_date.slice(0,4)):null,
    runtime:Number.isSafeInteger(movie.runtime)&&movie.runtime>0&&movie.runtime<3000?movie.runtime:null,
    director:directors.join(', '),directors,synopsis:boundedText(movie.overview,1200),posterUrl:safePoster(movie.poster_path),
    genres,cast,providers,providersUrl:safeProviderUrl(providersData?.link),attribution:'TMDB · disponibilités JustWatch (France)',language:'fr-FR'};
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
function createDotWidgetService(deps, env = process.env) {
  const readToken = env.DOT_WIDGET_READ_TOKEN, writeToken = env.DOT_WIDGET_WRITE_TOKEN;
  const scope=widgetScope(env);
  const accountLabels=parseAccountLabels(env.DOT_WIDGET_GMAIL_LABELS);
  const enabled = Boolean(scope && tokenValid(readToken) && tokenValid(writeToken) && !same(readToken, writeToken));
  let ready = false, busy = false, timer = null, initial = null;
  const filmCache=new Map(), filmPending=new Map(), filmAttempts=[];
  const FILM_TTL=6*HOUR, FILM_LIMIT=12, FILM_CACHE_SIZE=160;
  function cacheFilm(key,value,expires) {
    if(filmCache.has(key))filmCache.delete(key);
    filmCache.set(key,{value,expires});
    while(filmCache.size>FILM_CACHE_SIZE)filmCache.delete(filmCache.keys().next().value);
  }
  async function handleFilm(req,res) {
    const slug=filmSlug(req.url);
    // Membership is checked again even for cached metadata, so a deleted list entry is not retrievable.
    const docs=await deps.Config.find({key:{$in:[scope.prefix+'roulette']}}).select({key:1,value:1,_id:0}).lean();
    const roulette=docs.find(d=>d.key===scope.prefix+'roulette')?.value;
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
      while(filmAttempts.length&&filmAttempts[0]<=current-60000)filmAttempts.shift();
      if(filmAttempts.length>=FILM_LIMIT||filmPending.size>=2){send(res,429,{error:'Try later'});return;}
      filmAttempts.push(current);
      pending=(async()=>{
        try {
          const movie=await deps.getDetails({slug,title:film.title});
          const details=normalizeMovie(slug,movie);
          cacheFilm(key,details,Date.now()+FILM_TTL);return details;
        }catch {
          cacheFilm(key,null,Date.now()+60000);return null;
        }finally{filmPending.delete(key);}
      })();
      filmPending.set(key,pending);
    }
    const value=await pending;
    send(res,value?200:404,value||{error:'Film unavailable'});
  }
  async function handle(req, res) {
    const detail=filmRoute(req.url);
    if (req.url !== '/dot-widgets' && !detail) return false;
    if (!enabled) { send(res,404,{error:'Not found'}); return true; }
    const token = req.method === 'GET' ? readToken : !detail && req.method === 'PUT' ? writeToken : null;
    if (!token) { send(res,405,{error:'Method not allowed'}); return true; }
    if (!auth(req,token)) { send(res,401,{error:'Unauthorized'}); return true; }
    if (!ready) { send(res,503,{error:'Unavailable'}); return true; }
    try {
      if (detail) { await handleFilm(req,res); return true; }
      if (req.method === 'GET') {
        const docs = await deps.Config.find({key:{$in:KEYS.map(k=>scope.prefix+k)}}).select({key:1,value:1,_id:0}).lean();
        const data = {};
        for (const key of KEYS) {
          const doc = docs.find(d=>d.key===scope.prefix+key);
          if (doc && object(doc.value)) data[key]=doc.value;
        }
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
  function start({schedule=true}={}) {
    if (!enabled || ready) return;
    ready = true;
    if (!schedule) return;
    initial=setTimeout(()=>void refresh(), 5000); initial.unref?.();
    timer=setInterval(()=>void refresh(), HOUR); timer.unref?.();
  }
  function stop() { ready=false; if (timer)clearInterval(timer); if(initial)clearTimeout(initial); timer=initial=null; }
  return {enabled, handle, start, stop, refresh};
}
module.exports = {createDotWidgetService, validateDotPayload, refreshLetterboxd, widgetScope, parseAccountLabels};

