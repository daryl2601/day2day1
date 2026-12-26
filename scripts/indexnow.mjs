// Tells Bing, Yandex, Naver and other IndexNow engines about every URL in the live sitemap.
const key = '27c89c5de776cbe49016223a7c9d8119';
const host = 'day2day.fun';
const txt = await (await fetch('https://day2day.fun/sitemap.xml')).text();
const urlList = [...txt.matchAll(/<loc>([^<]+)<\/loc>/g)].map((m) => m[1]);
const res = await fetch('https://api.indexnow.org/indexnow', {
  method: 'POST',
  headers: { 'content-type': 'application/json; charset=utf-8' },
  body: JSON.stringify({ host, key, keyLocation: `https://${host}/${key}.txt`, urlList }),
});
console.log('IndexNow', res.status, urlList.length, 'urls');
