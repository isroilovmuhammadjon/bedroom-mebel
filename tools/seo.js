/* Rebuilds what search engines and link previews read, from the PRODUCTS list in index.html:
   - m/<id>.html: one small page per product (its own title, text and real photo for the link preview),
     which sends the visitor straight on to the site with that product open;
   - the product list (JSON-LD) and the no-script catalog inside index.html;
   - sitemap.xml.
   Run after changing PRODUCTS:  node tools/seo.js   */
const fs=require('fs'),path=require('path');
const root=path.join(__dirname,'..'),BASE='https://isroilovmuhammadjon.github.io/bedroom-mebel/';
let html=fs.readFileSync(path.join(root,'index.html'),'utf8');
const a=html.indexOf('const PRODUCTS = ['),b=html.indexOf('\n];',a);
const PRODUCTS=eval(html.slice(a+'const PRODUCTS = '.length,b+2));
const live=PRODUCTS.filter(p=>!p.demo);
const esc=s=>String(s).replace(/&/g,'&amp;').replace(/</g,'&lt;').replace(/>/g,'&gt;').replace(/"/g,'&quot;');
const CAT={bed:'Karavot',nightstand:'Tumbochka',wardrobe:'Shkaf',dresser:'Trilyaj',desk:'Parta'};
const size=(p,s)=>p.cat==='bed'?`${s.w}×${s.l}`:`${s.w}×${s.d}×${s.h}`;
const sizes=p=>p.sizes.map(s=>size(p,s)).join(', ')+' sm';
const text=p=>`${p.desc&&p.desc.uz?p.desc.uz+' ':''}O‘lchamlari: ${sizes(p)}. Buyurtma asosida o‘z ustaxonamizda yasaymiz, yetkazib berish va o‘rnatish bepul.`;
const img=p=>BASE+(p.ref?`img/${p.ref}.jpg`:'img/og.jpg');

fs.mkdirSync(path.join(root,'m'),{recursive:true});
for(const f of fs.readdirSync(path.join(root,'m')))if(f.endsWith('.html'))fs.unlinkSync(path.join(root,'m',f));
for(const p of live){
  const url=BASE+'m/'+p.id+'.html',to='../?p='+encodeURIComponent(p.id),name=p.name.uz,d=text(p);
  const ld={'@context':'https://schema.org','@type':'Product',name,description:d,image:img(p),category:CAT[p.cat]||p.cat,brand:{'@type':'Brand',name:'Bedroom Mebel'},url};
  fs.writeFileSync(path.join(root,'m',p.id+'.html'),`<!doctype html><html lang="uz"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1">
<title>${esc(name)} — Bedroom Mebel</title>
<meta name="description" content="${esc(d)}">
<link rel="canonical" href="${url}">
<link rel="icon" href="../favicon.png" type="image/png">
<meta name="theme-color" content="#0C0B0A">
<meta property="og:type" content="product">
<meta property="og:site_name" content="Bedroom Mebel">
<meta property="og:locale" content="uz_UZ">
<meta property="og:url" content="${url}">
<meta property="og:title" content="${esc(name)} — Bedroom Mebel">
<meta property="og:description" content="${esc(d)}">
<meta property="og:image" content="${img(p)}">
<meta name="twitter:card" content="summary_large_image">
<script type="application/ld+json">${JSON.stringify(ld).replace(/</g,'\\u003c')}</script>
<meta http-equiv="refresh" content="0;url=${to}">
<script>location.replace(${JSON.stringify(to)});</script>
<style>body{margin:0;padding:32px 20px;background:#0C0B0A;color:#F4EDDE;font:17px/1.6 system-ui,sans-serif;text-align:center}h1{font:400 30px/1.2 Georgia,serif;margin:18px 0 10px}p{max-width:46ch;margin:0 auto 18px;color:#D8CFBD}img{max-width:min(100%,360px);border-radius:14px}a{display:inline-block;padding:14px 24px;border-radius:999px;background:#C9A45C;color:#16110A;text-decoration:none;font-weight:600}</style>
</head><body>
${p.ref?`<img src="../img/thumb/${p.ref}.webp" alt="${esc(name)}" width="600" height="800">`:''}
<h1>${esc(name)}</h1>
<p>${esc(d)}</p>
<a href="${to}">3D da ko‘rish</a>
</body></html>
`);
}

/* product list for search engines + a plain catalog for readers without scripts */
const list={'@context':'https://schema.org','@type':'ItemList',name:'Bedroom Mebel katalogi',numberOfItems:live.length,itemListElement:live.map((p,i)=>({'@type':'ListItem',position:i+1,url:BASE+'m/'+p.id+'.html',name:p.name.uz,image:img(p)}))};
const block=`<!--seo:start--><script type="application/ld+json">${JSON.stringify(list).replace(/</g,'\\u003c')}</script>
<noscript><div style="padding:24px;max-width:70ch;margin:auto"><h1>Bedroom Mebel: yotoqxona mebellari</h1><p>Karavot, shkaf, tumbochka, trilyaj va partalarni buyurtma asosida o‘z ustaxonamizda yasaymiz. Telefon: +998 99 723 77 07. Telegram: t.me/bedroom_mebel.</p><ul>${live.map(p=>`<li><a href="m/${p.id}.html">${esc(p.name.uz)}</a>: ${esc(sizes(p))}</li>`).join('')}</ul></div></noscript><!--seo:end-->`;
if(/<!--seo:start-->[\s\S]*?<!--seo:end-->/.test(html))html=html.replace(/<!--seo:start-->[\s\S]*?<!--seo:end-->/,()=>block);
else html=html.replace('<header class="top" id="top">',()=>block+'\n<header class="top" id="top">');
fs.writeFileSync(path.join(root,'index.html'),html);

const today=new Date().toISOString().slice(0,10);
fs.writeFileSync(path.join(root,'sitemap.xml'),`<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
  <url><loc>${BASE}</loc><lastmod>${today}</lastmod><changefreq>weekly</changefreq><priority>1.0</priority></url>
</urlset>
`);
console.log('products:',live.length,'pages in m/:',fs.readdirSync(path.join(root,'m')).length);
