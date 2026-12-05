import re,base64,urllib.parse,sys,os
d=os.path.dirname(os.path.abspath(__file__))
r=lambda f:open(os.path.join(d,f),encoding='utf8').read()
h=r('index.html')
for f in ['coa.js','audit.js','analisis.js','fitur.js','app.js','visual.js','insight.js','akuntansi.js']:
    js=r(f).replace('</script>','<\\/script>')
    h=h.replace(f'<script src="{f}"></script>','<script>\n'+js+'\n</script>')
svg=r('icon.svg')
fav='data:image/svg+xml,'+urllib.parse.quote(svg.replace('\n',''))
b64=lambda f:base64.b64encode(open(os.path.join(d,f),'rb').read()).decode()
p192='data:image/png;base64,'+b64('icon-192.png');p512='data:image/png;base64,'+b64('icon-512.png')
h=h.replace('<link rel="apple-touch-icon" href="icon-192.png">',f'<link rel="apple-touch-icon" href="{p192}">')
h=h.replace('<link rel="icon" href="icon.svg">',f'<link rel="icon" type="image/svg+xml" href="{fav}">')
h=h.replace('<link rel="manifest" href="manifest.webmanifest">','')
boot='''<script>/* manifest dibuat saat berjalan agar satu file HTML tetap bisa dipasang sebagai aplikasi */
try{var u=location.href.split('#')[0],m={name:"Catat Oy!",short_name:"Catat Oy!",description:"Pencatatan keuangan pribadi standar double-entry",start_url:u,scope:u.replace(/[^\\/]*$/,''),display:"standalone",orientation:"any",background_color:"#0f766e",theme_color:"#0f766e",icons:[{src:"%s",sizes:"192x192",type:"image/png",purpose:"any"},{src:"%s",sizes:"512x512",type:"image/png",purpose:"any"}]};
var l=document.createElement('link');l.rel='manifest';l.href=URL.createObjectURL(new Blob([JSON.stringify(m)],{type:'application/manifest+json'}));document.head.appendChild(l)}catch(e){}</script>'''%(p192,p512)
h=h.replace('</head>',boot+'</head>',1)
out=sys.argv[1] if len(sys.argv)>1 else 'catat-oy.html'
open(out,'w',encoding='utf8').write(h)
print(out,len(h))
