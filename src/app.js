
/* ================= Penilaian SPA — mode server pindotutuko.id ================= */
const CFG=window.PT_SPA||null;            // null = mode coba (tanpa server, data di peramban)
const VERSI='1.9.1';
let MAXUP=(window.PT_SPA&&window.PT_SPA.maxup)||10*1048576;
const mbTxt=b=>(Math.round(b/1048576*10)/10).toString().replace('.',',')+' MB';
const DOSEN_MODE=!!(CFG?CFG.dosen:true);
let aspekCfg={},kodeCfg={},records={},karya={},rev=0,driveInfo={aktif:false},perCfg={};
/* ---------- periode semester ---------- */
const PER0='20261';let aktif=PER0;
const okPer=p=>/^20\d{2}[1-3]$/.test(String(p||''));
const perLabelAuto=p=>{const y=+String(p).slice(0,4),t=String(p)[4];return (t==='1'?'Gasal':t==='2'?'Genap':'Antara')+' '+y+'/'+(y+1)};
const perLabel=p=>(perCfg[p]&&perCfg[p].label)||(p===PER0?'Gasal 2026/2027':perLabelAuto(p));
const pre=p=>(p||PER0)===PER0?'':p+'_';
const TAHAP={showcase:'Showcase (minggu ke-14)',akhir:'Penilaian akhir SPA (minggu ke-16, UAS)'};const preT=t=>t==='akhir'?'akhir_':'';
const perList=()=>[...new Set([PER0,aktif,...Object.keys(perCfg)])].filter(okPer).sort().reverse();
const normK=k=>({spa:String(k.spa||''),kelas:String(k.kelas||''),dosen:String(k.dosen||''),ruang:String(k.ruang||''),jadwal:String(k.jadwal||''),mhs:(Array.isArray(k.mhs)?k.mhs:[]).filter(m=>Array.isArray(m)&&m[0]).map(m=>[String(m[0]),String(m[1]||'')])});
const kelasP=p=>perCfg[p]&&Array.isArray(perCfg[p].kelas)?perCfg[p].kelas.map(normK).filter(k=>ROMAN.includes(k.spa)):(p===PER0?KELAS:[]);
const infoP=(p,spa,kl)=>{if(perCfg[p]&&Array.isArray(perCfg[p].kelas)){const k=kelasP(p).find(x=>x.spa===spa&&x.kelas===kl);return k?[k.ruang||'–',k.jadwal||'–',k.mhs.length]:null}return p===PER0?INFO[spa+'-'+kl]:null};
const kodeId=(p,spa,kl)=>(p===PER0?'':p+':')+spa+'-'+kl;
const dosenAll=()=>[...new Set([...DOSEN,...perList().flatMap(p=>kelasP(p).map(k=>k.dosen)).filter(Boolean)])];
const AMIN=5,AMAX=20;
const aKey=(s,t)=>(t==='akhir'?'akhir:':'')+s;
const aspek=(s,t)=>{const c=aspekCfg[aKey(s,t)];return Array.isArray(c)&&c.length>=AMIN&&c.length<=AMAX?c:DEF[s]};
let akhirBuka=false;
const NA=()=>(S.aspekSnap||aspek(S.spa,S.tahap)).length;
const S={tahap:'showcase',per:PER0,spa:'II',kelas:'',scores:[],open:0,aspekSnap:null};
const kKey=(spa,nim,per,tahap)=>`${pre(per)}${preT(tahap)}${spa}_${String(nim||'').replace(/[^0-9A-Za-z]/g,'')}`;
const curK=()=>karya[kKey(S.spa,$('nim').value,S.per,S.tahap)];
const hasKarya=i=>((curK()?.files?.[i])||[]).length>0;
const obj=v=>v&&typeof v==='object'&&!Array.isArray(v)?v:{};
const isImg=f=>/^image\//.test(f.type||'');
const fmtB=b=>b>1048576?(b/1048576).toFixed(1).replace('.',',')+' MB':Math.max(1,Math.round(b/1024))+' KB';

/* ---------- API ---------- */
async function api(ep,opt={}){
  if(!CFG)throw{error:'Mode coba: tidak ada server.'};
  const h=opt.headers||{};if(CFG.nonce)h['X-PT-Nonce']=CFG.nonce;
  let r;try{r=await fetch(CFG.api+ep,{credentials:'same-origin',...opt,headers:h})}catch(e){throw{error:'Koneksi ke server terputus. Periksa internet lalu coba lagi.'}}
  let j=null;try{j=await r.json()}catch{}
  if(!r.ok)throw{status:r.status,...(j||{error:'Server menjawab '+r.status}),current:j&&j.current};
  return j||{};
}
const qs=o=>Object.entries(o).map(([k,v])=>k+'='+encodeURIComponent(v??'')).join('&');

/* ---------- identitas & data kelas ---------- */
$('spa').innerHTML=ROMAN.map(r=>`<option value="${r}">Studio Perancangan Arsitektur ${r}</option>`).join('');
$('fSpa').innerHTML='<option value="">Semua SPA</option>'+ROMAN.map(r=>`<option value="${r}">SPA ${r}</option>`).join('');
$('aSpa').innerHTML=ROMAN.map(r=>`<option value="${r}">SPA ${r}</option>`).join('');
$('grupT').innerHTML='<tr><th>Skor aspek</th><th>Grup nilai</th><th>Skor × 10</th></tr>'+GRUP.slice().reverse().map(g=>`<tr><td>${g.a===g.b?g.a:g.a+'–'+g.b}</td><td><b>${g.h}</b></td><td>${g.a===g.b?g.a*10:g.a*10+'–'+g.b*10}</td></tr>`).join('');
$('scaleT').innerHTML=SCALE.map(([a,b,h])=>`<tr data-h="${h}"><td>${a}–${b}</td><td>${h}</td></tr>`).join('');
function renderPerOpts(){
  const o=p=>`<option value="${p}">${esc(perLabel(p))}${p===aktif?' (aktif)':''}</option>`,L=perList();
  $('per').innerHTML=L.map(o).join('');$('per').value=S.per;
  const fv=$('fPer').value;$('fPer').innerHTML='<option value="">Semua periode</option>'+L.map(o).join('');$('fPer').value=fv&&L.includes(fv)?fv:(L.includes(aktif)?aktif:'');
  const pv=$('pPer').value;$('pPer').innerHTML=L.map(o).join('');$('pPer').value=pv&&L.includes(pv)?pv:aktif;
  $('stampPer').textContent=perLabel(aktif);$('uPer').textContent='Periode '+perLabel(U.per);
}
function renderDosenOpts(){
  const DA=dosenAll(),KL=kelasP(S.per),kelasOf=d=>KL.filter(k=>k.dosen===d).map(k=>k.spa+'-'+k.kelas).join(', ');
  const sv=$('dosenSel').value,fv=$('fDosen').value;
  $('dosenSel').innerHTML='<option value="">— pilih dosen —</option>'+DA.map(d=>`<option value="${esc(d)}">${esc(d)}</option>`).join('')+'<option value="_">Dosen lain (ketik)</option>';$('dosenSel').value=sv;
  $('fDosen').innerHTML='<option value="">Semua dosen pengampu</option>'+DA.map(d=>`<option value="${esc(d)}">${esc(d)}</option>`).join('');$('fDosen').value=fv;
  $('dosenList').innerHTML=DA.map(d=>`<option value="${esc(d)}">`).join('');
  const DP=DA.filter(d=>KL.some(k=>k.dosen===d));
  $('dosenT').innerHTML=`<caption style="text-align:left;padding:4px 0">${esc(perLabel(S.per))}</caption><thead><tr><th>Dosen pengampu</th><th>Kelas SPA</th><th>Jumlah kelas</th></tr></thead><tbody>`+(DP.length?DP.map(d=>`<tr><td>${esc(d)}</td><td>${esc(kelasOf(d))}</td><td class="r">${KL.filter(k=>k.dosen===d).length}</td></tr>`).join(''):'<tr><td class="empty" colspan="3">Belum ada kelas pada periode ini.</td></tr>')+'</tbody>';
}
function setDosen(v){const known=dosenAll().includes(v);$('dosenSel').value=known?v:(v?'_':'');$('dosen').hidden=known||!v;$('dosen').value=v||''}
$('dosenSel').onchange=()=>{const v=$('dosenSel').value;if(v==='_'){$('dosen').hidden=false;$('dosen').value='';$('dosen').focus()}else{$('dosen').hidden=true;$('dosen').value=v}loadExisting()};
$('dosen').onchange=loadExisting;
function fillKelas(){const ks=kelasP(S.per).filter(k=>k.spa===S.spa);$('kelas').innerHTML=ks.map(k=>`<option value="${k.kelas}">Kelas ${k.kelas}</option>`).join('')+'<option value="_">Kelas lain (manual)</option>';S.kelas=$('kelas').value;fillMhs()}
function curKelas(){return kelasP(S.per).find(k=>k.spa===S.spa&&k.kelas===S.kelas)}
function fillMhs(){const k=curKelas();$('mhs').innerHTML='<option value="">— pilih mahasiswa —</option>'+(k?k.mhs.map(([n,m])=>`<option value="${n}">${n} · ${esc(m)}</option>`).join(''):'')+'<option value="_">Isi manual</option>';setDosen(k?k.dosen:'');showInfo()}
function showInfo(){const i=infoP(S.per,S.spa,S.kelas);$('fokus').textContent=`${perLabel(S.per)} · Kode MK ${KODE[S.spa]}`+(i?` · Kelas ${S.kelas} · ${i[1]} · ruang ${i[0]} · ${i[2]} peserta${S.per===PER0&&!perCfg[PER0]?' (SIAKAD 20261)':''}.`:'.')+' '+FOKUS[S.spa]+(aspekCfg[S.spa]?' Aspek telah disesuaikan di Pengaturan.':'')}
function pickMhs(){const k=curKelas(),v=$('mhs').value,m=k&&k.mhs.find(x=>x[0]===v);$('nim').value=m?m[0]:'';$('nama').value=m?m[1]:'';loadExisting()}
function renderTahapOpts(){
  ['tahap','uTahap','aTahap'].forEach(id=>{const o=$(id)&&$(id).querySelector('option[value=akhir]');if(!o)return;o.textContent='Penilaian akhir SPA (minggu ke-16, UAS)'+(akhirBuka||id==='aTahap'?'':' — belum dibuka');o.disabled=!akhirBuka&&id!=='aTahap'});
  if(!akhirBuka){if(S.tahap==='akhir'){S.tahap='showcase';$('tahap').value='showcase'}if(U.tahap==='akhir'){U.tahap='showcase';$('uTahap').value='showcase'}}
  $('akhirBuka').checked=akhirBuka;$('akhirMsg').textContent=akhirBuka?'Penilaian akhir SPA terbuka: mahasiswa dapat mengunggah dan dosen dapat menilai.':'Penilaian akhir SPA belum dibuka. Atur dulu aspeknya (Daftar aspek → Penilaian akhir SPA), lalu buka.';
}
$('akhirBuka').onchange=async()=>{const old=akhirBuka;akhirBuka=$('akhirBuka').checked;try{await commit([]);renderTahapOpts();renderProg()}catch(e){akhirBuka=old;renderTahapOpts();$('akhirMsg').textContent='Gagal menyimpan: '+(e.error||'')}};
$('tahap').onchange=()=>{S.tahap=$('tahap').value;S.aspekSnap=null;loadExisting()};
$('uTahap').onchange=()=>{U.tahap=$('uTahap').value;renderU();uLoad()};
$('per').onchange=()=>{setTimeout(renderProgSpa);S.per=$('per').value;S.aspekSnap=null;fillKelas();renderDosenOpts();clearScores()};
$('spa').onchange=()=>{setTimeout(renderProgSpa);S.spa=$('spa').value;S.aspekSnap=null;fillKelas();clearScores()};
$('kelas').onchange=()=>{S.kelas=$('kelas').value;fillMhs();clearScores()};
$('mhs').onchange=pickMhs;$('nim').onchange=loadExisting;

/* ---------- aspek & skor ---------- */
function likert(name,val,off){let h='';for(let i=1;i<=10;i++)h+=`<input type="radio" name="${name}" id="${name}-${i}" value="${i}"${val===i?' checked':''}${off?' disabled':''}><label for="${name}-${i}" title="Skor ${i} = grup ${grup(i)}">${i}</label>`;return `<div class="lk${off?' off':''}" role="radiogroup">${h}</div><div class="gr" aria-hidden="true">${GRUP.map(g=>`<span class="g${g.h}${val&&val>=g.a&&val<=g.b?' on':''}" style="grid-column:${g.a}/${g.b+1}">${g.h} <small>${g.a===g.b?g.a:g.a+'–'+g.b}</small></span>`).join('')}</div>`}
const upRow=key=>`<div class="up"><button class="btn g" data-up="${key}">Unggah karya (dosen)</button></div>`;
function renderAsp(){
  const list=S.aspekSnap||aspek(S.spa,S.tahap);
  $('aspList').innerHTML=list.map((a,i)=>`<div class="asp">${ilus(a)?`<div class="il">${ilus(a)}</div>`:''}<div class="no">${String(i+1).padStart(2,'0')}</div><div class="at">${esc(a)}${ket(a)?`<span class="ak">${esc(ket(a))}</span>`:''}</div><div class="kr" data-karya="${i}"></div>${likert('a'+i,S.scores[i],!hasKarya(i)&&!S.scores[i])}${upRow(i)}</div>`).join('');
  $('openNo').textContent=String(list.length+1).padStart(2,'0');
  const ow=$('openWrap');ow.querySelectorAll('.lk,.sc,.gr,.up,.kr').forEach(e=>e.remove());
  ow.insertAdjacentHTML('beforeend','<div class="kr" data-karya="o"></div>'+likert('ao',S.open)+upRow('o'));
  showInfo();renderKarya();calc();
}
function fileUrl(r,f,kode){return CFG?CFG.api+'berkas?'+qs({periode:r.per||PER0,tahap:r.tahap||'showcase',spa:r.spa,nim:r.nim,id:f.id,kelas:r.kelas||'',kode:kode||''}):''}
function thumbs(r,files,asp,kode,canDel){
  return files.map(f=>{const src=fileUrl(r,f,kode);
    const pic=isImg(f)&&src?`<img src="${esc(src)}" alt="" loading="lazy">`:`<span class="doc">${esc((f.ext||f.name.split('.').pop()||'').toUpperCase().slice(0,4))}</span>`;
    const dr=f.drive&&/^https:\/\//.test(f.drive)?`<a href="${esc(f.drive)}" target="_blank" rel="noopener" style="color:var(--blue)">di Drive</a>`:(f.driveErr?`<span style="color:var(--red)" title="${esc(f.driveErr)}">belum ke Drive</span>`:'');
    return `<span class="th"><a href="${esc(src)}" target="_blank" rel="noopener">${pic}</a><span title="${esc(f.name)} · ${esc(f.waktu||'')}">${esc(f.name)}</span>${dr}${canDel?`<button data-kdel="${asp}|${esc(f.id)}">Hapus</button>`:''}</span>`}).join('');
}
function renderKarya(){
  const k=curK();
  document.querySelectorAll('#v-nilai [data-karya]').forEach(el=>{
    const i=el.dataset.karya,f=(k&&k.files&&k.files[i])||[];
    el.innerHTML=f.length?thumbs(k,f,i,'',false):(i==='o'||S.scores[+i]?'':`<span class="chip sus">Belum ada karya — susulan</span>`);
  });
}
document.addEventListener('change',e=>{const t=e.target;if(t.type!=='radio')return;if(t.name==='ao')S.open=+t.value;else if(/^a\d+$/.test(t.name))S.scores[+t.name.slice(1)]=+t.value;else return;const v=+t.value,gr=t.closest('.lk')?.nextElementSibling;if(gr)gr.querySelectorAll('span').forEach((e,k)=>e.classList.toggle('on',v>=GRUP[k].a&&v<=GRUP[k].b));calc()});
$('openName').oninput=calc;
function calc(){
  const f=S.scores.filter(v=>v>0),useOpen=S.open>0&&$('openName').value.trim(),all=useOpen?[...f,S.open]:f;
  const n=f.length,N=NA(),sus=S.scores.filter((v,i)=>!v&&!hasKarya(i)).length;
  $('aspCount').textContent=`${n}/${N} dinilai`+(sus?` · ${sus} susulan`:'');$('gBar').style.width=(n/N*100)+'%';
  if(!all.length){$('gNum').textContent='–';$('gLet').textContent='';$('gSt').textContent='Belum ada aspek yang dinilai'+(sus?` · ${sus} aspek menunggu susulan`:'');hl('');$('gMini').innerHTML='';return null}
  const avg=all.reduce((a,b)=>a+b,0)/all.length,na=avg*10,h=huruf(na);
  $('gNum').textContent=na.toFixed(1).replace('.',',');$('gLet').textContent=h;
  $('gSt').textContent=(n<N?`Sementara — ${n} dari ${N} aspek dinilai`:`Lengkap — ${N} aspek dinilai`)+(sus?` · ${sus} aspek menunggu susulan`:'')+(useOpen?' + aspek terbuka':'')+(h==='E'?' · di luar panduan form':'');
  hl(h);const cnt=Array(10).fill(0);all.forEach(v=>cnt[v-1]++);const mx=Math.max(...cnt);
  $('gMini').innerHTML=cnt.map((c,i)=>`<div><span>${i+1}</span><span class="b"><i style="width:${mx?c/mx*100:0}%"></i></span><em>${c||''}</em></div>`).reverse().join('');
  return{na,h,avg,n,sus};
}
function hl(h){document.querySelectorAll('#scaleT tr').forEach(r=>r.classList.toggle('on',r.dataset.h===h))}

/* ---------- simpan penilaian ---------- */
const recId=()=>`${pre(S.per)}${preT(S.tahap)}${S.spa}_${slug($('nim').value||$('nama').value)}_${slug($('dosen').value)}`;
function collect(){
  const c=calc();
  return{id:recId(),per:S.per,tahap:S.tahap,spa:S.spa,kelas:S.kelas==='_'?'':S.kelas,nim:$('nim').value.trim(),nama:$('nama').value.trim(),dosen:$('dosen').value.trim(),
    aspek:S.aspekSnap||aspek(S.spa,S.tahap),skor:S.scores.slice(),openName:$('openName').value.trim(),openSkor:S.open,komentar:$('komentar').value.trim(),
    susulan:S.scores.map((v,i)=>!v&&!hasKarya(i)?i+1:0).filter(Boolean),nilai:c?Math.round(c.na*10)/10:null,huruf:c?c.h:'',terisi:c?c.n:0,
    waktu:new Date().toLocaleString('id-ID'),oleh:CFG?CFG.user:''};
}
function applyRec(r){
  S.tahap=r.tahap||'showcase';$('tahap').value=S.tahap;S.per=r.per||PER0;if(![...$('per').options].some(o=>o.value===S.per))renderPerOpts();$('per').value=S.per;renderDosenOpts();S.spa=r.spa;$('spa').value=r.spa;fillKelas();
  if(r.kelas){S.kelas=r.kelas;$('kelas').value=r.kelas;fillMhs()}
  $('mhs').value=[...$('mhs').options].some(o=>o.value===r.nim)?r.nim:'_';
  $('nim').value=r.nim;$('nama').value=r.nama;setDosen(r.dosen);
  S.aspekSnap=r.aspek||null;const N=NA();S.scores=(r.skor||[]).slice(0,N);while(S.scores.length<N)S.scores.push(0);
  S.open=r.openSkor||0;$('openName').value=r.openName||'';$('komentar').value=r.komentar||'';renderAsp();
}
function loadExisting(){const r=records[recId()];if(r){applyRec(r);msg('Penilaian sebelumnya dimuat untuk diperbarui.')}else clearScores();if(CFG&&$('nim').value)refreshKarya()}
function clearScores(){S.aspekSnap=null;S.scores=Array(NA()).fill(0);S.open=0;$('openName').value='';$('komentar').value='';renderAsp()}
function msg(t,bad){const m=$('saveMsg');m.textContent=t;m.style.color=bad?'var(--red)':'var(--ok)'}
function valid(){
  if(!$('nama').value.trim()&&!$('nim').value.trim()){msg('Pilih atau isi mahasiswa terlebih dahulu.',1);return false}
  if(!$('dosen').value.trim()){msg('Pilih dosen pengampu terlebih dahulu.',1);$('dosenSel').focus();return false}
  return true;
}
const payload=()=>({penilaian:records,config:{aspek:aspekCfg,kode:kodeCfg,periode:perCfg,aktif,akhirBuka}});
async function pushAll(tries=2){
  if(!CFG){LS.set('spa-records',records);LS.set('spa-aspek',aspekCfg);LS.set('spa-kode',kodeCfg);LS.set('spa-periode',{periode:perCfg,aktif,akhirBuka});return'local'}
  try{const j=await api('save',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({rev,data:payload()})});rev=j.rev;$('storeInfo').textContent=`Tersimpan di server pindotutuko.id · revisi ${rev}.`;return'server'}
  catch(e){
    if(e.status===409&&e.current&&tries>1){ // gabungkan perubahan dosen lain lalu coba lagi
      const cur=obj(e.current.data),base={...obj(cur.penilaian)};rev=e.current.rev;
      pendingIds.forEach(id=>{if(records[id])base[id]=records[id];else delete base[id]});records=base;
      aspekCfg={...obj(obj(cur.config).aspek),...aspekCfg};kodeCfg={...obj(obj(cur.config).kode),...kodeCfg};perCfg={...obj(obj(cur.config).periode),...perCfg};
      return pushAll(tries-1);
    }
    throw e;
  }
}
let pendingIds=[];
async function commit(ids){pendingIds=ids;try{return await pushAll()}finally{pendingIds=[]}}
$('save').onclick=async()=>{
  if(!valid())return;const r=collect();records[r.id]=r;
  try{const w=await commit([r.id]);msg(`Tersimpan ${r.waktu} — ${r.nama||r.nim}: ${r.nilai??'–'} (${r.huruf||'–'})${r.terisi<r.aspek.length?', status sementara':''}${r.susulan.length?`, ${r.susulan.length} aspek susulan`:''}.`+(w==='local'?' (mode coba: tersimpan di peramban ini)':''));renderRekap()}
  catch(e){msg('Gagal menyimpan: '+(e.error||'')+(e.status===401?' — silakan login ulang.':''),1)}
};
$('reset').onclick=()=>{$('mhs').value='';$('nim').value='';$('nama').value='';clearScores();msg('')};

/* ---------- karya (dosen) ---------- */
async function refreshKarya(){
  if(!CFG)return;const nim=$('nim').value;if(!nim)return;
  try{const j=await api('karya?'+qs({periode:S.per,tahap:S.tahap,spa:S.spa,nim,kelas:S.kelas}));if(j.karya)karya[kKey(S.spa,nim,S.per,S.tahap)]=j.karya;else delete karya[kKey(S.spa,nim,S.per,S.tahap)];renderAsp()}catch(e){}
}
const picker=document.createElement('input');picker.type='file';picker.multiple=true;picker.accept='.pdf,.jpg,.jpeg,.png,application/pdf,image/jpeg,image/png';
let upCtx=null;
document.addEventListener('click',e=>{const k=e.target.dataset&&e.target.dataset.up;if(k==null)return;if(!valid())return;
  const list=S.aspekSnap||aspek(S.spa,S.tahap);upCtx={who:'dosen',periode:S.per,tahap:S.tahap,spa:S.spa,kelas:S.kelas==='_'?'':S.kelas,nim:$('nim').value.trim(),nama:$('nama').value.trim(),aspek:k,label:k==='o'?($('openName').value.trim()||'Aspek terbuka'):list[+k],kode:'',out:msg};
  if(!upCtx.nim){msg('NIM wajib diisi untuk mengunggah karya.',1);return}picker.value='';picker.click()});
picker.onchange=()=>uploadFiles([...picker.files],upCtx);

/* Perkecil foto besar di peramban sebelum diunggah (sisi terpanjang 3000 px, JPEG 0,85). */
async function shrink(f){
  if(!/^image\/(jpeg|png)$/.test(f.type)||f.size<Math.min(4*1048576,MAXUP*.9))return f;
  try{const bm=await createImageBitmap(f);let best=f;
    /* Perkecil bertahap sampai di bawah batas unggah: 3000 px/0,85 → 2400 px/0,8 → 1800 px/0,75. */
    for(const[px,q]of[[3000,.85],[2400,.8],[1800,.75]]){const sc=Math.min(1,px/Math.max(bm.width,bm.height));
      const c=document.createElement('canvas');c.width=Math.round(bm.width*sc);c.height=Math.round(bm.height*sc);c.getContext('2d').drawImage(bm,0,0,c.width,c.height);
      const b=await new Promise(r=>c.toBlob(r,'image/jpeg',q));if(b&&b.size<best.size)best=new File([b],f.name.replace(/\.(png|jpe?g)$/i,'')+'.jpg',{type:'image/jpeg'});
      if(best.size<=MAXUP*.95)break}
    return best}catch{return f}
}
async function uploadFiles(files,ctx){
  if(!files.length||!ctx)return;
  if(!CFG){ctx.out('Mode coba: unggah hanya berjalan di pindotutuko.id.',1);return}
  const max=MAXUP;let ok=0;
  for(let f of files){
    if(!/\.(jpe?g|png|pdf)$/i.test(f.name)){ctx.out(`${f.name}: jenis berkas harus PDF, JPG, atau PNG.`,1);continue}
    f=await shrink(f);
    if(f.size>max){ctx.out(`${f.name} (${fmtB(f.size)}) melebihi batas ${fmtB(max)}.`,1);continue}
    ctx.out(`Mengunggah ${f.name} (${fmtB(f.size)})…`);
    const fd=new FormData();for(const k of ['periode','tahap','spa','kelas','nim','nama','aspek','label','kode'])fd.append(k,ctx[k]||'');fd.append('file',f,f.name);
    try{const j=await api('unggah',{method:'POST',body:fd});karya[kKey(ctx.spa,ctx.nim,ctx.periode,ctx.tahap)]=j.karya;ok++;
      if(j.file&&j.file.driveErr)ctx.out(`${f.name} tersimpan di server; belum terkirim ke Drive (${j.file.driveErr}). Dosen dapat mengirim ulang nanti.`,1);}
    catch(e){ctx.out(`${f.name}: ${e.error||'gagal diunggah'}`,1)}
  }
  if(ok)loadProg();
  if(ok)ctx.out(`${ok} berkas tersimpan.`+(ctx.who==='mhs'?' Dosen sudah dapat menilai aspek ini.':''));
  renderU();renderAsp();
}

/* ---------- kirim ulang ke Drive & rekap ---------- */
$('copyDrive').onclick=async e=>{
  const b=e.target;if(!CFG){$('copyMsg').textContent='Mode coba: tidak ada server.';return}
  b.disabled=true;$('copyMsg').textContent='Mengirim berkas yang belum ada di Drive…';
  const label={};ROMAN.forEach(r=>{label[r]={...aspek(r)};label['akhir_'+r]={...aspek(r,'akhir')}});
  try{let tot=0,gag=[],sisa=0;do{const j=await api('sync',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({label})});karya=obj(j.karya||karya);tot+=j.tersalin;gag=j.gagal||[];sisa=j.sisa;if(gag.length)break}while(sisa>0);
    $('copyMsg').textContent=`${tot} berkas terkirim ke Drive prodi.`+(gag.length?` Gagal: ${gag.slice(0,3).join('; ')}`:'')+(sisa?` ${sisa} berkas menunggu.`:'');renderAsp()}
  catch(err){$('copyMsg').textContent=err.error||'Gagal.'}
  b.disabled=false;
};
$('driveRekap').onclick=async e=>{
  if(!valid())return;const b=e.target;b.disabled=true;b.textContent='Menyimpan ke Drive…';
  try{const r=collect();const j=await api('rekap-drive',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({periode:r.per,tahap:r.tahap,spa:r.spa,nim:r.nim,nama:r.nama,teks:rekapText(r)})});
    msg('Rekap tersimpan di folder mahasiswa di Google Drive prodi.');if(j.url&&/^https:\/\//.test(j.url))$('saveMsg').insertAdjacentHTML('beforeend',` <a href="${esc(j.url)}" target="_blank" rel="noopener">Buka rekap</a>`)}
  catch(err){msg(err.error||'Gagal menyimpan ke Drive.',1)}
  b.disabled=false;b.textContent='Simpan rekap ke Drive';
};

/* ---------- rekap ---------- */
function rekapText(r){
  const L=[`REKAP ${r.tahap==='akhir'?'PENILAIAN AKHIR':'PENILAIAN SHOWCASE'} — Studio Perancangan Arsitektur ${r.spa}`,`Semester ${perLabel(r.per||PER0)} · Program Studi Arsitektur UNMER Malang`,'',
  `NIM            : ${r.nim}`,`Nama           : ${r.nama}`,`Kelas          : ${r.kelas||'-'}`,`Dosen pengampu : ${r.dosen} (reviewer)`,`Waktu          : ${r.waktu}`,'','Skor aspek (Likert 1–10):'];
  r.aspek.forEach((a,i)=>L.push(`${String(i+1).padStart(2,'0')}. ${a}: ${r.skor[i]||'-'}`));
  if(r.openName)L.push(`${String(r.aspek.length+1).padStart(2,'0')}. [Aspek terbuka] ${r.openName}: ${r.openSkor||'-'}`);
  L.push('',`Nilai angka    : ${r.nilai??'-'}`,`Nilai huruf    : ${r.huruf||'-'}${r.terisi<r.aspek.length?' (sementara, '+r.terisi+'/'+r.aspek.length+' aspek)':''}`,...((r.susulan||[]).length?[`Susulan karya  : aspek ${r.susulan.join(', ')}`]:[]),'',`Komentar: ${r.komentar||'-'}`);
  const k=karya[kKey(r.spa,r.nim,r.per,r.tahap)],fl=k?Object.entries(k.files||{}).flatMap(([i,a])=>a.filter(f=>f.drive).map(f=>`${i==='o'?'Terbuka':String(+i+1).padStart(2,'0')} · ${f.name}: ${f.drive}`)):[];
  if(fl.length)L.push('','Berkas karya di Google Drive:',...fl);
  L.push('','Dibuat oleh Pindo Tutuko — Penilaian SPA v'+VERSI);return L.join('\n');
}
const rows=()=>Object.values(records).filter(r=>(!$('fTahap').value||(r.tahap||'showcase')===$('fTahap').value)&&(!$('fPer').value||(r.per||PER0)===$('fPer').value)&&(!$('fSpa').value||r.spa===$('fSpa').value)&&(!$('fDosen').value||r.dosen===$('fDosen').value)).sort((a,b)=>(a.spa+a.kelas+a.nim).localeCompare(b.spa+b.kelas+b.nim));
function csv(){
  const q=v=>{let s=String(v??'');if(/^[=+\-@]/.test(s))s="'"+s;return'"'+s.replace(/"/g,'""')+'"'};
  const rs=rows(),M=Math.max(1,...rs.map(r=>(r.aspek||[]).length));
  const head=['Periode','Penilaian','SPA','Kelas','NIM','Nama','Dosen pengampu (reviewer)',...Array.from({length:M},(_,i)=>'A'+(i+1)),'Aspek terbuka','Skor terbuka','Nilai angka','Huruf','Aspek terisi','Aspek susulan','Komentar','Waktu'];
  return [head.map(q).join(','),...rs.map(r=>[perLabel(r.per||PER0),TAHAP[r.tahap||'showcase'],r.spa,r.kelas,r.nim,r.nama,r.dosen,...Array.from({length:M},(_,i)=>(r.skor||[])[i]||''),r.openName,r.openSkor||'',r.nilai,r.huruf,r.terisi,(r.susulan||[]).join(' '),r.komentar,r.waktu].map(q).join(','))].join('\n');
}
function renderRekap(){
  const rs=rows();
  $('rekapT').innerHTML=rs.length?`<thead><tr><th>Penilaian</th><th>SPA</th><th>Kelas</th><th>NIM</th><th>Nama</th><th>Dosen pengampu</th><th>Karya</th><th>Terisi</th><th>Susulan</th><th>Nilai</th><th>Huruf</th><th>Aksi</th></tr></thead><tbody>`+
    rs.map(r=>{const k=karya[kKey(r.spa,r.nim,r.per,r.tahap)],nk=k?Object.keys(k.files||{}).filter(i=>i!=='o'&&(k.files[i]||[]).length).length:0;
      return `<tr><td>${r.tahap==='akhir'?'Akhir':'Showcase'}</td><td>${esc(r.spa)}</td><td>${esc(r.kelas)}</td><td>${esc(r.nim)}</td><td>${esc(r.nama)}</td><td>${esc(r.dosen)}</td><td class="r">${nk}/${(r.aspek||[]).length}</td><td class="r">${esc(r.terisi)}/${(r.aspek||[]).length}</td><td>${(r.susulan||[]).length?`<span class="chip sus">${esc(r.susulan.length)} aspek</span>`:'–'}</td><td class="r">${esc(r.nilai??'–')}</td><td>${esc(r.huruf)}</td><td><button class="lnk" data-open="${esc(r.id)}">Buka</button> · <button class="lnk" data-del="${esc(r.id)}" style="color:var(--red)">Hapus</button></td></tr>`}).join('')+'</tbody>'
    :'<tbody><tr><td class="empty">Belum ada penilaian tersimpan.</td></tr></tbody>';
  renderBelum();
}
/* Mahasiswa yang sudah mengunggah tetapi belum dinilai. */
function renderBelum(){
  const sudah=new Set(Object.values(records).map(r=>kKey(r.spa,r.nim,r.per,r.tahap)));
  const bl=Object.values(karya).filter(k=>Object.values(obj(k.files)).some(a=>(a||[]).length)&&!sudah.has(kKey(k.spa,k.nim,k.per,k.tahap))&&(!$('fTahap').value||(k.tahap||'showcase')===$('fTahap').value)&&(!$('fPer').value||(k.per||PER0)===$('fPer').value)&&(!$('fSpa').value||k.spa===$('fSpa').value)).sort((a,b)=>(a.spa+a.nim).localeCompare(b.spa+b.nim));
  $('belumT').innerHTML=bl.length?'<p class="hint" style="margin:0 0 6px">Sudah mengunggah karya, belum dinilai:</p>'+bl.map(k=>`<button class="chip" data-nilai="${esc(k.tahap||'showcase')}|${esc(k.per||PER0)}|${esc(k.spa)}|${esc(k.kelas||'')}|${esc(k.nim)}">${k.tahap==='akhir'?'Akhir · ':'Showcase · '}${(k.per||PER0)!==aktif?esc(perLabel(k.per||PER0))+' · ':''}SPA ${esc(k.spa)}-${esc(k.kelas||'?')} · ${esc(k.nim)} ${esc(k.nama||'')}</button>`).join(' '):'';
}
$('belumT').onclick=e=>{const v=e.target.dataset.nilai;if(!v)return;const[th,pr,sp,kl,nim]=v.split('|');S.tahap=th;$('tahap').value=th;S.per=pr;$('per').value=pr;renderDosenOpts();S.spa=sp;$('spa').value=sp;fillKelas();if(kl&&[...$('kelas').options].some(o=>o.value===kl)){S.kelas=kl;$('kelas').value=kl;fillMhs()}$('mhs').value=nim;pickMhs();show('nilai')};
$('fTahap').onchange=renderRekap;$('fPer').onchange=renderRekap;$('fSpa').onchange=renderRekap;$('fDosen').onchange=renderRekap;
let pendingDel=null;
$('rekapT').onclick=e=>{
  const o=e.target.dataset.open,d=e.target.dataset.del;
  if(o&&records[o]){applyRec(records[o]);show('nilai');refreshKarya();msg('Penilaian dimuat. Ubah lalu simpan ulang.')}
  if(d&&records[d]){pendingDel=d;$('dlgT').textContent=`Hapus penilaian ${records[d].nama||records[d].nim} (SPA ${records[d].spa}, ${records[d].dosen})? Berkas karya tidak ikut terhapus.`;$('dlg').hidden=false;$('dlgN').focus()}
};
$('dlgN').onclick=()=>{$('dlg').hidden=true;pendingDel=null};
$('dlgY').onclick=async()=>{const d=pendingDel;$('dlg').hidden=true;if(!d)return;const bak=records[d];delete records[d];try{await commit([d])}catch(e){records[d]=bak;$('storeInfo').textContent='Gagal menghapus: '+(e.error||'')}renderRekap()};
function download(name,text,type){const a=document.createElement('a');a.href=URL.createObjectURL(new Blob([text],{type}));a.download=name;document.body.appendChild(a);a.click();setTimeout(()=>{URL.revokeObjectURL(a.href);a.remove()},500)}
$('csvDl').onclick=()=>download(`Rekap_Penilaian_SPA${$('fSpa').value?'_'+$('fSpa').value:''}.csv`,'﻿'+csv(),'text/csv');
$('csvCopy').onclick=async e=>{try{await navigator.clipboard.writeText(csv());e.target.textContent='CSV disalin'}catch{e.target.textContent='Gagal menyalin'}};
$('dlOne').onclick=()=>{if(!valid())return;const r=collect();download(`Rekap_SPA${r.spa}_${r.nim||slug(r.nama)}.txt`,rekapText(r),'text/plain')};

/* ---------- unggah karya mahasiswa ---------- */
const U={tahap:'showcase',per:PER0,spa:'II',kelas:'',nim:'',nama:'',kode:''};
$('uSpa').innerHTML=ROMAN.map(r=>`<option value="${r}">Studio Perancangan Arsitektur ${r}</option>`).join('');$('uSpa').value='II';
function uFillKelas(){const ks=kelasP(U.per).filter(k=>k.spa===U.spa);$('uKelas').innerHTML=ks.map(k=>`<option value="${k.kelas}">Kelas ${k.kelas}</option>`).join('');U.kelas=$('uKelas').value;uFillMhs()}
function uFillMhs(){const k=kelasP(U.per).find(k=>k.spa===U.spa&&k.kelas===U.kelas);$('uMhs').innerHTML='<option value="">— pilih nama Anda —</option>'+(k?k.mhs.map(([n,m])=>`<option value="${n}">${n} · ${esc(m)}</option>`).join(''):'');U.nim='';U.nama='';renderU()}
$('uSpa').onchange=()=>{U.spa=$('uSpa').value;uFillKelas()};
$('uKelas').onchange=()=>{U.kelas=$('uKelas').value;uFillMhs()};
$('uMhs').onchange=()=>{const k=kelasP(U.per).find(k=>k.spa===U.spa&&k.kelas===U.kelas),m=k&&k.mhs.find(x=>x[0]===$('uMhs').value);U.nim=m?m[0]:'';U.nama=m?m[1]:'';uLoad()};
$('uKode').onchange=()=>{U.kode=$('uKode').value.trim().toUpperCase();try{sessionStorage.setItem('spa-kode',U.kode)}catch{}uLoad()};
const uMsg=(t,bad)=>{const m=$('uMsg');m.textContent=t;m.style.color=bad?'var(--red)':'var(--ok)'};
let uOk=false;
async function uLoad(){
  uOk=false;if(!U.nim){renderU();return}
  if(!CFG){uOk=true;renderU();return}
  if(!U.kode&&!DOSEN_MODE){uMsg('Isi kode unggah kelas dari dosen pengampu.',1);renderU();return}
  try{const j=await api('karya?'+qs({periode:U.per,tahap:U.tahap,spa:U.spa,nim:U.nim,kelas:U.kelas,kode:U.kode}));uOk=true;if(j.karya)karya[kKey(U.spa,U.nim,U.per,U.tahap)]=j.karya;else delete karya[kKey(U.spa,U.nim,U.per,U.tahap)];uMsg('')}
  catch(e){uMsg(e.error||'Gagal memuat data.',1)}
  renderU();if(uOk)loadProg();
}
function renderU(){
  const k=kelasP(U.per).find(k=>k.spa===U.spa&&k.kelas===U.kelas);
  $('uInfo').textContent=k?`Dosen pengampu: ${k.dosen} · Kode MK ${KODE[U.spa]}`:'';
  if(!U.nim||!uOk){$('uList').innerHTML=`<p class="empty">${U.nim?'Masukkan kode unggah kelas yang benar untuk mulai mengunggah.':'Pilih nama Anda dan isi kode unggah kelas untuk mulai mengunggah.'}</p>`;$('uCount').textContent='';return}
  const rec=karya[kKey(U.spa,U.nim,U.per,U.tahap)],list=aspek(U.spa,U.tahap);let n=0;
  $('uList').innerHTML=list.map((a,i)=>{const f=(rec&&rec.files&&rec.files[i])||[];if(f.length)n++;
    return `<div class="asp">${ilus(a)?`<div class="il">${ilus(a)}</div>`:''}<div class="no">${String(i+1).padStart(2,'0')}</div><div class="at">${esc(a)}${ket(a)?`<span class="ak">${esc(ket(a))}</span>`:''}</div><div class="kr">${f.length?thumbs(rec,f,i,U.kode,true):'<span class="chip sus">Belum diunggah — susulan</span>'}</div><div class="up"><button class="btn${f.length?' g':''}" data-uu="${i}">${f.length?'Tambah berkas':'Unggah karya'}</button></div></div>`}).join('');
  $('uCount').textContent=`${n}/${list.length} aspek sudah ada karya`+(n<list.length?` · ${list.length-n} susulan`:'');
}
const upick=document.createElement('input');upick.type='file';upick.multiple=true;upick.accept='.pdf,.jpg,.jpeg,.png,application/pdf,image/jpeg,image/png';
let uIdx=null;
$('uList').addEventListener('click',async e=>{
  const t=e.target;
  if(t.dataset.uu!=null){uIdx=t.dataset.uu;upick.value='';upick.click();return}
  if(t.dataset.kdel){const[asp,id]=t.dataset.kdel.split('|');t.disabled=true;
    try{const fd=new FormData();Object.entries({periode:U.per,tahap:U.tahap,spa:U.spa,kelas:U.kelas,nim:U.nim,aspek:asp,id,kode:U.kode}).forEach(([k,v])=>fd.append(k,v));
      const j=await api('hapus',{method:'POST',body:fd});karya[kKey(U.spa,U.nim,U.per,U.tahap)]=j.karya;uMsg('Berkas dihapus dari aplikasi.'+(j.drive?' Salinan di Drive prodi tetap disimpan.':''));renderU();loadProg()}
    catch(err){uMsg(err.error||'Gagal menghapus.',1);t.disabled=false}}
});
upick.onchange=()=>uploadFiles([...upick.files],{who:'mhs',periode:U.per,tahap:U.tahap,spa:U.spa,kelas:U.kelas,nim:U.nim,nama:U.nama,aspek:uIdx,label:aspek(U.spa,U.tahap)[+uIdx],kode:U.kode,out:uMsg});

/* ---------- pengaturan ---------- */
function renderKode(){
  const P=$('pPer').value||aktif,KL=kelasP(P);$('kodePer').textContent='periode '+perLabel(P)+' — dibagikan dosen kepada mahasiswa';
  $('kodeT').innerHTML='<thead><tr><th>Kelas</th><th>Dosen pengampu</th><th>Kode unggah</th></tr></thead><tbody>'+(KL.length?'':'<tr><td class="empty" colspan="3">Belum ada kelas pada periode ini.</td></tr>')+KL.map(k=>{const id=kodeId(P,k.spa,k.kelas);
    return `<tr><td>SPA ${k.spa}-${esc(k.kelas)}</td><td>${esc(k.dosen)}</td><td><input type="text" data-kode="${id}" value="${esc(kodeCfg[id]||'')}" maxlength="12" style="max-width:150px;text-transform:uppercase"> <button class="lnk" data-gen="${id}">Buat acak</button></td></tr>`}).join('')+'</tbody>';
}
$('kodeT').onclick=e=>{const id=e.target.dataset.gen;if(!id)return;const c='ABCDEFGHJKMNPQRSTUVWXYZ23456789';let s='';const a=new Uint32Array(6);crypto.getRandomValues(a);a.forEach(v=>s+=c[v%c.length]);$('kodeT').querySelector(`[data-kode="${id}"]`).value=s};
$('kodeSave').onclick=async()=>{
  $('kodeT').querySelectorAll('[data-kode]').forEach(i=>{const v=i.value.trim().toUpperCase().replace(/[^A-Z0-9]/g,'');if(v)kodeCfg[i.dataset.kode]=v;else delete kodeCfg[i.dataset.kode]});
  try{await commit([]);$('kodeMsg').textContent='Kode unggah tersimpan. Bagikan kode kelas kepada mahasiswa.';$('kodeMsg').style.color='var(--ok)';renderKode()}
  catch(e){$('kodeMsg').textContent='Gagal menyimpan: '+(e.error||'');$('kodeMsg').style.color='var(--red)'}
};
function showAsp(){const k=aKey($('aSpa').value,$('aTahap').value);$('aText').value=aspek($('aSpa').value,$('aTahap').value).join('\n');$('aMsg').textContent=aspekCfg[k]?'Memakai aspek yang disesuaikan.':'Memakai aspek bawaan.'}
$('aSpa').onchange=showAsp;$('aTahap').onchange=showAsp;
$('aSave').onclick=async()=>{const l=$('aText').value.split('\n').map(s=>s.trim()).filter(Boolean);if(l.length<AMIN||l.length>AMAX){$('aMsg').textContent=`Jumlah aspek harus ${AMIN}–${AMAX} (sekarang ${l.length}).`;return}
  aspekCfg[aKey($('aSpa').value,$('aTahap').value)]=l;try{await commit([]);showAsp();if($('aSpa').value===S.spa&&!S.aspekSnap)renderAsp()}catch(e){$('aMsg').textContent='Gagal menyimpan: '+(e.error||'')}};
$('aDef').onclick=async()=>{delete aspekCfg[aKey($('aSpa').value,$('aTahap').value)];try{await commit([])}catch(e){}showAsp();if($('aSpa').value===S.spa&&!S.aspekSnap)renderAsp()};
$('drvSave').onclick=async e=>{
  const uji=e.target.dataset.uji==='1';$('drvMsg').textContent=uji?'Menguji koneksi ke Google Drive…':'Menyimpan…';
  try{const j=await api('drive-set',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({url:$('drvUrl').value.trim(),secret:$('drvSecret').value.trim(),root:($('drvRoot').value.match(/folders\/([\w-]+)/)||[,$('drvRoot').value.trim()])[1],uji})});
    $('drvSecret').value='';driveInfo.aktif=j.aktif;$('drvMsg').textContent=(j.aktif?'Jembatan Drive aktif.':'Jembatan Drive belum aktif (URL dan kata rahasia wajib).')+(j.uji?(j.uji==='ok'?' Uji koneksi berhasil: berkas uji dibuat di folder “_uji koneksi”.':' Uji gagal: '+j.uji):'')}
  catch(err){$('drvMsg').textContent=err.error||'Gagal.'}
};
$('drvTest').onclick=()=>{$('drvSave').dataset.uji='1';$('drvSave').click();$('drvSave').dataset.uji=''};

/* ---------- akses dosen (admin) ---------- */
async function renderAkses(){
  if(!(CFG&&CFG.admin))return;
  try{const j=await api('pengguna');
    $('aksesT').innerHTML='<thead><tr><th>Akun</th><th>Nama</th><th>Peran saat ini</th><th>Akses penilaian SPA</th></tr></thead><tbody>'+j.users.map(u=>`<tr><td>${esc(u.login)}</td><td>${esc(u.nama)}</td><td>${esc(u.peran)}</td><td>${u.admin?'administrator (otomatis)':`<label><input type="checkbox" data-akses="${esc(u.login)}"${u.spa?' checked':''}> boleh menilai</label>`}</td></tr>`).join('')+'</tbody>'}
  catch(e){$('aksesMsg').textContent=e.error||'Gagal memuat daftar akun.'}
}
$('aksesT').onchange=async e=>{const l=e.target.dataset.akses;if(!l)return;e.target.disabled=true;
  try{const j=await api('akses',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({login:l,aktif:e.target.checked})});e.target.checked=j.spa;$('aksesMsg').textContent=`${l}: akses penilaian ${j.spa?'diberikan':'dicabut'}.`}
  catch(err){e.target.checked=!e.target.checked;$('aksesMsg').textContent=err.error||'Gagal.'}
  e.target.disabled=false};

/* ---------- mode tampilan ---------- */
function setTema(t){const r=document.documentElement;if(t==='light'||t==='dark')r.dataset.theme=t;else{delete r.dataset.theme;t='auto'}
  try{t==='auto'?localStorage.removeItem('spa-tema'):localStorage.setItem('spa-tema',t)}catch{}
  document.querySelectorAll('#tema button').forEach(b=>b.setAttribute('aria-pressed',b.dataset.t===t))}
$('tema').onclick=e=>{if(e.target.dataset.t)setTema(e.target.dataset.t)};
setTema(document.documentElement.dataset.theme||'auto');
/* ---------- grafik progres pengumpulan per SPA ---------- */
let progData=null,progOpen='';
/* Rincian saat baris SPA diklik: per kelas, per aspek, dan (khusus dosen) nama yang belum mengunggah. */
function progDetail(r,d){
  const KL=kelasP(aktif).filter(k=>k.spa===r),tah=akhirBuka?['showcase','akhir']:['showcase'];
  const mini=(n,T)=>{const pc=T?Math.round(n/T*100):0;return `<span class="mb"><i style="width:${pc}%"></i></span><span class="n">${n}/${T} · ${pc}%</span>`};
  return `<div class="pdet">`+tah.map(t=>{const x=(d[r]&&d[r][t])||{},kc=obj(x.kelas),ac=obj(x.asp),T=KL.reduce((a,k)=>a+k.mhs.length,0),L=aspek(r,t);
    let h=`<h3>${esc(TAHAP[t])}</h3><div class="pcols"><div><h4>Per kelas</h4>`+KL.map(k=>`<div class="pl"><span>Kelas ${esc(k.kelas)} <small>${esc(k.dosen.split(',')[0])}</small></span>${mini(kc[k.kelas]||0,k.mhs.length)}</div>`).join('')+`</div>`;
    h+=`<div><h4>Per aspek <small>(mahasiswa yang sudah mengunggah)</small></h4>`+L.map((a,i)=>`<div class="pl"><span>${String(i+1).padStart(2,'0')} ${esc(a)}</span>${mini(ac[String(i)]||0,T)}</div>`).join('')+`</div></div>`;
    if(DOSEN_MODE){const bel=KL.map(k=>{const b=k.mhs.filter(m=>{const kk=karya[kKey(r,m[0],aktif,t)];return !(kk&&Object.values(obj(kk.files)).some(a=>(a||[]).length))});return b.length?`<p><b>Kelas ${esc(k.kelas)}</b> (${b.length}): ${b.map(m=>esc(m[1])).join(', ')}</p>`:''}).join('');
      h+=`<details class="pbel"><summary>Belum mengunggah — khusus dosen</summary>${bel||'<p>Semua mahasiswa sudah mengunggah.</p>'}</details>`}
    return h}).join('')+`</div>`;
}
function progToggle(r){progOpen=progOpen===r?'':r;renderProg()}
['prog','prog2'].forEach(id=>{const el=$(id);if(!el)return;el.addEventListener('click',e=>{const p=e.target.closest('[data-pspa]');if(p)progToggle(p.dataset.pspa)});
  el.addEventListener('keydown',e=>{const p=e.target.closest('[data-pspa]');if(p&&(e.key==='Enter'||e.key===' ')){e.preventDefault();progToggle(p.dataset.pspa)}})});
function progLocal(per){const o={};ROMAN.forEach(r=>o[r]={showcase:{mhs:0,aspek:0,berkas:0,kelas:{},asp:{}},akhir:{mhs:0,aspek:0,berkas:0,kelas:{},asp:{}}});
  Object.values(karya).forEach(k=>{if(!k||!o[k.spa]||(k.per||PER0)!==per)return;const t=k.tahap==='akhir'?'akhir':'showcase',x=o[k.spa][t];let na=0,nb=0;
    Object.entries(obj(k.files)).forEach(([a,arr])=>{const c=(arr||[]).length;nb+=c;if(c){if(a!=='o')na++;x.asp[a]=(x.asp[a]||0)+1}});
    if(nb){x.mhs++;x.aspek+=na;x.berkas+=nb;const kl=String(k.kelas||'');x.kelas[kl]=(x.kelas[kl]||0)+1}});return o}
async function loadProg(){try{progData=CFG?obj((await api('progres?'+qs({periode:aktif}))).data):progLocal(aktif)}catch(e){progData=progLocal(aktif)}renderProg()}
function renderProg(){
  const d=progData||progLocal(aktif),KL=kelasP(aktif);let tot=0,sud=0;
  const html=ROMAN.map(r=>{const T=KL.filter(k=>k.spa===r).reduce((a,k)=>a+k.mhs.length,0);
    const bar=(t,c)=>{const N=aspek(r,t).length;if(t==='akhir'&&!akhirBuka)return `<div class="pb2 ${c}"><span class="tr"></span><span class="hint" style="margin:0">belum dibuka</span></div>`;const x=(d[r]&&d[r][t])||{mhs:0,aspek:0},n=Math.min(x.mhs,T||x.mhs),pc=T?Math.round(n/T*100):0;if(t==='showcase'){tot+=T;sud+=n}
      const tip=`${TAHAP[t]} SPA ${r}: ${n} dari ${T} mahasiswa sudah mengunggah · ${x.aspek} dari ${T*N} karya aspek terkumpul (${T?Math.round(x.aspek/(T*N)*100):0}%)`;
      return `<div class="pb2 ${c}" title="${esc(tip)}" role="img" aria-label="${esc(tip)}"><span class="tr"><i style="width:${pc}%"></i></span><span>${n}/${T} mhs · ${pc}%</span></div>`};
    return `<div class="pr${T?' prk':''}"${T?` role="button" tabindex="0" aria-expanded="${progOpen===r}" data-pspa="${r}" title="Klik untuk rincian SPA ${r}"`:''}><b>SPA ${r} <span class="pchev" aria-hidden="true">${progOpen===r?'▾':'▸'}</span></b>${T?bar('showcase','s1')+bar('akhir','s2'):'<span class="hint" style="grid-row:span 2;margin:0">Tidak ada kelas pada periode ini.</span>'}</div>`+(progOpen===r&&T?progDetail(r,d):'')}).join('');
  ['prog','prog2'].forEach(id=>{if($(id))$(id).innerHTML=html});
  ['progPer','progPer2'].forEach(id=>{if($(id))$(id).textContent='periode '+perLabel(aktif)});
  renderProgSpa();
  $('progInfo').textContent=`Showcase: ${sud} dari ${tot} mahasiswa sudah mengunggah karya. Klik baris SPA untuk melihat rincian per kelas dan per aspek.`;
}

try{if(localStorage.getItem('spa-progNilai')==='0')$('progNilai').open=false}catch{}
$('progNilai').addEventListener('toggle',()=>{try{localStorage.setItem('spa-progNilai',$('progNilai').open?'1':'0')}catch{}});

/* Progres khusus SPA yang sedang dinilai (menu Penilaian): per kelas, untuk periode yang dipilih. */
function renderProgSpa(){
  if(!$('prog3'))return;const P=S.per,R=S.spa,KL=kelasP(P).filter(k=>k.spa===R);
  $('progPer3').textContent=`SPA ${R} · ${perLabel(P)}`;
  const hit=(kl,t)=>{let n=0,a=0;const nims=new Set((kl?kl.mhs:KL.flatMap(k=>k.mhs)).map(m=>m[0]));
    Object.values(karya).forEach(k=>{if(!k||k.spa!==R||(k.per||PER0)!==P||(k.tahap==='akhir'?'akhir':'showcase')!==t||!nims.has(String(k.nim)))return;let na=0,nb=0;Object.entries(obj(k.files)).forEach(([x,arr])=>{const c=(arr||[]).length;nb+=c;if(x!=='o'&&c)na++});if(nb){n++;a+=na}});return{n,a,T:nims.size}};
  const bar=(kl,t,c)=>{if(t==='akhir'&&!akhirBuka)return `<div class="pb2 ${c}"><span class="tr"></span><span class="hint" style="margin:0">belum dibuka</span></div>`;
    const {n,a,T}=hit(kl,t),N=aspek(R,t).length,pc=T?Math.round(n/T*100):0,tip=`${TAHAP[t]} SPA ${R}${kl?'-'+kl.kelas:''}: ${n} dari ${T} mahasiswa sudah mengunggah · ${a} dari ${T*N} karya aspek terkumpul (${T?Math.round(a/(T*N)*100):0}%)`;
    return `<div class="pb2 ${c}" title="${esc(tip)}" role="img" aria-label="${esc(tip)}"><span class="tr"><i style="width:${pc}%"></i></span><span>${n}/${T} mhs · ${pc}%</span></div>`};
  const row=(lbl,kl)=>`<div class="pr"><b>${esc(lbl)}</b>${bar(kl,'showcase','s1')+bar(kl,'akhir','s2')}</div>`;
  $('prog3').innerHTML=KL.length?KL.map(k=>row('Kelas '+k.kelas,k)).join('')+(KL.length>1?row('Semua kelas',null):''):'<p class="hint">Tidak ada kelas SPA '+R+' pada periode ini.</p>';
}

/* ---------- batas ukuran unggah (administrator) ---------- */
function renderBatas(){document.querySelectorAll('.maxTxt').forEach(e=>e.textContent=mbTxt(MAXUP));
  if(!$('batasMB'))return;$('batasMB').value=(CFG&&CFG.maxmb)||10;
  $('batasInfo').textContent=CFG&&CFG.maxsrv?`Batas yang berlaku sekarang: ${mbTxt(MAXUP)} per berkas. Batas unggah PHP server hosting: ${mbTxt(CFG.maxsrv)}${CFG.maxsrv<50*1048576?' — batas di atas angka ini tidak akan berlaku sebelum upload_max_filesize dan post_max_size di hosting (cPanel → Select PHP Version → Options) dinaikkan.':'.'}`:''}
$('batasSave').onclick=async()=>{const mb=Math.round(+$('batasMB').value);if(!(mb>=1&&mb<=50)){$('batasInfo').textContent='Isi angka 1–50 MB.';return}
  try{const j=await api('batas-set',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({mb})});CFG.maxmb=j.mb;CFG.maxsrv=j.server;MAXUP=j.maxup;renderBatas();$('batasInfo').textContent='Tersimpan. '+$('batasInfo').textContent}
  catch(e){$('batasInfo').textContent='Gagal: '+(e.error||'')}};

/* ---------- pengaturan periode semester & dosen pengampu ---------- */
let pDraft=[];
function pLoad(){const P=$('pPer').value||aktif;pDraft=kelasP(P).map(k=>({...k,mhs:k.mhs.map(m=>[...m])}));$('pLabel').value=perLabel(P);renderPer();renderKode()}
function renderPer(){
  const P=$('pPer').value||aktif;
  $('pInfo').innerHTML=`Periode aktif untuk halaman mahasiswa: <b>${esc(perLabel(aktif))}</b> (${aktif}).`+(P===PER0&&!perCfg[PER0]?' Periode ini memakai data bawaan SIAKAD 20261; perubahan yang disimpan akan menggantikannya.':'');
  $('pAktif').disabled=P===aktif;
  const o=v=>ROMAN.map(r=>`<option${r===v?' selected':''}>${r}</option>`).join('');
  $('pKelasT').innerHTML='<thead><tr><th>SPA</th><th>Kelas</th><th>Dosen pengampu</th><th>Ruang</th><th>Jadwal</th><th>Mahasiswa</th><th></th></tr></thead><tbody>'+
    (pDraft.length?'':'<tr><td class="empty" colspan="7">Belum ada kelas. Klik “Tambah kelas”.</td></tr>')+
    pDraft.map((k,i)=>`<tr><td><select data-pf="spa" data-i="${i}" style="width:auto">${o(k.spa)}</select></td>
      <td><input type="text" data-pf="kelas" data-i="${i}" value="${esc(k.kelas)}" maxlength="6" style="max-width:70px"></td>
      <td><input type="text" data-pf="dosen" data-i="${i}" value="${esc(k.dosen)}" list="dosenList" style="min-width:230px"></td>
      <td><input type="text" data-pf="ruang" data-i="${i}" value="${esc(k.ruang||(PER0===P&&!perCfg[PER0]?(INFO[k.spa+'-'+k.kelas]||[])[0]||'':''))}" style="max-width:120px"></td>
      <td><input type="text" data-pf="jadwal" data-i="${i}" value="${esc(k.jadwal||(PER0===P&&!perCfg[PER0]?(INFO[k.spa+'-'+k.kelas]||[])[1]||'':''))}" style="max-width:170px"></td>
      <td><button class="lnk" data-pm="${i}">${k.mhs.length} mahasiswa</button></td>
      <td><button class="lnk" data-pdel="${i}" style="color:var(--red)">Hapus</button></td></tr>
      <tr data-pmrow="${i}" hidden><td colspan="7"><label class="l">Daftar mahasiswa SPA ${k.spa}-${esc(k.kelas)} — satu per baris: <span class="n">NIM Nama</span> (boleh tempel dari SIAKAD/Excel)<textarea data-pf="mhs" data-i="${i}" style="min-height:140px">${esc(k.mhs.map(m=>m[0]+' '+m[1]).join('\n'))}</textarea></label></td></tr>`).join('')+'</tbody>';
}
const parseMhs=t=>t.split(/\r?\n/).map(l=>l.trim().replace(/\t+/g,' ')).filter(Boolean).map(l=>{const m=l.match(/^(\d{6,15})[\s,;.\-–]+(.+)$/);return m?[m[1],m[2].trim().replace(/\s+/g,' ')]:null}).filter(Boolean);
$('pKelasT').addEventListener('input',e=>{const t=e.target,i=+t.dataset.i,f=t.dataset.pf;if(!f||!pDraft[i])return;
  if(f==='mhs'){pDraft[i].mhs=parseMhs(t.value);const b=$('pKelasT').querySelector(`[data-pm="${i}"]`);if(b)b.textContent=pDraft[i].mhs.length+' mahasiswa'}else pDraft[i][f]=f==='kelas'?t.value.trim().toUpperCase():t.value});
$('pKelasT').addEventListener('change',e=>{const t=e.target;if(t.dataset.pf==='spa'){pDraft[+t.dataset.i].spa=t.value}});
$('pKelasT').addEventListener('click',e=>{const t=e.target;
  if(t.dataset.pm!=null){const r=$('pKelasT').querySelector(`[data-pmrow="${t.dataset.pm}"]`);r.hidden=!r.hidden}
  if(t.dataset.pdel!=null){pDraft.splice(+t.dataset.pdel,1);renderPer()}});
$('pPer').onchange=pLoad;
$('pTambah').onclick=()=>{const last=pDraft[pDraft.length-1];pDraft.push({spa:last?last.spa:'I',kelas:'',dosen:'',ruang:'',jadwal:'',mhs:[]});renderPer()};
const pOut=(t,bad)=>{$('pMsg').textContent=t;$('pMsg').style.color=bad?'var(--red)':'var(--ok)'};
function pCek(){const seen=new Set();for(const k of pDraft){if(!k.kelas)return'Ada kelas tanpa nama kelas (mis. A, B).';const id=k.spa+'-'+k.kelas;if(seen.has(id))return`Kelas SPA ${id} tercantum dua kali.`;seen.add(id);if(!k.dosen.trim())return`Dosen pengampu SPA ${id} belum diisi.`}return''}
$('pSimpan').onclick=async()=>{
  const P=$('pPer').value||aktif,err=pCek();if(err){pOut(err,1);return}
  const bak=perCfg[P];perCfg[P]={label:$('pLabel').value.trim()||perLabelAuto(P),kelas:pDraft.map(k=>({spa:k.spa,kelas:k.kelas,dosen:k.dosen.trim(),ruang:(k.ruang||'').trim(),jadwal:(k.jadwal||'').trim(),mhs:k.mhs}))};
  try{await commit([]);pOut(`Periode ${perLabel(P)} tersimpan: ${pDraft.length} kelas, ${pDraft.reduce((a,k)=>a+k.mhs.length,0)} mahasiswa.`);afterPer()}
  catch(e){if(bak)perCfg[P]=bak;else delete perCfg[P];pOut('Gagal menyimpan: '+(e.error||''),1)}
};
$('pAktif').onclick=async()=>{const P=$('pPer').value,old=aktif;if(!P||P===aktif)return;
  if(!kelasP(P).length){pOut('Periode ini belum punya kelas. Isi dan simpan kelasnya dulu.',1);return}
  aktif=P;try{await commit([]);U.per=aktif;pOut(`${perLabel(P)} kini periode aktif. Halaman mahasiswa memakai daftar kelas periode ini.`);afterPer();uFillKelas();loadProg()}catch(e){aktif=old;pOut('Gagal: '+(e.error||''),1)}};
$('nKode').oninput=()=>{const v=$('nKode').value.trim();if(okPer(v)&&!$('nLabel').dataset.ubah)$('nLabel').value=perLabelAuto(v)};
$('nLabel').oninput=()=>{$('nLabel').dataset.ubah='1'};
$('nBuat').onclick=async()=>{
  const P=$('nKode').value.trim();if(!okPer(P)){pOut('Kode periode harus 5 angka seperti di SIAKAD: tahun + semester (1 = gasal, 2 = genap, 3 = antara), mis. 20262.',1);return}
  if(perList().includes(P)&&(perCfg[P]||P===PER0)){pOut(`Periode ${P} sudah ada; pilih di daftar “Periode yang diatur”.`,1);return}
  const src=$('pPer').value||aktif,copy=$('nSalin').checked,withM=$('nMhs').checked;
  perCfg[P]={label:$('nLabel').value.trim()||perLabelAuto(P),kelas:copy?kelasP(src).map(k=>({spa:k.spa,kelas:k.kelas,dosen:k.dosen,ruang:'',jadwal:'',mhs:withM?k.mhs.map(m=>[...m]):[]})):[]};
  try{await commit([]);$('nKode').value='';$('nLabel').value='';delete $('nLabel').dataset.ubah;afterPer();$('pPer').value=P;pLoad();pOut(`Periode ${perLabel(P)} dibuat${copy?` dengan ${perCfg[P].kelas.length} kelas dari ${perLabel(src)}`:''}. Lengkapi dosen dan mahasiswa, lalu klik “Simpan periode”.`)}
  catch(e){delete perCfg[P];pOut('Gagal: '+(e.error||''),1)}
};
function afterPer(){renderPerOpts();renderDosenOpts();renderPer();renderKode();if(S.per===($('pPer').value||aktif)){fillKelas()}}

/* ---------- tab & peran ---------- */
function show(v){document.querySelectorAll('nav button[data-v]').forEach(b=>b.setAttribute('aria-selected',b.dataset.v===v));document.querySelectorAll('.view').forEach(s=>s.hidden=s.id!=='v-'+v);if(v==='rekap')renderRekap();try{history.replaceState(null,'','#'+v)}catch{}}
document.querySelector('nav').onclick=e=>{if(e.target.dataset.v)show(e.target.dataset.v)};
function akun(){
  const el=$('akun');
  if(!CFG){el.innerHTML='<span>Mode coba (tanpa server)</span>';return}
  el.innerHTML=(CFG.user?`<span>${esc(CFG.user)}</span> · <a href="${esc(CFG.logout)}">Keluar</a>`:`<a href="${esc(CFG.login)}">Login dosen</a>`)+` · <a href="${esc(CFG.home)}" title="Halaman depan aplikasi Penilaian SPA">Beranda</a>`;
}

/* ---------- mulai ---------- */
(async()=>{
  try{U.kode=sessionStorage.getItem('spa-kode')||''}catch{}$('uKode').value=U.kode;
  akun();$('versi').textContent=VERSI;
  if(!DOSEN_MODE){document.querySelectorAll('[data-dosen]').forEach(b=>b.hidden=true);document.documentElement.classList.add('mhs');$('peranJ').textContent='Form untuk mahasiswa';$('peranK').textContent='Unggah karya per aspek dengan kode kelas dari dosen pengampu. Penilaian dilakukan dosen di halaman terpisah.';show('unggah')}
  else{const h=(location.hash||'').slice(1);show(['unggah','nilai','rekap','atur','panduan'].includes(h)?h:'nilai')}
  if(!(CFG&&CFG.admin)){$('drvCard').hidden=true;$('aksesCard').hidden=true;$('batasCard').hidden=true;$('tutupCard').hidden=true}
  else{const tm=()=>{$('tutupApp').checked=!!CFG.tutup;$('tutupMsg').textContent=CFG.tutup?'Aplikasi DITUTUP sementara: bagi selain administrator, /spa/ tampil sebagai halaman 404 (seolah tidak ada).':'Aplikasi terbuka untuk mahasiswa dan dosen.';$('tutupMsg').style.color=CFG.tutup?'var(--red)':'var(--ok)'};tm();
    $('tutupApp').onchange=async()=>{try{const j=await api('tutup',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({tutup:$('tutupApp').checked})});CFG.tutup=j.tutup;tm()}catch(e){$('tutupMsg').textContent='Gagal: '+(e.error||'');tm()}};renderAkses()}
  renderBatas();
  const perInit=()=>{S.per=aktif;U.per=aktif;renderPerOpts();renderDosenOpts();$('spa').value=S.spa;fillKelas();uFillKelas();pLoad();renderProg()};
  perInit();renderTahapOpts();showAsp();
  if(!CFG){const lp=LS.get('spa-periode',{});perCfg=obj(lp.periode);aktif=okPer(lp.aktif)?lp.aktif:PER0;akhirBuka=!!lp.akhirBuka;renderTahapOpts();perInit();records=LS.get('spa-records',{});aspekCfg=LS.get('spa-aspek',{});kodeCfg=LS.get('spa-kode',{});renderKode();$('storeInfo').textContent='Mode coba: data hanya tersimpan di peramban ini.';renderAsp();renderRekap();return}
  if(!DOSEN_MODE){try{const j=await api('roster');akhirBuka=!!j.akhirBuka;aspekCfg=obj(j.aspek);renderTahapOpts();if(okPer(j.aktif)){aktif=j.aktif;if(j.periode&&Array.isArray(j.periode.kelas))perCfg[aktif]=j.periode;perInit()}}catch(e){}loadProg()}
  if(DOSEN_MODE){
    try{const j=await api('data');rev=j.rev;const dt=obj(j.data),cf=obj(dt.config);records=obj(dt.penilaian);aspekCfg=obj(cf.aspek);kodeCfg=obj(cf.kode);perCfg=obj(cf.periode);akhirBuka=!!cf.akhirBuka;renderTahapOpts();aktif=okPer(cf.aktif)?cf.aktif:PER0;perInit();karya=obj(j.karya);driveInfo=j.drive||driveInfo;if(CFG.admin){$('drvUrl').value=driveInfo.url||'';$('drvRoot').value=driveInfo.root||'';$('drvMsg').textContent=driveInfo.aktif?'Jembatan Drive aktif.':(driveInfo.url?'URL tersimpan; isi kata rahasia lalu klik “Simpan dan uji koneksi”.':'Belum diatur.')}
      $('storeInfo').textContent=`Data server pindotutuko.id · revisi ${rev}${j.at?' · '+new Date(j.at).toLocaleString('id-ID'):''}${j.by?' oleh '+j.by:''}. Drive prodi: ${driveInfo.aktif?'tersambung':'belum diatur'}.`;
      showAsp();renderKode();renderAsp();renderRekap();renderU();loadProg();}
    catch(e){$('storeInfo').textContent='Gagal memuat data server: '+(e.error||'');msg('Gagal memuat data server: '+(e.error||''),1)}
  }
})();
