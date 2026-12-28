'use strict';
const PRIVATE_TASTE_USER = 'jegouzz';
const MAX_FILMS=1000;
const validDate=s=>{if(typeof s!=='string'||!/^\d{4}-\d{2}-\d{2}$/.test(s))return false;const n=Date.parse(s+'T00:00:00Z');return Number.isFinite(n)&&new Date(n).toISOString().slice(0,10)===s;};
function extractRssTaste({watchedDate,publishedAt,rawRating,rawLike,rawYear}){
const ms=Date.parse(publishedAt);if(!validDate(watchedDate)||!Number.isFinite(ms))return null;
const n=Number(rawRating);
const rating=typeof rawRating==='string'&&rawRating.trim()!==''&&Number.isInteger(n*2)&&n>=.5&&n<=5?n:null;
const liked=rawLike==='Yes'?true:rawLike==='No'?false:null;
const year=typeof rawYear==='string'&&/^\d{4}$/.test(rawYear)&&Number(rawYear)>=1870?Number(rawYear):null;
return {watchedDate,publishedAt:new Date(ms).toISOString(),year,rating,liked};
}
function normalized(raw,now){
if(!raw||typeof raw.slug!=='string'||! /^[a-z0-9-]{1,160}$/.test(raw.slug)||typeof raw.title!=='string'||!raw.title.trim()||raw.title.length>200||/[\u0000-\u001f\u007f]/.test(raw.title)||!validDate(raw.watchedDate)||typeof raw.publishedAt!=='string')return null;
const ms=Date.parse(raw.publishedAt);if(!Number.isFinite(ms)||ms>now+5*60000||new Date(ms).toISOString()!==raw.publishedAt)return null;
const year=raw.year===null||(Number.isInteger(raw.year)&&raw.year>=1870&&raw.year<=2100)?raw.year:null;
const rating=raw.rating===null||(Number.isFinite(raw.rating)&&Number.isInteger(raw.rating*2)&&raw.rating>=.5&&raw.rating<=5)?raw.rating:null;
const liked=typeof raw.liked==='boolean'?raw.liked:null;
if(rating===null&&liked===null)return null;
return {slug:raw.slug,title:raw.title,year,watchedDate:raw.watchedDate,publishedAt:raw.publishedAt,rating,liked};
}
function mergePrivateTaste(username,previous,rssFilms,now=Date.now()){
if(username!==PRIVATE_TASTE_USER||!Array.isArray(rssFilms))return {films:[],changed:false};
const order=(a,b)=>b.publishedAt.localeCompare(a.publishedAt)||a.slug.localeCompare(b.slug);
const old=Array.isArray(previous)?previous.map(x=>normalized(x,now)).filter(Boolean).sort(order).slice(0,MAX_FILMS):[];
const bySlug=new Map(old.map(x=>[x.slug,x]));
for(const film of rssFilms){if(!film?.taste)continue;const candidate=normalized({...film.taste,slug:film.slug,title:film.title},now);if(!candidate)continue;const before=bySlug.get(candidate.slug);if(!before||candidate.publishedAt>=before.publishedAt)bySlug.set(candidate.slug,candidate);}
const films=[...bySlug.values()].sort(order).slice(0,MAX_FILMS);return {films,changed:films.length>0&&JSON.stringify(films)!==JSON.stringify(old)};
}
module.exports={PRIVATE_TASTE_USER,extractRssTaste,mergePrivateTaste};
