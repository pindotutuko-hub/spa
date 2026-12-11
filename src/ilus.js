/* Ilustrasi gambar arsitektural untuk 14 aspek bawaan (SVG digambar manual, tanpa pustaka luar).
   Gaya gambar kerja: garis tipis, dinding tebal, arsir, garis ukur, peil, arah utara, skala manusia.
   Warna mengikuti currentColor (aksen halaman) agar cocok di mode terang/gelap dan halaman mahasiswa/dosen. */
const ILUS=(()=>{
  const W=b=>`<svg viewBox="0 0 200 140" fill="none" stroke="currentColor" stroke-width="1.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${b}</svg>`;
  const F='fill="currentColor" fill-opacity=".10"';
  const T=(x,y,t,s=7)=>`<text x="${x}" y="${y}" font-size="${s}" fill="currentColor" stroke="none" font-family="Archivo,system-ui,sans-serif">${t}</text>`;
  const hatch=(x0,y0,x1,y1,step=5)=>{let d='';for(let x=x0-(y1-y0);x<x1;x+=step){const a=Math.max(x,x0),b=Math.min(x+(y1-y0),x1);if(b<=a)continue;d+=`M${a} ${y1-(a-x)}L${b} ${y1-(b-x)}`}return `<path d="${d}" stroke-width=".6"/>`};
  const north=(x,y)=>`<circle cx="${x}" cy="${y}" r="8" stroke-width=".8"/><path d="M${x} ${y-8}l4 12-4-3-4 3z" ${F}/>`+T(x-2.5,y-10,'U',6);
  const man=(x,y,h=18)=>{const k=h/18;return `<circle cx="${x}" cy="${y-h+2*k}" r="${2*k}"/><path d="M${x} ${y-h+4*k}v${8*k}M${x} ${y-h+12*k}l-${3*k} ${6*k}M${x} ${y-h+12*k}l${3*k} ${6*k}M${x-4*k} ${y-h+7*k}h${8*k}"/>`};
  const tree=(x,y,r=7)=>`<circle cx="${x}" cy="${y}" r="${r}" stroke-width=".8"/><path d="M${x-r*.6} ${y}h${r*1.2}M${x} ${y-r*.6}v${r*1.2}" stroke-width=".6"/>`;
  const lvl=(x,y,t)=>`<path d="M${x} ${y}l-4-5h8z" ${F}/><path d="M${x+5} ${y-5}h16" stroke-width=".7"/>`+T(x+6,y-7,t,6);
  return {
  /* 01 lembar sampul: bingkai gambar, kop gambar, sketsa bangunan, teks deskripsi */
  'Pendahuluan (deskripsi, dsb.)':W(`<rect x="8" y="8" width="184" height="124" stroke-width="1.6"/><rect x="13" y="13" width="174" height="114" stroke-width=".6"/>
    <path d="M130 100h57M130 100v27M130 110h57M130 119h57M160 110v17" stroke-width=".8"/>${T(133,107,'STUDIO ARSITEKTUR',4.6)}${T(134,116,'SPA · 2026/2027',5.2)}${T(163,125,'A1',6)}
    <path d="M22 30h56M22 38h50M22 46h54M22 54h40M22 62h52M22 70h46" stroke-width=".7"/>${T(22,24,'DESKRIPSI PROYEK',6.5)}
    <path d="M96 84V48l26-16 26 16v36z" ${F}/><path d="M90 52l32-24 32 24"/><path d="M104 84V64h12v20M128 58h12v12h-12zM134 58v12M128 64h12"/><path d="M84 84h76" stroke-width="1.6"/>${man(156,84,14)}`),
  /* 02 transformasi massa: kotak → dipotong → bentuk akhir, diagram aksonometri */
  'Konsep (bentuk, dsb.)':W(`<path d="M14 88l22-11 22 11-22 11z" ${F}/><path d="M14 88V60l22-11 22 11v28M36 99V71M14 60l22 11 22-11"/>
    <path d="M62 74h10m-4-4 4 4-4 4" stroke-width="1"/>
    <path d="M78 88l22-11 22 11-22 11z" ${F}/><path d="M78 88V60l11-5.5v14L100 74v25M122 88V60l-11-5.5M89 54.5l11 5.5 11-5.5M100 60v14l11-5.5V54.5" /><path d="M89 68.5l11 5.5" stroke-dasharray="2 2"/>
    <path d="M126 74h10m-4-4 4 4-4 4" stroke-width="1"/>
    <path d="M142 92l22-11 22 11-22 11z" ${F}/><path d="M142 92V70l22-24 22 24v22M164 103V57M142 70l22 11 22-11"/><path d="M150 80v8M156 84v8M172 84v8M178 80v8" stroke-width=".7"/>
    ${T(16,118,'MASSA',6)}${T(84,118,'SUBTRAKSI',6)}${T(146,118,'BENTUK AKHIR',6)}<path d="M14 30c20-14 46-14 62-2s40 10 54-4 36-10 54 4" stroke-dasharray="1 3"/>`),
  /* 03 analisis tapak: kontur, lintasan matahari, angin, kebisingan, view, arah utara */
  'Analisis tapak':W(`<path d="M30 110l12-74 112 6 20 68z" ${F} stroke-width="1.4"/>
    <path d="M40 96c30-10 60-4 120 0M44 78c30-8 60-2 110 2M48 60c28-6 60-2 104 2" stroke-width=".6" stroke-dasharray="4 2"/>${T(150,96,'+2',5)}${T(146,78,'+3',5)}
    <path d="M20 40a80 34 0 0 1 160 0" stroke-dasharray="2 3" stroke-width=".8"/><circle cx="170" cy="30" r="5" ${F}/><path d="M170 20v-4M180 30h4M177 23l3-3"/>
    <path d="M4 62h18m-5-4 5 4-5 4M4 74h14m-5-4 5 4-5 4M4 86h18m-5-4 5 4-5 4" stroke-width=".9"/>${T(4,56,'ANGIN',5)}
    <path d="M28 128h150" stroke-width="1.6"/><path d="M86 122c4 3 8 3 12 0M84 117c6 4 12 4 18 0" stroke-width=".7"/>${T(108,124,'BISING',5)}
    <path d="M96 56l-14-22M96 56l18-24" stroke-dasharray="3 2" stroke-width=".8"/><circle cx="96" cy="56" r="2" fill="currentColor"/>${T(84,30,'VIEW',5)}${north(186,64)}`),
  /* 04 program ruang: diagram gelembung berlabel, zona, hubungan langsung/tak langsung */
  'Program ruang, hubungan ruang, dsb.':W(`<rect x="8" y="10" width="92" height="120" rx="6" stroke-dasharray="3 3" stroke-width=".6"/><rect x="104" y="10" width="88" height="120" rx="6" stroke-dasharray="3 3" stroke-width=".6"/>${T(12,20,'PUBLIK',5.5)}${T(108,20,'PRIVAT',5.5)}
    <circle cx="44" cy="44" r="20" ${F}/>${T(30,46,'R. TAMU',6)}<circle cx="60" cy="98" r="17" ${F}/>${T(48,100,'DAPUR',6)}<circle cx="18" cy="84" r="9" ${F}/>${T(10,86,'TERAS',4.5)}
    <circle cx="144" cy="46" r="21" ${F}/>${T(130,48,'K. TIDUR',6)}<circle cx="160" cy="104" r="13" ${F}/>${T(153,106,'KM',6)}<circle cx="114" cy="88" r="12" ${F}/>${T(106,90,'R. KLRG',4.8)}
    <path d="M64 44h59M52 62l4 19M27 79l10-18M77 96h25M126 82l8-16M126 92l21 9" stroke-width="1.4"/><path d="M73 88l29-34" stroke-dasharray="3 3" stroke-width=".8"/>`),
  /* 05 site plan: batas lahan, GSB, atap berarsir, jalan, parkir, pohon, utara, skala */
  'Site plan':W(`<path d="M14 12h150v92H14z" stroke-dasharray="8 3 2 3"/><path d="M26 24h126v68H26z" stroke-dasharray="2 3" stroke-width=".6"/>${T(28,21,'GSB',5)}
    <path d="M50 34h66v44H50z" ${F} stroke-width="1.6"/>${hatch(50,34,116,78,6)}<path d="M50 34l33 22 33-22M50 78l33-22 33 22" stroke-width=".7"/>
    <path d="M118 62h30v24h-30z" stroke-width=".8"/><path d="M128 62v24M138 62v24" stroke-width=".6"/>${T(120,94,'PARKIR',5)}
    <path d="M2 112h196M2 132h196" stroke-width="1.4"/><path d="M2 122h196" stroke-dasharray="8 6" stroke-width=".6"/><path d="M90 104v8M100 104v8"/>
    ${tree(32,46)}${tree(32,80,6)}${tree(140,40,8)}${north(182,34)}<path d="M150 6h24M150 4v4M162 4v4M174 4v4" stroke-width=".8"/>${T(176,8,'1:500',5)}`),
  /* 06 layout plan: denah lantai dasar berdinding tebal + perkerasan, taman, pagar */
  'Layout plan':W(`<path d="M44 20h96v70H44z" stroke-width="3.2"/><path d="M44 56h38M82 20v70M110 56h30M110 56v34" stroke-width="2"/>
    <path d="M64 56a12 12 0 0 1 12-12" stroke-width=".7"/><path d="M64 56v-12" stroke-width=".7"/><path d="M110 70a10 10 0 0 0 10 10" stroke-width=".7"/>
    <path d="M100 20v-3M120 20v-3M100 17h20" stroke-width=".7"/><rect x="52" y="26" width="20" height="14" ${F} stroke-width=".7"/><path d="M118 26h16v22h-16z" ${F} stroke-width=".7"/><path d="M118 32h16" stroke-width=".6"/>
    <path d="M86 90v22h20V90" stroke-width=".8"/><path d="M86 98h20M86 106h20M96 90v22" stroke-width=".5"/>
    <path d="M6 118h188" stroke-dasharray="6 3"/>${tree(20,36,8)}${tree(20,70,7)}${tree(166,34,9)}${tree(168,76,7)}<path d="M150 98h28v14h-28z" stroke-width=".8"/>${T(152,108,'CARPORT',5)}${north(186,124)}`),
  /* 07 denah parsial: dinding berarsir, pintu, jendela, rantai ukuran, as kolom */
  'Denah parsial':W(`<path d="M30 24h110v8H30zM30 24h8v78h-8zM132 24h8v78h-8z" ${F} stroke-width="1.4"/>${hatch(30,24,140,32,4)}
    <path d="M38 94h40M100 94h40" stroke-width="2.4"/><path d="M78 94a22 22 0 0 1 22-22M78 94V72" stroke-width=".8"/>
    <path d="M60 24v8M90 24v8M60 28h30" stroke-width=".7"/><rect x="104" y="40" width="22" height="30" rx="2" ${F} stroke-width=".7"/><path d="M104 46h22" stroke-width=".6"/>
    <path d="M30 114h110M30 110v8M78 110v8M100 110v8M140 110v8" stroke-width=".7"/>${T(48,124,'1.200',5.5)}${T(82,124,'900',5.5)}${T(112,124,'1.200',5.5)}
    <circle cx="34" cy="10" r="5" stroke-width=".8"/>${T(31.5,12.5,'A',6)}<circle cx="136" cy="10" r="5" stroke-width=".8"/>${T(133.5,12.5,'B',6)}<path d="M34 15v9M136 15v9" stroke-dasharray="4 2 1 2" stroke-width=".6"/>
    <circle cx="170" cy="58" r="14" stroke-width=".8"/><path d="M180 68l12 12" stroke-width="1.6"/>${T(160,90,'1:50',6)}`),
  /* 08 tampak parsial: pasangan bata, jendela berkusen, kisi-kisi, peil */
  'Tampak parsial':W(`<path d="M20 20h120v100H20z" ${F}/><path d="M14 20h132" stroke-width="2"/>
    <path d="M20 36h120M20 52h120M20 68h120M20 84h120M20 100h120" stroke-width=".35"/><path d="M40 20v16M80 20v16M120 20v16M60 36v16M100 36v16M40 68v16M120 68v16M60 84v16M100 84v16" stroke-width=".35"/>
    <rect x="34" y="44" width="34" height="40" fill="var(--bg)" stroke-width="1.2"/><path d="M51 44v40M34 64h34" stroke-width=".8"/><path d="M30 86h42" stroke-width="1.6"/>
    <rect x="88" y="40" width="38" height="56" fill="var(--bg)" stroke-width="1.2"/><path d="M88 48h38M88 56h38M88 64h38M88 72h38M88 80h38M88 88h38" stroke-width=".6"/>
    <path d="M8 120h150" stroke-width="2"/>${lvl(166,120,'±0.00')}${lvl(166,86,'+1.20')}${lvl(166,20,'+3.60')}`),
  /* 09 potongan parsial: pondasi, sloof, dinding, pelat, atap rangka, peil, arsir tanah */
  'Potongan parsial':W(`<path d="M40 30h12v80H40z" ${F} stroke-width="1.4"/>${hatch(40,30,52,110,4)}<path d="M30 110h32v10H30zM36 120h20v8H36z" ${F} stroke-width="1.2"/>
    <path d="M52 66h110v8H52z" ${F} stroke-width="1.4"/><path d="M60 69h4M74 70h3M92 69h4M110 70h3M128 69h4M146 70h3" stroke-width=".8"/>
    <path d="M24 34l78-24 78 24M40 30l62-19M102 11v19M70 21l-8 9M134 21l8 9M52 30h110" stroke-width=".9"/>
    <path d="M6 110h186" stroke-width="1.6"/><path d="M8 116l6-6M18 116l6-6M66 116l6-6M76 116l6-6M86 116l6-6M96 116l6-6M106 116l6-6M116 116l6-6M126 116l6-6M136 116l6-6M146 116l6-6M156 116l6-6M166 116l6-6M176 116l6-6" stroke-width=".5"/>
    ${lvl(176,110,'±0.00')}${lvl(176,66,'+3.50')}${man(140,110,22)}`),
  /* 10 tampak + potongan keseluruhan: dua lantai, garis tanah, peil */
  'Tampak dan potongan keseluruhan':W(`<path d="M8 112V50l40-30 40 30v62" ${F}/><path d="M2 54l46-38 46 38" stroke-width="1.6"/><path d="M8 80h80" stroke-width=".5" stroke-dasharray="3 2"/>
    <path d="M18 112V92h14v20M44 88h14v12H44zM66 88h14v12H66zM20 56h16v14H20zM56 56h22v14H56z" stroke-width=".9"/>
    <path d="M108 112V50l40-30 40 30v62" stroke-width="1.6"/><path d="M108 80h80" stroke-width="2.6"/><path d="M146 80v32M146 50v30" stroke-width="1.6"/><path d="M118 112l14-32" stroke-width=".8"/><path d="M120 108h6M122 104h6M124 100h6M126 96h6M128 92h6M130 88h6" stroke-width=".5"/>
    <path d="M2 112h196" stroke-width="2"/>${T(30,130,'TAMPAK DEPAN',6)}${T(130,130,'POTONGAN A–A',6)}<path d="M98 20v100" stroke-width=".4" stroke-dasharray="1 3"/>`),
  /* 11 perspektif interior: satu titik hilang, lantai berpola, jendela, sofa, lampu, manusia */
  'Perspektif interior':W(`<path d="M10 10h180v120H10z" stroke-width="1.4"/><path d="M66 46h68v42H66z" ${F}/>
    <path d="M10 10l56 36M190 10l-56 36M10 130l56-42M190 130l-56-42"/>
    <path d="M80 88l-26 42M100 88v42M120 88l26 42M58 100h84M44 112h112" stroke-width=".5"/>
    <path d="M84 52h32v28H84zM100 52v28M84 66h32" stroke-width=".9"/><path d="M100 10v14" stroke-width=".7"/><path d="M94 24h12l-3 6h-6z" ${F}/>
    <path d="M24 110l22-8h24l-10 10H30zM24 110v8M58 110v8M28 102v-6l20-6" stroke-width=".9"/><path d="M150 96v-14l14-6v26" stroke-width=".9"/>${man(126,116,26)}`),
  /* 12 perspektif eksterior: dua titik hilang, garis horizon, pohon, manusia */
  'Perspektif eksterior':W(`<path d="M2 84h196" stroke-width=".5" stroke-dasharray="6 4"/>
    <path d="M86 28L40 44v58l46 18z" ${F}/><path d="M86 28l66 18v54l-66 20z"/><path d="M86 28v92" stroke-width="1.6"/><path d="M34 42l52-20 72 22" stroke-width="1.6"/>
    <path d="M48 58l28 -6v18l-28 6zM50 92l24 6v18l-24-8z" stroke-width=".9"/><path d="M98 52l40 8v16l-40-6zM98 84l40 4v20l-40 6z" stroke-width=".9"/><path d="M118 56v18M118 86v22" stroke-width=".6"/>
    <path d="M40 44L2 60M40 102L2 92M152 46l46 12M152 100l46-6" stroke-width=".4" stroke-dasharray="2 3"/>
    <circle cx="176" cy="82" r="13" stroke-width=".9"/><path d="M176 95v30" stroke-width="1.2"/><circle cx="20" cy="94" r="9" stroke-width=".9"/><path d="M20 103v22" stroke-width="1.2"/>
    <path d="M2 126h196" stroke-width="1.4"/>${man(160,126,22)}`),
  /* 13 detail arsitektural: lingkaran rujukan, detail kusen/ambang, arsir beton & kayu, ukuran */
  'Detail arsitektural':W(`<path d="M12 20v104M12 52h30v10H12z" stroke-width="1.2"/><path d="M42 52l10 4v6H42" stroke-width="1.2"/>
    <circle cx="44" cy="57" r="12" stroke-dasharray="3 2" stroke-width=".7"/><path d="M56 57l30 0" stroke-width=".6"/>
    <circle cx="134" cy="66" r="56" stroke-width="1"/>
    <path d="M92 50h64v22H92z" ${F} stroke-width="1.6"/><path d="M96 56h3M104 60h3M114 54h3M124 62h3M134 56h3M144 62h3M100 66h3M120 67h3M140 67h3" stroke-width=".9"/>
    <path d="M156 50l18 8v14h-18" ${F} stroke-width="1.2"/><path d="M160 56l10 4" stroke-width=".5"/>
    <path d="M100 72v40h22V72M100 80h22" stroke-width="1.4"/><path d="M104 84q7 6 0 12q7 6 0 12M112 84q7 6 0 12q7 6 0 12" stroke-width=".5"/>
    <path d="M86 50v22M82 50h8M82 72h8" stroke-width=".6"/>${T(68,64,'120',5.5)}${T(150,92,'KAYU',5.5)}${T(150,100,'BETON',5.5)}<path d="M146 90l-24 0M146 98l-10-28" stroke-width=".5"/>
    <circle cx="186" cy="16" r="9" stroke-width=".8"/><path d="M177 16h18" stroke-width=".6"/>${T(183,14,'D1',5.5)}${T(181,23,'1:5',5)}`),
  /* 14 maket: papan dasar, lapisan kontur, massa bangunan, pohon bola, figur skala */
  'Maket':W(`<path d="M6 92l94-36 94 36-94 36z" ${F}/><path d="M6 92v8l94 36 94-36v-8M100 128v8" stroke-width="1.2"/>
    <path d="M30 92l70-26 70 26-70 26z" stroke-width=".6"/><path d="M52 92l48-18 48 18-48 18z" stroke-width=".6"/>
    <path d="M70 84V52l30-11 30 11v32l-30 11z" ${F} stroke-width="1.3"/><path d="M70 52l30 11 30-11M100 63v32" stroke-width="1.3"/><path d="M78 66l14 5v10l-14-5zM108 71l14-5v10l-14 5z" stroke-width=".7"/>
    <path d="M100 41V26l18 7v12" stroke-width="1.1"/>
    <circle cx="40" cy="80" r="7" stroke-width=".9"/><path d="M40 87v6" /><circle cx="154" cy="98" r="6" stroke-width=".9"/><path d="M154 104v6"/><circle cx="158" cy="76" r="5" stroke-width=".9"/><path d="M158 81v6"/>
    ${man(122,104,9)}${T(8,18,'MAKET 1:100',6.5)}`)
  };
})();
/* Contoh gambar nyata dari Wikimedia Commons (domain publik / CC). Disimpan di server: /spa/ilus/<berkas>.
   Bila gambar belum tersedia (atau mode coba), ilustrasi garis di atas yang tampil. */
const FOTO={
 'Pendahuluan (deskripsi, dsb.)':['ilus-pendahuluan.jpg','Lembar judul gambar terukur','Kingsley Plantation, Jacksonville (HABS FL-478-A, lembar 1); Paul A. Davidson','Domain publik','Title page, plan - Kingsley Plantation, Slave Quarters, 11676 Palmetto Avenue, Jacksonville, Duval County, FL HABS FL-478-A (sheet 1 of 2).tif'],
 'Konsep (bentuk, dsb.)':['ilus-konsep.jpg','Sketsa konsep','Indiana World War Memorial Plaza, 1919; Walker and Walker Architects','Domain publik','Indianapolis War Memorial Plaza concept sketch.jpg'],
 'Site plan':['ilus-siteplan.jpg','Site plan','Dumbarton Oaks (HABS); Paul Dolinski, National Park Service','Domain publik','Dumbarton Oaks site plan (HABS).jpg'],
 'Layout plan':['ilus-layout.jpg','Denah lantai dasar','Historic American Buildings Survey, Library of Congress','Domain publik','First Floor Plan HABS.jpg'],
 'Denah parsial':['ilus-denah.jpg','Denah tipikal','General Greene Hotel (HABS); John Sakal, Marc S. Luttrell','Domain publik','General Greene Hotel typical floor plan.png'],
 'Tampak parsial':['ilus-tampak.jpg','Gambar tampak depan','Brooklyn Borough Hall (HABS NY,24-BROK,42-)','Domain publik','Brooklyn Borough Hall front elevation HABS NY,24-BROK,42-.gif'],
 'Potongan parsial':['ilus-potongan.jpg','Potongan memanjang','Kingsley Plantation, House (HABS FL-478-B, lembar 7); Mark Schara','Domain publik','Longitudinal section - Kingsley Plantation, House, 11676 Palmetto Avenue, Jacksonville, Duval County, FL HABS FL-478-B (sheet 7 of 10).tif'],
 'Tampak dan potongan keseluruhan':['ilus-tampakpot.jpg','Denah, tampak, dan potongan','Cape Saint George Lighthouse (HABS FL-406, lembar 3); Toni L. Grimes','Domain publik','Plan, elevation, section - Cape Saint George Lighthouse, Cape St. George , Apalachicola, Franklin County, FL HABS FL-406 (sheet 3 of 4).tif'],
 'Perspektif interior':['ilus-interior.jpg','Perspektif interior','Paviliun Aynekhane, Isfahan; Pascal Coste (abad ke-19)','Domain publik','Pavillon of Aynekhane, interior view perspective by Pascal Coste.jpg'],
 'Perspektif eksterior':['ilus-eksterior.jpg','Perspektif eksterior arsitek','St. Paul’s Cathedral School; John T. Comès','Domain publik','St. Paul’s Cathedral School, architect’s perspective rendering.jpg'],
 'Detail arsitektural':['ilus-detail.jpg','Gambar detail mimbar dan jendela','Christ Church, Mount Pleasant (HABS SC-877, lembar 11)','Domain publik','Pulpit Details and Window Details - Christ Church, 2304 Highway 17 North, Mount Pleasant, Charleston County, SC HABS SC-877 (sheet 11 of 11).tif'],
 'Maket':['ilus-maket.jpg','Maket arsitektur berskala','Desain Mario Kleff','CC BY-SA 4.0','Scale Architectural Model of a Mario Kleff Design 01.jpg']
};
const commonsUrl=f=>'https://commons.wikimedia.org/wiki/File:'+encodeURIComponent(f.replace(/ /g,'_'));
const ilus=a=>{const sv=ILUS[a]||'',f=FOTO[a];if(!f)return sv;
  return `<figure class="ft"><img src="/spa/ilus/${f[0]}" alt="Contoh ${esc(f[1])}" loading="lazy" onerror="this.closest('.il').classList.add('nof')"><figcaption>Contoh: ${esc(f[1])} · <a href="${commonsUrl(f[4])}" target="_blank" rel="noopener">${esc(f[3])}</a></figcaption></figure><div class="sv">${sv}</div>`};
