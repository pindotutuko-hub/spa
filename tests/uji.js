// Uji jsdom: mode coba dan mode server (fetch tiruan). Jalankan: node tests/uji.js
const {JSDOM}=require('jsdom');const fs=require('fs');const path=require('path');
const html=fs.readFileSync(path.join(__dirname,'../index.html'),'utf8');
const wait=ms=>new Promise(r=>setTimeout(r,ms));
let gagal=0;const cek=(c,m)=>{console.log((c?'OK  ':'GAGAL ')+m);if(!c)gagal++};
function server(){ // backend tiruan sesuai inc-spa.php
  const st={rev:0,pen:{penilaian:{},config:{kode:{'II-A':'ABC123'}}},karya:{}};
  return {st,fetch:async(url,opt={})=>{
    const u=new URL(url,'https://pindotutuko.id');const ep=u.pathname.replace('/spa/api/','');const m=(opt.method||'GET');
    const J=(o,c=200)=>({ok:c<300,status:c,json:async()=>o});
    const p=k=>u.searchParams.get(k)??(opt.body&&opt.body.get?opt.body.get(k):null);
    const kodeOk=()=>opt.headers&&opt.headers['X-PT-Nonce']||(st.pen.config.kode[p('spa')+'-'+p('kelas')]===p('kode'));
    if(ep==='progres'){const o={};['I','II','III','IV','V','VI'].forEach(r=>o[r]={showcase:{mhs:0,aspek:0,berkas:0},akhir:{mhs:0,aspek:0,berkas:0}});Object.values(st.karya).forEach(k=>{const n=Object.values(k.files).reduce((a,x)=>a+x.length,0);if(n){const x=o[k.spa][k.tahap==='akhir'?'akhir':'showcase'];x.mhs++;x.kelas=x.kelas||{};x.kelas[k.kelas]=(x.kelas[k.kelas]||0)+1;x.asp=x.asp||{};Object.entries(k.files).forEach(([a,f])=>{if(f.length)x.asp[a]=(x.asp[a]||0)+1})}});return J({periode:'20261',data:o})}
    if(ep==='roster'){const c=st.pen.config||{},ak=c.aktif||'20261';return J({aktif:ak,periode:c.periode&&c.periode[ak]?c.periode[ak]:null})}
    if(ep==='data')return J({rev:st.rev,data:st.kosong?{penilaian:[],config:[]}:st.pen,karya:st.kosong?[]:st.karya,drive:{aktif:true}});
    if(ep==='save'){const b=JSON.parse(opt.body);if(b.rev!==st.rev)return J({error:'conflict',current:{rev:st.rev,data:st.pen}},409);st.pen=b.data;st.rev++;return J({ok:true,rev:st.rev})}
    if(ep==='karya'){if(!kodeOk())return J({error:'Kode unggah kelas salah'},403);return J({karya:st.karya[p('spa')+'_'+p('nim')]||null})}
    if(ep==='unggah'){if(!kodeOk())return J({error:'Kode salah'},403);const k=p('spa')+'_'+p('nim');const r=st.karya[k]||{spa:p('spa'),kelas:p('kelas'),nim:p('nim'),nama:p('nama'),files:{}};const a=p('aspek');(r.files[a]=r.files[a]||[]).push({id:'f'+Math.random().toString(36).slice(2,8),name:opt.body.get('file').name,type:'image/png',ext:'png',drive:'https://drive.google.com/file/d/x/view'});st.karya[k]=r;return J({ok:true,file:r.files[a].slice(-1)[0],karya:r})}
    if(ep==='hapus'){const k=p('spa')+'_'+p('nim');const r=st.karya[k];r.files[p('aspek')]=r.files[p('aspek')].filter(f=>f.id!==p('id'));return J({ok:true,karya:r,drive:'x'})}
    return J({error:'404'},404);
  }};
}
async function buka(cfg,srv){
  const dom=new JSDOM(html,{url:'https://pindotutuko.id/spa/',runScripts:'dangerously',pretendToBeVisual:true,beforeParse(w){if(cfg)w.PT_SPA=cfg;if(srv)w.fetch=srv.fetch;w.HTMLElement.prototype.scrollIntoView=()=>{}}});
  const errs=[];dom.window.addEventListener('error',e=>errs.push(e.message));await wait(150);return {w:dom.window,d:dom.window.document,errs};
}
const ch=(w,el,v)=>{el.value=v;el.dispatchEvent(new w.Event('change',{bubbles:true}))};
(async()=>{
  // 1. mode coba
  let {w,d,errs}=await buka(null,null);
  cek(!errs.length,'mode coba tanpa error '+errs.join(';'));
  cek(d.querySelectorAll('#aspList .asp').length===14,'14 aspek tampil');
  cek(d.querySelectorAll('#aspList .ak').length===14,'penjelasan tampil di bawah 14 aspek');
  cek([...d.querySelectorAll('#aspList .asp')[0].querySelectorAll('.gr span')].map(e=>e.textContent.replace(/\s+/g,'')).join(',')==='E1,D2–3,C4–5,B6–7,A8–10','konversi skor ke grup A–E');
  cek(d.querySelectorAll('#aspList .asp')[0].querySelectorAll('.gr span').length===5,'pita grup A–E tampil');
  d.querySelector('#tema [data-t=dark]').click();cek(d.documentElement.dataset.theme==='dark','mode gelap terpasang');
  d.querySelector('#tema [data-t=auto]').click();cek(!d.documentElement.dataset.theme,'mode otomatis');
  // 2. mahasiswa (tanpa login)
  const srv=server();
  ({w,d,errs}=await buka({api:'https://pindotutuko.id/spa/api/',dosen:false,nonce:'',user:'',login:'/l',logout:'/o',home:'/',maxup:26214400},srv));
  cek(!errs.length,'mode mahasiswa tanpa error '+errs.join(';'));
  cek(!d.getElementById('v-unggah').hidden&&d.querySelector('[data-v=nilai]').hidden,'mahasiswa hanya melihat Unggah karya');
  ch(w,d.getElementById('uMhs'),'23043000003');await wait(50);
  cek(/kode/i.test(d.getElementById('uMsg').textContent),'minta kode unggah');
  ch(w,d.getElementById('uKode'),'salah1');await wait(50);
  cek(/salah/i.test(d.getElementById('uMsg').textContent),'kode salah ditolak');
  ch(w,d.getElementById('uKode'),'abc123');await wait(50);
  cek(d.querySelectorAll('#uList .asp').length===14,'daftar aspek unggah tampil setelah kode benar');
  // unggah lewat jalur uploadFiles
  const up=d.querySelector('[data-uu="0"]');cek(!!up,'tombol unggah aspek 1');
  const inputs=[];const oc=w.document.createElement;
  // simulasi: panggil handler change pada input file tersembunyi
  const f=new w.File([new Uint8Array([137,80,78,71])],'denah.png',{type:'image/png'});
  up.click();await wait(10);
  // input file tersembunyi tidak di DOM; cari lewat event: kirim langsung via upick melalui klik lalu set files tidak bisa di jsdom → uji API lewat fetch tiruan
  const fd=new w.FormData();['spa','kelas','nim','nama','aspek','label','kode'].forEach((k,i)=>fd.append(k,['II','A','23043000003','MOCHAMMAD ALFANSYAH','0','x','ABC123'][i]));fd.append('file',f,'denah.png');
  await srv.fetch('https://pindotutuko.id/spa/api/unggah',{method:'POST',body:fd});
  ch(w,d.getElementById('uKode'),'ABC123');await wait(50);
  cek(/1\/14/.test(d.getElementById('uCount').textContent),'hitungan karya 1/14 ('+d.getElementById('uCount').textContent+')');
  cek(d.querySelector('#uList .th img')&&/api\/berkas\?periode=20261&tahap=showcase&spa=II&nim=23043000003/.test(d.querySelector('#uList .th img').src),'thumbnail dari api/berkas');
  await wait(200);cek(/1\/28 mhs · 4%/.test(d.getElementById('prog').textContent),'grafik progres SPA II: 1/28 mahasiswa ('+(d.getElementById('prog').textContent.match(/SPA II[^S]*/)||[''])[0]+')');
  cek(d.querySelectorAll('#prog .pr').length===6,'grafik progres untuk 6 SPA');
  d.querySelector('#prog [data-pspa=II]').click();await wait(30);const pdt=d.querySelector('#prog .pdet');
  cek(pdt&&/Kelas A/.test(pdt.textContent)&&pdt.querySelectorAll('.pcols > div:last-child .pl').length===14&&!/Belum mengunggah/.test(pdt.textContent),'rincian SPA II: per kelas + 14 aspek, tanpa nama untuk mahasiswa');
  cek(/Kelas A.*1\/13/.test(pdt.querySelector('.pl').textContent),'rincian kelas A 1/13 ('+pdt.querySelector('.pl').textContent+')');
  // 3. dosen
  ({w,d,errs}=await buka({api:'https://pindotutuko.id/spa/api/',dosen:true,edit:true,admin:true,nonce:'n1',user:'Pindo',login:'/l',logout:'/o',home:'/',maxup:26214400},srv));
  await wait(50);
  cek(!errs.length,'mode dosen tanpa error '+errs.join(';'));
  ch(w,d.getElementById('mhs'),'23043000003');await wait(80);
  const dis=d.querySelectorAll('#aspList input[disabled]').length;
  cek(dis===130,'aspek tanpa karya terkunci ('+dis+' radio)');
  cek(/susulan/.test(d.getElementById('aspCount').textContent),'status susulan: '+d.getElementById('aspCount').textContent);
  const r=d.getElementById('a0-9');r.checked=true;r.dispatchEvent(new w.Event('change',{bubbles:true}));
  d.getElementById('save').click();await wait(80);
  cek(/Tersimpan/.test(d.getElementById('saveMsg').textContent),'simpan: '+d.getElementById('saveMsg').textContent);
  cek(srv.st.rev===1&&Object.keys(srv.st.pen.penilaian).length===1,'server menerima penilaian');
  const rec=Object.values(srv.st.pen.penilaian)[0];
  cek(rec.nilai===90&&rec.huruf==='A+'&&rec.susulan.length===13&&/PINDO/.test(rec.dosen),'isi rekaman: nilai 90 A+, 13 susulan, dosen PINDO');
  cek(srv.st.pen.config.kode['II-A']==='ABC123','kode unggah tetap terjaga');
  // konflik: server berubah oleh dosen lain
  srv.st.pen.penilaian['X_1_Y']={id:'X_1_Y',spa:'I',nim:'1',skor:[],aspek:[]};srv.st.rev=5;
  d.getElementById('save').click();await wait(80);
  cek(srv.st.rev===6&&srv.st.pen.penilaian['X_1_Y']&&Object.keys(srv.st.pen.penilaian).length===2,'konflik digabung tanpa kehilangan data');
  d.querySelector('[data-v=rekap]').click();
  cek(/1\/14/.test(d.getElementById('rekapT').textContent),'rekap menampilkan karya 1/14');
  // 4. data server kosong ([]) tidak boleh menelan penilaian pertama
  const s2=server();s2.st.kosong=true;s2.st.pen={penilaian:{},config:{kode:{}}};
  ({w,d,errs}=await buka({api:'https://pindotutuko.id/spa/api/',dosen:true,edit:true,nonce:'n',user:'X',login:'/l',logout:'/o',home:'/',maxup:1e7},s2));await wait(50);
  ch(w,d.getElementById('mhs'),'23043000003');await wait(50);d.getElementById('save').click();await wait(80);
  cek(Object.keys(s2.st.pen.penilaian).length===1,'penilaian pertama tersimpan walau server mengirim []');
  // 5. periode semester baru
  const s3=server();
  ({w,d,errs}=await buka({api:'https://pindotutuko.id/spa/api/',dosen:true,edit:true,admin:true,nonce:'n',user:'X',login:'/l',logout:'/o',home:'/',maxup:1e7},s3));await wait(50);
  cek(d.getElementById('per').options.length===1&&d.getElementById('stampPer').textContent==='Gasal 2026/2027','periode bawaan Gasal 2026/2027');
  d.getElementById('nKode').value='20262';d.getElementById('nKode').dispatchEvent(new w.Event('input'));
  cek(d.getElementById('nLabel').value==='Genap 2026/2027','nama periode otomatis Genap 2026/2027');
  d.getElementById('nBuat').click();await wait(80);
  const pc=s3.st.pen.config.periode&&s3.st.pen.config.periode['20262'];
  cek(pc&&pc.kelas.length===17&&pc.kelas.every(k=>k.mhs.length===0)&&pc.kelas[0].dosen,'periode baru menyalin 17 kelas + dosen, tanpa mahasiswa');
  const ta=d.querySelector('#pKelasT textarea[data-pf=mhs]');ta.value='25043000999 BUDI SANTOSO\n25043000998\tSITI AMINAH';ta.dispatchEvent(new w.Event('input',{bubbles:true}));
  d.getElementById('pSimpan').click();await wait(80);
  cek(s3.st.pen.config.periode['20262'].kelas[0].mhs.length===2&&s3.st.pen.config.periode['20262'].kelas[0].mhs[1][1]==='SITI AMINAH','daftar mahasiswa ditempel per baris');
  d.getElementById('pAktif').click();await wait(80);
  cek(s3.st.pen.config.aktif==='20262'&&d.getElementById('stampPer').textContent==='Genap 2026/2027','periode aktif berganti');
  ch(w,d.getElementById('per'),'20262');await wait(30);ch(w,d.getElementById('spa'),'I');await wait(30);
  cek([...d.getElementById('mhs').options].some(o=>o.value==='25043000999'),'penilaian memakai daftar kelas periode baru');
  ch(w,d.getElementById('mhs'),'25043000999');await wait(50);d.getElementById('save').click();await wait(80);
  const rk=Object.keys(s3.st.pen.penilaian);cek(rk.length===1&&rk[0].startsWith('20262_I_')&&s3.st.pen.penilaian[rk[0]].per==='20262','rekaman penilaian berawalan periode');
  cek([...d.querySelectorAll('#kodeT [data-kode]')].every(i=>i.dataset.kode.startsWith('20262:')),'kode unggah dipisah per periode');
  ({w,d,errs}=await buka({api:'https://pindotutuko.id/spa/api/',dosen:false,nonce:'',user:'',login:'/l',logout:'/o',home:'/',maxup:1e7},s3));await wait(80);
  ch(w,d.getElementById('uSpa'),'I');await wait(30);
  cek(/Genap 2026\/2027/.test(d.getElementById('uPer').textContent)&&[...d.getElementById('uMhs').options].some(o=>o.value==='25043000998'),'halaman mahasiswa memakai periode aktif dari server');
  cek(!errs.length,'periode tanpa error '+errs.join(';'));
  // 6. showcase vs penilaian akhir
  const s4=server();
  ({w,d,errs}=await buka({api:'https://pindotutuko.id/spa/api/',dosen:true,edit:true,admin:true,nonce:'n',user:'X',login:'/l',logout:'/o',home:'/',maxup:1e7},s4));await wait(50);
  cek(d.querySelector('#tahap option[value=akhir]').disabled&&/belum dibuka/.test(d.querySelector('#uTahap option[value=akhir]').textContent),'penilaian akhir belum dibuka secara bawaan');
  cek(/minggu ke-14/.test(d.querySelector('#tahap option[value=showcase]').textContent),'showcase berlabel minggu ke-14');
  ch(w,d.getElementById('aTahap'),'akhir');d.getElementById('aText').value='Presentasi akhir\nGambar kerja\nMaket akhir\nPortofolio\nPoster';d.getElementById('aSave').click();await wait(60);
  cek(Array.isArray(s4.st.pen.config.aspek['akhir:II'])===false&&Array.isArray(s4.st.pen.config.aspek['akhir:I']),'aspek penilaian akhir disimpan terpisah (akhir:I)');
  d.getElementById('akhirBuka').checked=true;d.getElementById('akhirBuka').dispatchEvent(new w.Event('change'));await wait(60);
  cek(s4.st.pen.config.akhirBuka===true&&!d.querySelector('#tahap option[value=akhir]').disabled,'penilaian akhir dibuka');
  ch(w,d.getElementById('tahap'),'akhir');ch(w,d.getElementById('spa'),'I');await wait(30);
  cek(d.querySelectorAll('#aspList .asp').length===5,'penilaian akhir memakai daftar aspeknya sendiri (5)');
  ch(w,d.getElementById('mhs'),d.getElementById('mhs').options[1].value);await wait(40);d.getElementById('save').click();await wait(80);
  const k4=Object.keys(s4.st.pen.penilaian);cek(k4.length===1&&k4[0].startsWith('akhir_I_')&&s4.st.pen.penilaian[k4[0]].tahap==='akhir','rekaman penilaian akhir berawalan akhir_');
  cek(!errs.length,'tahap penilaian tanpa error '+errs.join(';'));
  console.log(gagal?`\n${gagal} uji gagal`:'\nSemua uji lulus');process.exit(gagal?1:0);
})();
