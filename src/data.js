/* Data kelas & aspek — sumber: form Showcase FORM.LADS.PSA (Drive) dan SIAKAD 20261 (dicek 11-12-2026) */
const ROMAN=['I','II','III','IV','V','VI'];
const FOKUS={I:'Fokus bawaan: bangunan sederhana skala kecil — ruang, bentuk, dan konstruksi dasar.',II:'Fokus bawaan: bangunan fungsi tunggal skala kecil–menengah — respons tapak dan iklim tropis.',III:'Fokus bawaan: bangunan fungsi majemuk bertingkat rendah — integrasi struktur dan utilitas.',IV:'Fokus bawaan: bangunan bertingkat menengah dalam konteks kawasan — pendekatan kontekstual dan berkelanjutan.',V:'Fokus bawaan: bangunan kompleks/bertingkat tinggi atau bentang lebar — integrasi teknologi bangunan.',VI:'Fokus bawaan: perancangan kawasan/kompleks terpadu — integrasi arsitektur dan kota.'};
/* Aspek produk karya (ditetapkan Kokok, 11-12-2026) — sama untuk SPA I–VI; dapat disesuaikan per SPA di Pengaturan. */
const ASPEK_KARYA=['Pendahuluan (deskripsi, dsb.)','Konsep (bentuk, dsb.)','Analisis tapak','Program ruang, hubungan ruang, dsb.','Site plan','Layout plan','Denah parsial','Tampak parsial','Potongan parsial','Tampak dan potongan keseluruhan','Perspektif interior','Perspektif eksterior','Detail arsitektural','Maket'];
const DEF=Object.fromEntries(ROMAN.map(r=>[r,ASPEK_KARYA]));
/* Penjelasan isi tiap aspek (disusun untuk aplikasi ini, bukan kutipan RPS); tampil di bawah nama aspek bila namanya sama dengan daftar bawaan. */
const ASPEK_KET={
'Pendahuluan (deskripsi, dsb.)':'Latar belakang dan deskripsi proyek: fungsi bangunan, pengguna, lokasi, dan luas lahan, serta rumusan masalah, tujuan, dan kriteria perancangan.',
'Konsep (bentuk, dsb.)':'Gagasan utama atau tema perancangan dan cara gagasan itu diterjemahkan menjadi bentuk, massa, fasad, struktur, dan material; dapat berupa sketsa, diagram transformasi bentuk, dan narasi singkat.',
'Analisis tapak':'Kondisi tapak dan sekitarnya (ukuran dan kontur, orientasi matahari dan angin, akses, kebisingan, view, vegetasi, utilitas, serta aturan KDB, KLB, GSB) beserta tanggapan desain terhadap tiap kondisi.',
'Program ruang, hubungan ruang, dsb.':'Daftar kebutuhan dan besaran ruang yang diturunkan dari aktivitas pengguna, matriks atau diagram hubungan ruang, zoning, dan alur sirkulasi.',
'Site plan':'Rencana tapak: letak bangunan di dalam tapak, batas lahan dan garis sempadan, jalan masuk, parkir, sirkulasi luar, lansekap, dan konteks sekitar; lengkap dengan skala, arah utara, dan notasi.',
'Layout plan':'Denah lantai dasar yang digambar menyatu dengan penataan luar (perkerasan, taman, parkir, pagar), memperlihatkan hubungan ruang dalam dan ruang luar.',
'Denah parsial':'Sebagian denah yang diperbesar dengan skala lebih detail: dimensi, nama ruang, perabot, pintu dan jendela, serta notasi.',
'Tampak parsial':'Sebagian tampak yang diperbesar untuk memperlihatkan rincian fasad: material, bukaan, dan elemen pembentuk wajah bangunan.',
'Potongan parsial':'Sebagian potongan yang diperbesar: susunan struktur, lantai, dinding, dan atap, ketinggian dan peil lantai, serta keterangan material.',
'Tampak dan potongan keseluruhan':'Tampak semua sisi dan potongan memanjang serta melintang seluruh bangunan, dengan peil lantai, ketinggian, dan hubungan dengan permukaan tapak.',
'Perspektif interior':'Gambar tiga dimensi atau render ruang dalam utama yang memperlihatkan suasana, material, pencahayaan, perabot, dan skala manusia.',
'Perspektif eksterior':'Gambar tiga dimensi atau render bangunan dari luar (sudut pandang mata manusia atau mata burung) di dalam konteks tapak dan lingkungannya.',
'Detail arsitektural':'Gambar detail elemen arsitektur atau konstruksi (misalnya sambungan, kusen, tangga, atap, fasad) berskala besar dengan ukuran dan keterangan material.',
'Maket':'Model fisik bangunan dan tapak pada skala tertentu (unggah fotonya dari beberapa sudut); dinilai kerapian, ketepatan skala, dan kemampuannya menyampaikan konsep.'};
const ket=a=>ASPEK_KET[a]||'';
const D={PS:'Ir. PHILIPUS AGUS SUKANDAR, MT.',SD:'SEPTI DWI CAHYANI, ST., MT.',PT:'Prof. PINDO TUTUKO, ST., MT., Ph.D., PgDip.',SM:'SARI MAWADDAHNI, S.T., M.Ars.',NB:'Dr. Ir. NURHAMDOKO BONIFACIUS, MT.',EW:'Dr. Ir. ERLINA LAKSMIANI WAHJUTAMI, MT.',IS:'Dr. Ir. IMAM SANTOSO, MT.',DP:'Dr. DINA POERWONINGSIH, ST., MT.',RW:'Prof. Ir. RESPATI WIKANTIYOSO, MSA., Ph.D.',EN:'Dr. Ir. ERNA WINANSIH, M.T.',HB:'Ir. HERY BUDIYANTO, MSA., Ph.D.',RJ:'RAZQYAN MAS BIMATYUGRA JATI, S.T., Ars., M.Ars'};
const R=(s,k,d,list)=>({spa:s,kelas:k,dosen:D[d],mhs:list.split(';').map(x=>{x=x.trim();return[x.slice(0,11),x.slice(12)]})});
const KELAS=[
R('I','A','PS','25043000003 MARKUS APRIYALDI PURNAMA'),
R('I','B','SD','23043000012 SIMON SALMON NAWIPA'),
R('II','A','PT','23043000003 MOCHAMMAD ALFANSYAH;23043000033 HAYDHAR YAHYA;25043000006 RISKA RAHMADANI;25043000012 APRIANDO RENYAAN;25043000014 MUKHAMMAD ARIF AFROKHU;25043000018 I DEWA GEDE MAHESA DEVYANDRA;25043000019 DEVALDO BOBO;25043000021 EZY PRAWATA;25043000023 NUDIA ADZROATUS SUKNA;25043000025 ZULFIKAR;25043000026 UMBU NDAMUNG KILIMANDU;25043000027 NUR SABILA EKA RAMADHANI;25043000030 IMANUEL DANIEL SIMON NYARO'),
R('II','B','SM','25043000004 VAREL CANDY PERMANA;25043000005 CHITRY RAMBU IRU LEPA;25043000007 DIAJENG INDRI DEWI KUMALA;25043000009 RAFI HAMDANY;25043000010 AYLA NAZRA ANAISYA;25043000013 NOVA TRI ANGGIE WAHYUDI;25043000016 RESTU VIONA RAMBU HANA;25043000017 MUHAMMAD SURYA GYMNASTIAR;25043000020 TINO DOLA KALA;25043000022 DIDANE AN SYUHADA;25043000024 AQIS SEPTANIA UTARI;25043000031 FIRELLA OPPIE MEILANDRA'),
R('II','E','SM','25043000001 FINIDA RUSYDINA;25043000002 TECA WIDYA NINGSIH;25043000015 SILVIANA KHOTIJAH'),
R('III','A','NB','23043000027 ANDREW DOMINICEZ;24043000010 NIZAMUDIN SASCHA ARYASETA;24043000020 MUHAMMAD FARIS;24043000023 AHMAD FARIS ZAKARIYAH;24043000024 FAJAR DWI BAYU LAKSONO;24043000032 EXEL REGA HANDYAN;24043000043 FAUZAN SYIFAAL MOZA'),
R('IV','A','EW','22043000052 NI PUTU EKA NIRMALA SANTI;24043000008 MUHAMMAD HISYAM WIBISONO;24043000012 LUNA MARSYA APRILIAN;24043000022 ASYURA BHIRAWANGGA TRI KUSUMA;24043000027 SUBHAN ZACKY;24043000035 JEREMY OCTORIO TRISTAN SURADILAGA;24043000038 STEFIANUS MARSCIANO SYARIADI;24043000041 YOELANDA GLORIA NETANELIYA;24043000042 YOGIK RAHMADI'),
R('IV','B','IS','21043000028 DEVITSON DATU RIDDI;22043000039 ROSAMUSTIKA BII MENO;24043000011 RAHMADHANI NUR WAHIDAH;24043000015 HANIFAH NUR FADILAH FAHMA;24043000017 MUHAMMAD RAVI DANURGAVIN;24043000018 RAFA DIZZI MAHENDA VATRA;24043000028 DHUNIELL PEDROZA;24043000029 HAFIDH SIRAAJUDIN MUHADZAB;24043000031 ODISYA ZAHIDAN MAHESA SANTOSO;24043000039 MUHAMMAD HARIS EKO SAPUTRO'),
R('IV','C','DP','22043000020 TRI SUCI RAMADANI;23043000015 COMARIUS BERE SERAN;24043000003 VANNY AMALIA CAHYONO;24043000006 JURLODI ARNOLDUS KLAU;24043000009 MELINA BERTHA ARYANINGSIH;24043000014 DWI ATIKA LARASATI;24043000021 GRASYA TANRIFENA;24043000025 ILHAM AINUL YAQIN;24043000033 MEY LIO NITA;24043000037 SILFA ALMUFIDDAH SYAL SABILLAH'),
R('IV','E','DP','23043000039 AJI NUR PRAKOSO;24043000004 HAFIT MUHAJIRIN;24043000005 ELEN IGUSTI WULANDARI;24043000013 HILDA NILAM R. R.;24043000026 SHILVI ROHMATIKA'),
R('V','A','RW','21043000013 STEFANUS MAYABUBUN;21043000032 LODI BALINGGA;22043000014 NABILA SHAFIYA CAYANING ASTUTI;22043000029 NATHANIA ANGELA JAMA;22043000051 MUHAMMAD IZZUDDIN;22043000057 BAMBANG SUPRIANSYAH;23043000006 NUR MAGHFIROH AL MASHURI;23043000011 CLARINTA CHRISTANTY;23043000016 ADVENTIA THESALONICA TUNARSONO;23043000029 RICARDUS SERATEKU EDONG;23043000031 INGGRID VARDAY NI AWER'),
R('V','F','RW','26043000027 FERNANDO NGAMELUBUN;26043000029 LINTANG LATHIEFAH PUTRI;26043000030 MUHAMMAD ZUHDI'),
R('VI','A','EN','22043000055 FAYYADH ABYAN MARI;23043000007 BOTINA ABUELGASEM ALI ALBAKOUSH;23043000014 MARIA BUYANDAYA DONGALEMBA;23043000017 FERDYAN ANGGORO JOYO;23043000018 AGNES RAHMI PUTRI ANANDA;23043000022 ADINDA LUTVIKA;23043000023 AGUS SUSANTO;23043000024 AMIROH INDA MILLATI;23043000040 NOFAL ALI AKBAR'),
R('VI','B','HB','20043000036 DINDA HAPITIANI;21043000005 THEODORE LAUDATE LUDWIG WILMELRS LALELA;21043000014 HALID AULDRI RAMADHAN;22043000016 YUNUS ADITYA;22043000037 ARDIANSYAH BAHRI HAMISI;23043000019 KYLA LILIANDRA AZZAHRA;23043000020 INTAN MANGGARRANI GUNAWAN;23043000025 MUHAMMAD BACHTIAR SARIF HIDAYATULLAH;23043000035 KUMARA ARIAN NATHA;23043000036 CLARITA AJMI ZAQINAH;23043000044 ELIZABETH CHANTIKA'),
R('VI','C','RJ','21043000041 APRION LALA PRAING;22043000032 ELLEN FADILATUNASUHA;22043000036 DONNER IBROHIM OTIAS NIBROOS;23043000002 NIQUEITA CHAMELIA PUTRI;23043000008 MUHAMMAD HABIB KHASFI KASFA;23043000021 ASFARA RABBANI PRIDYAPUTRA;23043000032 PATRISIUS UMBU KATANA DENA GABA;23043000038 MUHAMMAD ALIEF FALETEHAN;23043000041 ADE RIZKY DESEBRIYAN'),
R('VI','E','HB','22043000004 INNAYAH KHUSNAWATI;23043000030 MUHAMMAD FAHAD'),
R('VI','F','HB','25043000029 MOCH ADITYA HARI PRATAMA')];
/* SIAKAD 20261 — Data Kelas Sebaran (Jadwal), Prodi S1 Arsitektur, dicek 11-12-2026: ruang ¦ jadwal ¦ peserta */
const KODE={I:'4322205',II:'4322303',III:'4322403',IV:'4322503',V:'4322603',VI:'4322703'};
const RJ='Rabu & Jumat 07:30–15:00';
const INFO={'I-A':['PSA-ST302A',RJ,1],'I-B':['PSA-ST302B',RJ,1],'II-A':['Studio3.3A',RJ,13],'II-B':['Studio3.3B',RJ,12],'II-E':['FTJA 302','Rabu 15:10–18:00',3],'III-A':['FTJA3S2',RJ,7],'IV-A':['PSA-ST303A',RJ,9],'IV-B':['PSA-ST304B',RJ,10],'IV-C':['PSA-ST303C',RJ,10],'IV-E':['FTJA 303','Rabu 15:10–17:10',5],'V-A':['FTJA 303',RJ,11],'V-F':['PSA-ST304A','Rabu 15:10–18:00',3],'VI-A':['PSA-ST304A',RJ,9],'VI-B':['PSA-ST304C',RJ,11],'VI-C':['PSA-ST304D',RJ,9],'VI-E':['FTJA 304','Rabu 15:10–17:30',2],'VI-F':['PSA-ST307A','Senin 15:10–17:00',1]};
const DOSEN=[...new Set(Object.values(D))].sort((a,b)=>a.replace(/^(Prof\.|Dr\.|Ir\.)\s*/g,'').replace(/^(Ir\.|Dr\.)\s*/,'').localeCompare(b.replace(/^(Prof\.|Dr\.|Ir\.)\s*/g,'').replace(/^(Ir\.|Dr\.)\s*/,'')));
const SCALE=[[80,100,'A+'],[76,79,'A-'],[71,75,'B+'],[66,70,'B'],[63,65,'B-'],[60,62,'C+'],[56,59,'C'],[45,55,'D']];
const $=id=>document.getElementById(id);
const esc=s=>String(s??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const LS={get(k,d){try{const v=localStorage.getItem(k);return v?JSON.parse(v):d}catch{return d}},set(k,v){try{localStorage.setItem(k,JSON.stringify(v))}catch{}}};
const slug=s=>String(s||'').toUpperCase().replace(/[^A-Z0-9]+/g,'-').replace(/^-|-$/g,'').slice(0,40)||'X';
const huruf=n=>{if(n==null)return'';const r=Math.round(n);for(const[a,b,h]of SCALE)if(r>=a&&r<=b)return h;return r>100?'A+':'E'};
/* Konversi skor Likert 1–10 ke grup nilai A–E: skor × 10 dibaca dengan Panduan Rentang Nilai form (huruf tanpa tanda +/-),
   kecuali grup E hanya untuk skor 1 (atau aspek yang tidak diisi dosen) — keputusan Kokok 11-12-2026; skor 2–5 menjadi D. */
const grup=sk=>{if(!sk||sk<=1)return'E';const h=huruf(sk*10).charAt(0);return h==='E'?'D':h};
const GRUP=(()=>{const g=[];for(let s=1;s<=10;s++){const h=grup(s),l=g[g.length-1];if(l&&l.h===h)l.b=s;else g.push({h,a:s,b:s})}return g})();
