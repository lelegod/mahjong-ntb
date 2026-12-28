import os,re,collections
from playwright.sync_api import sync_playwright
R,G,B,K='#c8202f','#14804a','#1d3f8f','#1c1c1c'
CN='一二三四伍六七八九'
def pip(x,y,c,r): return f'<circle cx="{x}" cy="{y}" r="{r}" fill="{c}"/><circle cx="{x}" cy="{y}" r="{r*.62}" fill="none" stroke="#fff" stroke-width="1.1"/>'
def st(x,y,c,h=17): return f'<rect x="{x-2.3}" y="{y-h/2}" width="4.6" height="{h}" rx="2.2" fill="{c}"/><path d="M{x-2.3} {y}h4.6" stroke="#fff" stroke-width="1"/>'
L,M,Q=14,25,36
P={1:[(M,42,R,13)],2:[(M,29,B,8),(M,55,G,8)],3:[(L,26,B,7),(M,42,R,7),(Q,58,G,7)],
4:[(16,29,B,7.5),(34,29,G,7.5),(16,55,G,7.5),(34,55,B,7.5)],5:[(L,27,B,6.8),(Q,27,G,6.8),(M,42,R,6.8),(L,57,G,6.8),(Q,57,B,6.8)],
6:[(x,y,c,6.5) for y,c in((26,G),(43,R),(59,R)) for x in(17,33)],
7:[(12,22,G,5.6),(M,27,G,5.6),(38,32,G,5.6)]+[(x,y,R,5.6) for y in(47,61) for x in(18,32)],
8:[(x,y,B,5.4) for y in(22,35,48,61) for x in(18,32)],9:[(x,y,c,5.5) for y,c in((25,G),(42,R),(59,B)) for x in(12,25,38)]}
S={2:[(M,31,G),(M,53,G)],3:[(M,31,G),(16,53,G),(34,53,G)],4:[(16,31,G),(34,31,B),(16,53,B),(34,53,G)],
5:[(L,31,G),(Q,31,B),(M,42,R),(L,53,B),(Q,53,G)],6:[(x,y,c) for y,c in((31,G),(53,B)) for x in(13,25,37)],
7:[(M,24,R)]+[(x,y,c) for y,c in((42,G),(59,B)) for x in(13,25,37)],8:[(x,y,c) for y,c in((31,G),(53,B)) for x in(10,20,30,40)],
9:[(x,y,c) for y in(24,42,60) for x,c in((13,G),(25,R),(37,B))]}
BIRD=f'<path d="M12 60C20 56 20 46 22 38C24 30 30 27 34 31C40 37 36 50 26 52L18 64Z" fill="{G}"/><circle cx="33" cy="26" r="6" fill="{R}"/><path d="M38 24l7 2l-7 3z" fill="#d99a1c"/><circle cx="34.5" cy="25" r="1.3" fill="#fff"/><path d="M27 51v13M31 49v15" stroke="{R}" stroke-width="1.8"/><path d="M24 40c5-2 8 1 9 5" stroke="#fff" stroke-width="1.6" fill="none"/>'
def T(s,x,y,z,c,f='cjk'): return f'<text x="{x}" y="{y}" font-size="{z}" fill="{c}" text-anchor="middle" class="{f}">{s}</text>'
H={'E':('東',K,'Timur'),'S':('南',K,'Selatan'),'W':('西',K,'Barat'),'N':('北',K,'Utara'),'C':('中',R,'Merah'),'F':('發',G,'Hijau')}
def tile(t):
  j=t[0]=='J'; b=''
  if j:
    b=T('★',25,34,24,'#b87a00')+T('JOKER',25,48,10.5,'#7a5000','lat')+(T('= '+t[1:],25,62,11,'#7a5000','lat') if t[1:] else '')
  elif t[0] in H: c,k,n=H[t[0]]; b=T(c,25,45,34,k)+T(n,25,63,10,'#555','lat')
  elif t=='P': b=f'<rect x="11" y="12" width="28" height="37" rx="3" fill="none" stroke="{B}" stroke-width="3"/>'+T('Putih',25,63,10,'#555','lat')
  elif t[0]=='f': n=int(t[2]);r=t[1]=='r'; b=T(('春夏秋冬' if r else '梅蘭菊竹')[n-1],25,46,30,R if r else K)+T(n,42,15,12,R if r else K,'lat')
  else:
    n,s=int(t[0]),t[1]; b=T(n,43,13,11,'#666','lat')
    if s=='m': b+=T(CN[n-1],22,31,24,K)+T('萬',25,61,28,R)
    elif s=='p': b+=''.join(pip(*q) for q in P[n])
    else: b+=BIRD if n==1 else ''.join(st(*q) for q in S[n])
  return f'<svg class="t" viewBox="0 0 50 72"><rect x="1" y="3" width="48" height="68" rx="6" fill="{G}"/><rect x="1" y="1" width="48" height="66.5" rx="6" fill="{"#fff3cf" if j else "#fff"}" stroke="{"#c98a00" if j else "#a9aba6"}" stroke-width="{2 if j else 1}"/>{b}</svg>'
def parse(g):
  if re.fullmatch(r'\d+[mps]',g): return [c+g[-1] for c in g[:-1]]
  return g.split(',') if ',' in g else [g]
def hand(s,n=14):
  gs=[parse(g) for g in s.split()]; a=[t for g in gs for t in g]
  assert len(a)==n,(s,len(a)); assert max(collections.Counter(t for t in a if t[0]!='J').values(),default=0)<=4,s
  return f'<div class="h" style="column-gap:{1.5 if len(gs)>5 else 2.2}mm">'+''.join('<span class="g">'+''.join(map(tile,g))+'</span>' for g in gs)+'</div>'
w=lambda c,n=3:','.join([c]*n)
D=[("Kecil: sering muncul",[
(1,'4 Deret Urut','2','Empat deret. Tidak boleh ada surat, angin meja, atau angin kursi Anda.',[('234m 567p 345s 678s 88p',[('4 Deret Urut',2),('Tanpa joker',2),('Pasangan 8',1)])],''),
(2,'4 Trio','3','Empat trio. Kuartet juga dihitung sebagai trio. Pasangan bebas.',[('444m 777p 333s 999s 55p',[('4 Trio',3),('Tanpa joker',2)]),('111m 666p '+w('C')+' 888s 22m',[('4 Trio',3),('Trio merah',2),('Pasangan 2',1),('Tanpa joker',2)])],''),
(3,'Setengah Seragam','3','Semua set dan pasangan harus dari <b>satu motif angka, angin, atau surat</b>. Motif angka kedua tidak boleh ada. Deret (CHI) dan trio (PONG) boleh dicampur.',[('123m 456m 888m '+w('F')+' '+w('E',2),[('Setengah Seragam',3),('Trio hijau',1),('Tanpa joker',2)]),('123m 456m 888m 234m '+w('E',2),[('Setengah Seragam',3),('Tanpa joker',2)]),('111m 555m 888m '+w('C')+' '+w('W',2),[('Setengah Seragam',3),('4 Trio',3),('Trio merah',2),('Tanpa joker',2)])],'WRONG'),
(4,'Urutan Lengkap','3','123 + 456 + 789 dalam satu motif. Kelompok keempat dan pasangan <b>benar-benar bebas</b>: motif apa pun, angin, atau surat.',[('123m 456m 789m 555s '+w('E',2),[('Urutan Lengkap',3),('Tanpa joker',2)]),('123p 456p 789p 333p 66p',[('Urutan Lengkap',3),('Seragam Lengkap',25)])],'Contoh kedua: semua ubin satu motif, jadi nilainya melonjak.'),
(5,'Campuran Terminal','3','Hanya angka 1 dan/atau 9, ditambah angin dan/atau surat.',[('111p 999s 999m '+w('N')+' '+w('S',2),[('Campuran Terminal',3),('4 Trio',3),('Tanpa joker',2)])],'Trio Utara tambah +1 kalau Anda duduk di Utara.'),
(6,'Tiga Surat Kecil','3','Dua trio surat, dan surat ketiga jadi pasangan.',[(w('C')+' '+w('F')+' 234m 678p P,P',[('Tiga Surat Kecil',3),('Trio merah',2),('Trio hijau',1),('Tanpa joker',2)])],'')]),
("Besar: layak dikejar",[
(7,'Tujuh Pasangan','10 / 20','Tujuh pasang. Dua pasang yang sama juga boleh, asal belum dijadikan kuartet.',[('22m 55m 33p 77p 44s 99s '+w('E',2),[('7 Pasangan tanpa joker',20),('Tangan tertutup',1)]),('22m 5m,J5萬 33p 77p 44s 99s '+w('E',2),[('7 Pasangan dengan joker',10),('1 joker',1),('Tangan tertutup',1)])],'Jangan PONG atau CHI. Pasangan hanya bisa diambil dari buangan untuk HU.'),
(8,'Seragam Lengkap','15 / 25','Semua ubin satu motif. Tidak ada angin atau surat.',[('123m 456m 777m 888m 22m',[('Seragam tanpa joker',25),('Pasangan 2',1)]),('111s 234s 5s,J6,7s 888s 99s',[('Seragam dengan joker',15),('1 joker',1)])],'')]),
("Sangat besar: langka",[
(9,'Tiga Surat Besar','20 / 30','Trio merah, hijau, dan putih. Sisanya bebas.',[(w('C')+' '+w('F')+' '+w('P')+' 456p 99m',[('Tiga Surat Besar',30)])],'Poin tiap trio surat tidak dihitung lagi.'),
(10,'Semua Angin/Surat','20 / 30','Hanya angin dan/atau surat, tanpa angka.',[(w('E')+' '+w('S')+' '+w('W')+' '+w('C')+' P,P',[('Semua Angin/Surat',30)])],'Poin 4 Trio, trio surat, dan trio angin tidak dihitung lagi.'),
(11,'Semua Terminal','20 / 30','Hanya angka 1 dan/atau 9.',[('111m 999m 111p 999p 11s',[('Semua Terminal',30),('4 Trio',3)])],''),
(12,'Empat Angin Kecil','25 / 35','Tiga trio angin, dan angin keempat jadi pasangan. Kelompok sisanya bebas.',[(w('E')+' '+w('S')+' '+w('W')+' 345m '+w('N',2),[('Empat Angin Kecil',35),('Setengah Seragam',3)])],''),
(13,'Empat Angin Besar','30 / 40','Empat trio angin. Pasangan bebas.',[(w('E')+' '+w('S')+' '+w('W')+' '+w('N')+' 55p',[('Empat Angin Besar',40),('Setengah Seragam',3)])],''),
(14,'13 Pusaka','30 / 40','Semua angka 1 dan 9, empat angin, tiga surat, dan satu kembarannya.',[('19m 19p 19s E,S,W,N C,F,P,P',[('13 Pusaka',40),('Tangan tertutup',1)])],''),
(15,'9 Pintu','30 / 40','111 + 2345678 + 999 satu motif, ditambah satu ubin motif itu. Wajib tertutup.',[('111m 2345678m 999m 5m',[('9 Pintu',40),('Tangan tertutup',1)])],'Seragam Lengkap tidak dihitung lagi.'),
(16,'Semua Kuartet','40 / 50','Empat kuartet dan satu pasangan (18 ubin).',[('2222m 7777p 4444s 9999s 66p',[('Semua Kuartet',50)])],'Tiap kuartet juga memberi skor langsung: +6 tertutup, +3 terbuka.')]),
("Menang langsung tanpa susunan",[
(29,'4 Joker','10','Punya keempat joker. Ubin lainnya bebas.',[('J,J,J,J',[('4 Joker',10)])],''),
(34,'8 Bunga Lengkap','10','Punya kedelapan bunga. Ubin lainnya bebas.',[('fr1,fr2,fr3,fr4 fb1,fb2,fb3,fb4',[('8 Bunga',10)])],'')])]
o=''
for i,(t,hs) in enumerate(D):
  first=True
  for n,name,p,d,ex,note in hs:
    x=''
    for s,pts in ex:
      tot=sum(v for _,v in pts); N={16:18,29:4,34:8}.get(n,14)
      sc='' if n in(29,34) else f' <span class="hu">HU: {tot} × 6 = {tot*6}</span>'
      x+=hand(s,N)+f'<p class="c">{" + ".join(f"{a} (+{v})" for a,v in pts)} = <b>{tot} poin</b>{sc}</p>'
    if note=='WRONG':
      x+='<p style="margin-top:3mm;color:#c8202f"><b>✕ Bukan Setengah Seragam</b></p>'+hand('123m 456m 888m '+w('F')+' 55p')+'<p class="c">Pasangan 5 koin adalah motif angka kedua, jadi +3 tidak dihitung.</p>'
      note='Kalau semuanya satu motif tanpa angin atau surat, naik menjadi Seragam Lengkap.'
    o+=(f'<div class="k">'+(f'<h2>{t}</h2>' if first else '')+f'<section><div class="r"><h3>{name}</h3><b class="p">{p} poin</b></div><p>{d}</p>{x}{f"<p class=n>{note}</p>" if note else ""}</section></div>'); first=False
# Extra points: (group, note, [(name, points, explanation, [example tiles], caption)])
X=[("Cara menang","Pakai satu baris saja, yang cocok dengan cara Anda menang.",[
('ZI-MO','+1','Ubin kemenangan diambil sendiri dari dinding, tetapi sudah pernah CHI, PONG, atau KANG dari buangan.','',''),
('Tangan tertutup','+1','Menang HU dari buangan, tetapi sebelumnya tidak pernah mengambil buangan.','',''),
('Seluruhnya dari dinding','+3','Tangan tertutup dan ZI-MO. Menggantikan dua poin di atas, jadi bukan 1 + 1 + 3.','','')]),
("Trio surat dan angin","Kuartet dihitung sama seperti trio. Pasangan saja tidak dapat poin.",[
('Trio merah','+2','',w('C'),''),('Trio hijau','+1','',w('F'),''),('Trio putih','+1','',w('P'),''),
('Trio angin meja','+1','Timur di permainan 1 sampai 4, Selatan di permainan 5 sampai 8.',w('E'),'Permainan ke-2, trio Timur = +1'),
('Trio angin kursi','+1','Angin tempat duduk Anda. Bisa ditambah dengan angin meja.',w('E'),'Permainan ke-2 dan Anda duduk di Timur = 1 + 1 = +2')]),
("Pasangan","Tidak berlaku di Tujuh Pasangan.",[
('Pasangan 2 atau 8','+1','Motif apa pun.','22m 88p 88s','Salah satu saja sebagai pasangan = +1')]),
("Joker","Dua joker sebagai pasangan atau tiga joker sebagai trio menggantikan +1 per joker.",[
('Tanpa joker','+2','Tidak ada joker di tangan menang. Untuk tangan besar, nilai “tanpa joker” sudah termasuk ini.','',''),
('Tiap joker','+1','Joker dipakai untuk melengkapi kelompok.','3m,J4萬,5m 7p,7p,J7','Dua joker di kelompok berbeda = +2'),
('2 joker jadi pasangan','+10','Dua joker menjadi pasangan (mata).','J,J','+10, bukan 10 + 2'),
('3 joker jadi trio','+20','Tiga joker menjadi satu trio.','J,J,J','+20, bukan 20 + 3')]),
("Bunga","Nomor kursi: Timur 1, Selatan 2, Barat 3, Utara 4.",[
('Tiap bunga merah','+1','','fr2,fr3','Dua bunga merah, duduk di Timur = +2'),
('Bunga nomor kursi','+1','Merah atau hitam, asal nomornya sama dengan kursi Anda.','fb1 fr1','Duduk di Timur: hitam 1 = +1, merah 1 = 1 + 1 = +2'),
('4 bunga hitam','+3','Menggantikan poin nomor kursi dari bunga hitam.','fb1,fb2,fb3,fb4',''),
('4 bunga merah','+7','Menggantikan +1 per bunga merah dan nomor kursinya.','fr1,fr2,fr3,fr4',''),
('Tanpa bunga, surat, dan angin','+2','Ketiganya harus terpenuhi: tidak pernah dapat bunga, dan tidak ada surat maupun angin di tangan menang.','123m 456p 789s 555m 33p','Tanpa bunga = +2')])]
def ex(s): return '<div class="h">'+''.join('<span class="g">'+''.join(map(tile,parse(g)))+'</span>' for g in s.split())+'</div>' if s else ''
xo=''
for i,(t,note,rows) in enumerate(X):
  xo+=f'<div class="x">'+('<h2>Poin tambahan</h2><p style="margin-bottom:3mm">Ditambahkan ke poin susunan. Semua bisa dijumlahkan, kecuali yang tertulis menggantikan.</p>' if i==0 else '')
  xo+=f'<h3 class="xh">{t}</h3><p class="n">{note}</p>'+''.join(f'<div class="xr"><div class="r"><b>{n}</b><b class="p">{p}</b></div>{f"<p>{d}</p>" if d else ""}{ex(e)}{f"<p class=c>{c}</p>" if c else ""}</div>' for n,p,d,e,c in rows)+'</div>'
def total(title,s,pts,m,extra=''):
  t=sum(v for _,v in pts); return f'<div class="k"><section><h3>{title}</h3>{hand(s)}{extra}'+''.join(f'<div class="r sm"><span>{a}</span><span>+{v}</span></div>' for a,v in pts)+f'<div class="r tot"><b>{t} poin</b><b>{"ZI-MO" if m==8 else "HU"}: {t} × {m} = {t*m}</b></div></section></div>'
xo+='<div class="k" style="margin-bottom:0"><h2>Contoh hitungan lengkap</h2></div>'+total('Tanpa bunga, ZI-MO, belum pernah ambil buangan','234m 567p 345s 678s 88p',[('4 Deret Urut',2),('Seluruhnya dari dinding',3),('Tanpa joker',2),('Pasangan 8',1),('Tanpa bunga, surat, dan angin',2)],8)
xo+=total('Duduk di Timur, sudah PONG, menang HU','444m 777p '+w('C')+' 999s 55p',[('4 Trio',3),('Trio merah',2),('Tanpa joker',2),('Bunga merah',1),('Bunga nomor kursi',1)],6,'<p class="c">Bunga yang didapat:</p>'+ex('fr1'))
xo+='<div class="k"><section><h3>Kuartet: skor langsung, bukan poin</h3><p>Dicatat walaupun tidak menang, dan tidak dikali 6 atau 8.</p><div class="r sm"><span>Kuartet tertutup (semua dari dinding)</span><span>+6 skor</span></div><div class="r sm"><span>Kuartet terbuka (dari buangan atau PONG)</span><span>+3 skor</span></div></section></div>'
key=''.join(f'<div class="ky"><b>{a}</b>{"".join(tile(t) for t in ts)}</div>' for a,ts in [('Aksara',parse('123456789m')),('Koin',parse('123456789p')),('Bambu',parse('123456789s')),('Angin',list('ESWN')),('Surat',list('CFP')),('Joker',['J'])])
html=f'''<html lang="id"><title>Tangan Menang Majiang ORAMA 108</title><style>
@page{{size:A5;margin:10mm 9mm 12mm}}*{{box-sizing:border-box}}body{{margin:0;font:10pt/1.4 Inter,"Noto Sans CJK SC";color:#1c1c1c}}
.cjk{{font-family:"Noto Serif CJK TC";font-weight:700}}.lat{{font-family:Inter;font-weight:600}}
h1{{font-size:20pt;line-height:1.15;margin:0 0 2mm}}h2{{font-size:14pt;margin:0 0 3mm;color:{G}}}h3{{font-size:12pt;margin:0}}p{{margin:1mm 0}}
.k{{break-inside:avoid;margin-bottom:5mm}}section{{border-top:1px solid #bbb;padding-top:2.5mm}}.r{{display:flex;justify-content:space-between;align-items:baseline}}.p{{color:{R};font-size:11pt}}
.h{{display:flex;flex-wrap:wrap;gap:1.5mm 2.2mm;margin:2.5mm 0 1mm}}.g{{display:flex;gap:.3mm}}.t{{width:8.3mm;display:block}}
.c{{font-size:9pt}}.hu{{white-space:nowrap;color:#555;margin-left:2mm}}.n{{font-size:9pt;color:#555}}.ky{{display:flex;align-items:center;gap:.6mm;margin:1.6mm 0}}.ky b{{width:17mm}}li{{margin:1mm 0}}ul{{padding-left:5mm;margin:2mm 0}}
.x{{margin-bottom:4mm}}.x:first-of-type{{break-before:page}}.xh{{color:{G};margin-top:2mm;break-after:avoid}}.xh+p{{break-after:avoid}}.xr{{break-inside:avoid;border-top:1px solid #ccc;padding:1.6mm 0}}.xr p{{margin:.5mm 0}}.xr .h{{margin:1.3mm 0 .5mm}}.sm{{font-size:9.5pt;padding:.6mm 0;border-bottom:1px solid #e3e3e3}}.tot{{padding-top:1.5mm}}.br{{break-after:page}}</style><div class="br"><h1>Tangan Menang Majiang ORAMA 108</h1><p>Semua susunan menang, poin tambahan, contoh ubin, dan hitungannya.</p>
<h2 style="margin-top:5mm">Kenali ubinnya</h2>{key}<h2 style="margin-top:5mm">Cara membaca</h2><ul>
<li>Bentuk umum: <b>4 kelompok + 1 pasangan</b> = 14 ubin.</li><li>Poin seperti <b>15 / 25</b> berarti dengan joker / tanpa joker.</li>
<li>Skor: menang dari buangan (HU) = poin × 6. Ambil sendiri (ZI-MO) = poin × 8.</li>
<li>Hitungan contoh memakai HU dan belum termasuk bunga, angin meja/kursi, atau poin “tanpa bunga, surat, dan angin”. Tangan tertutup hanya dihitung pada tangan yang pasti tertutup.</li>
<li>Tingkat lanjutan butuh minimal 5 poin untuk menang.</li></ul><p class="n">Dirangkum dari Panduan Lengkap Peraturan Poin 108 PB ORAMA, Versi 1 (November 2026), dan ringkasan Versi Kejuaraan 2026 di majiang.id. Contoh ubin disusun sendiri. Bukan dokumen resmi; keputusan wasit yang berlaku.</p></div>{o}<div>{xo}</div></html>'''
with sync_playwright() as pw:
  b=pw.chromium.launch(executable_path=next((p for p in ('/usr/bin/google-chrome','/opt/pw-browsers/chromium') if os.path.exists(p)),None)); g=b.new_page(); g.set_content(html); g.wait_for_timeout(500)
  g.pdf(path='Tangan Menang Majiang ORAMA 108.pdf',prefer_css_page_size=True,print_background=True,display_header_footer=True,header_template='<i></i>',footer_template='<div style="font-size:8px;width:100%;text-align:center;color:#666"><span class="pageNumber"></span> / <span class="totalPages"></span></div>'); b.close()
