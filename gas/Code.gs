/**
 * Jembatan Google Drive — Penilaian SPA (pindotutuko.id/spa/)
 * Dipasang di akun Google arsitektur@unmer.ac.id (Apps Script → Deploy → Web app).
 *
 * Menerima berkas karya mahasiswa dari server pindotutuko.id dan menyimpannya ke
 * Drive prodi: <Folder induk>/<Penilaian SPA Gasal 2026-2027>/<SPA II>/<NIM - Nama>/<A05 - aspek - berkas>.
 * Setiap periode semester mendapat folder sendiri di bawah folder induk "Penilaian SPA Arsitektur UNMER".
 *
 * Pemasangan: jalankan fungsi siapkan() sekali (izinkan akses Drive). Fungsi itu membuat
 *   folder induk "Penilaian SPA Gasal 2026-2027" + SPA I–VI + folder per mahasiswa (17 kelas,
 *   data form Showcase / SIAKAD 20261), lalu menyimpan ROOT_ID dan SECRET di Script properties.
 *   SECRET ditampilkan di Log eksekusi: salin ke aplikasi (Pengaturan → Jembatan Google Drive prodi).
 * Script properties:
 *   SECRET    = kata rahasia, sama dengan yang diisi di aplikasi
 *   ROOT_ID   = ID folder induk
 *
 * Dibuat oleh Pindo Tutuko.
 */

function doPost(e) {
  try {
    var body = JSON.parse(e.postData.contents);
    var props = PropertiesService.getScriptProperties();
    var secret = props.getProperty('SECRET');
    if (!secret || body.secret !== secret) return out_({ ok: false, error: 'Kata rahasia tidak cocok.' });

    var root = folderInduk_(body.root || props.getProperty('ROOT_ID'));
    var folder = root;
    (body.folders || []).forEach(function (name) {
      folder = subFolder_(folder, String(name).replace(/[\/\\]/g, '-').slice(0, 120));
    });

    var bytes = Utilities.base64Decode(body.data || '');
    var blob = Utilities.newBlob(bytes, body.mime || 'application/octet-stream', String(body.name || 'berkas').slice(0, 200));
    var file = folder.createFile(blob);
    return out_({ ok: true, id: file.getId(), url: file.getUrl(), folder: folder.getUrl() });
  } catch (err) {
    return out_({ ok: false, error: String(err && err.message || err) });
  }
}

var INDUK = 'Penilaian SPA Gasal 2026-2027';
var ROSTER = {
  'I-A': ["25043000003 MARKUS APRIYALDI PURNAMA"],
  'I-B': ["23043000012 SIMON SALMON NAWIPA"],
  'II-A': ["23043000003 MOCHAMMAD ALFANSYAH", "23043000033 HAYDHAR YAHYA", "25043000006 RISKA RAHMADANI", "25043000012 APRIANDO RENYAAN", "25043000014 MUKHAMMAD ARIF AFROKHU", "25043000018 I DEWA GEDE MAHESA DEVYANDRA", "25043000019 DEVALDO BOBO", "25043000021 EZY PRAWATA", "25043000023 NUDIA ADZROATUS SUKNA", "25043000025 ZULFIKAR", "25043000026 UMBU NDAMUNG KILIMANDU", "25043000027 NUR SABILA EKA RAMADHANI", "25043000030 IMANUEL DANIEL SIMON NYARO"],
  'II-B': ["25043000004 VAREL CANDY PERMANA", "25043000005 CHITRY RAMBU IRU LEPA", "25043000007 DIAJENG INDRI DEWI KUMALA", "25043000009 RAFI HAMDANY", "25043000010 AYLA NAZRA ANAISYA", "25043000013 NOVA TRI ANGGIE WAHYUDI", "25043000016 RESTU VIONA RAMBU HANA", "25043000017 MUHAMMAD SURYA GYMNASTIAR", "25043000020 TINO DOLA KALA", "25043000022 DIDANE AN SYUHADA", "25043000024 AQIS SEPTANIA UTARI", "25043000031 FIRELLA OPPIE MEILANDRA"],
  'II-E': ["25043000001 FINIDA RUSYDINA", "25043000002 TECA WIDYA NINGSIH", "25043000015 SILVIANA KHOTIJAH"],
  'III-A': ["23043000027 ANDREW DOMINICEZ", "24043000010 NIZAMUDIN SASCHA ARYASETA", "24043000020 MUHAMMAD FARIS", "24043000023 AHMAD FARIS ZAKARIYAH", "24043000024 FAJAR DWI BAYU LAKSONO", "24043000032 EXEL REGA HANDYAN", "24043000043 FAUZAN SYIFAAL MOZA"],
  'IV-A': ["22043000052 NI PUTU EKA NIRMALA SANTI", "24043000008 MUHAMMAD HISYAM WIBISONO", "24043000012 LUNA MARSYA APRILIAN", "24043000022 ASYURA BHIRAWANGGA TRI KUSUMA", "24043000027 SUBHAN ZACKY", "24043000035 JEREMY OCTORIO TRISTAN SURADILAGA", "24043000038 STEFIANUS MARSCIANO SYARIADI", "24043000041 YOELANDA GLORIA NETANELIYA", "24043000042 YOGIK RAHMADI"],
  'IV-B': ["21043000028 DEVITSON DATU RIDDI", "22043000039 ROSAMUSTIKA BII MENO", "24043000011 RAHMADHANI NUR WAHIDAH", "24043000015 HANIFAH NUR FADILAH FAHMA", "24043000017 MUHAMMAD RAVI DANURGAVIN", "24043000018 RAFA DIZZI MAHENDA VATRA", "24043000028 DHUNIELL PEDROZA", "24043000029 HAFIDH SIRAAJUDIN MUHADZAB", "24043000031 ODISYA ZAHIDAN MAHESA SANTOSO", "24043000039 MUHAMMAD HARIS EKO SAPUTRO"],
  'IV-C': ["22043000020 TRI SUCI RAMADANI", "23043000015 COMARIUS BERE SERAN", "24043000003 VANNY AMALIA CAHYONO", "24043000006 JURLODI ARNOLDUS KLAU", "24043000009 MELINA BERTHA ARYANINGSIH", "24043000014 DWI ATIKA LARASATI", "24043000021 GRASYA TANRIFENA", "24043000025 ILHAM AINUL YAQIN", "24043000033 MEY LIO NITA", "24043000037 SILFA ALMUFIDDAH SYAL SABILLAH"],
  'IV-E': ["23043000039 AJI NUR PRAKOSO", "24043000004 HAFIT MUHAJIRIN", "24043000005 ELEN IGUSTI WULANDARI", "24043000013 HILDA NILAM R. R.", "24043000026 SHILVI ROHMATIKA"],
  'V-A': ["21043000013 STEFANUS MAYABUBUN", "21043000032 LODI BALINGGA", "22043000014 NABILA SHAFIYA CAYANING ASTUTI", "22043000029 NATHANIA ANGELA JAMA", "22043000051 MUHAMMAD IZZUDDIN", "22043000057 BAMBANG SUPRIANSYAH", "23043000006 NUR MAGHFIROH AL MASHURI", "23043000011 CLARINTA CHRISTANTY", "23043000016 ADVENTIA THESALONICA TUNARSONO", "23043000029 RICARDUS SERATEKU EDONG", "23043000031 INGGRID VARDAY NI AWER"],
  'V-F': ["26043000027 FERNANDO NGAMELUBUN", "26043000029 LINTANG LATHIEFAH PUTRI", "26043000030 MUHAMMAD ZUHDI"],
  'VI-A': ["22043000055 FAYYADH ABYAN MARI", "23043000007 BOTINA ABUELGASEM ALI ALBAKOUSH", "23043000014 MARIA BUYANDAYA DONGALEMBA", "23043000017 FERDYAN ANGGORO JOYO", "23043000018 AGNES RAHMI PUTRI ANANDA", "23043000022 ADINDA LUTVIKA", "23043000023 AGUS SUSANTO", "23043000024 AMIROH INDA MILLATI", "23043000040 NOFAL ALI AKBAR"],
  'VI-B': ["20043000036 DINDA HAPITIANI", "21043000005 THEODORE LAUDATE LUDWIG WILMELRS LALELA", "21043000014 HALID AULDRI RAMADHAN", "22043000016 YUNUS ADITYA", "22043000037 ARDIANSYAH BAHRI HAMISI", "23043000019 KYLA LILIANDRA AZZAHRA", "23043000020 INTAN MANGGARRANI GUNAWAN", "23043000025 MUHAMMAD BACHTIAR SARIF HIDAYATULLAH", "23043000035 KUMARA ARIAN NATHA", "23043000036 CLARITA AJMI ZAQINAH", "23043000044 ELIZABETH CHANTIKA"],
  'VI-C': ["21043000041 APRION LALA PRAING", "22043000032 ELLEN FADILATUNASUHA", "22043000036 DONNER IBROHIM OTIAS NIBROOS", "23043000002 NIQUEITA CHAMELIA PUTRI", "23043000008 MUHAMMAD HABIB KHASFI KASFA", "23043000021 ASFARA RABBANI PRIDYAPUTRA", "23043000032 PATRISIUS UMBU KATANA DENA GABA", "23043000038 MUHAMMAD ALIEF FALETEHAN", "23043000041 ADE RIZKY DESEBRIYAN"],
  'VI-E': ["22043000004 INNAYAH KHUSNAWATI", "23043000030 MUHAMMAD FAHAD"],
  'VI-F': ["25043000029 MOCH ADITYA HARI PRATAMA"],
};

/* Jalankan sekali dari editor: membuat struktur folder dan kata rahasia. */
function siapkan() {
  var props = PropertiesService.getScriptProperties();
  var root = props.getProperty('ROOT_ID') ? folderInduk_(props.getProperty('ROOT_ID')) : subFolder_(DriveApp.getRootFolder(), INDUK);
  props.setProperty('ROOT_ID', root.getId());
  var n = 0;
  Object.keys(ROSTER).forEach(function (kelas) {
    var spa = subFolder_(root, 'SPA ' + kelas.split('-')[0]);
    ROSTER[kelas].forEach(function (m) {
      subFolder_(spa, m.slice(0, 11) + ' - ' + m.slice(12));
      n++;
    });
  });
  if (!props.getProperty('SECRET')) props.setProperty('SECRET', Utilities.getUuid().replace(/-/g, '') + Utilities.getUuid().replace(/-/g, ''));
  Logger.log('Folder induk: ' + root.getUrl());
  Logger.log('Folder mahasiswa siap: ' + n);
  Logger.log('SECRET (salin ke aplikasi): ' + props.getProperty('SECRET'));
}

/* Uji cepat dari browser: buka URL Web App → tampil status. */
function doGet() {
  return out_({ ok: true, app: 'Jembatan Drive Penilaian SPA', akun: Session.getEffectiveUser().getEmail() });
}

function folderInduk_(id) {
  if (id) {
    try { return DriveApp.getFolderById(id); } catch (e) { /* jatuh ke bawaan */ }
  }
  return subFolder_(DriveApp.getRootFolder(), INDUK);
}

function subFolder_(parent, name) {
  var lock = LockService.getScriptLock();
  lock.waitLock(20000);
  try {
    var it = parent.getFoldersByName(name);
    return it.hasNext() ? it.next() : parent.createFolder(name);
  } finally {
    lock.releaseLock();
  }
}

function out_(o) {
  return ContentService.createTextOutput(JSON.stringify(o)).setMimeType(ContentService.MimeType.JSON);
}

/**
 * Jalankan sekali bila uji koneksi melaporkan "tidak memiliki izin ... DriveApp".
 * Memicu persetujuan izin baca+tulis Drive (centang izin Google Drive), lalu
 * buat versi deploy baru (Deploy → Manage deployments → New version).
 */
function izinkanDrive() {
  var root = DriveApp.getFolderById(PropertiesService.getScriptProperties().getProperty('ROOT_ID'));
  var f = root.createFolder('_uji_izin'); f.setTrashed(true);
  Logger.log('Drive OK (baca+tulis): ' + root.getName());
}

/**
 * Sekali saja (v1.6.0): susun ulang menjadi satu folder induk dengan folder per periode semester.
 * Membuat "Penilaian SPA Arsitektur UNMER" di lokasi folder lama, memindahkan folder
 * "Penilaian SPA Gasal 2026-2027" (beserta isinya) dan "_uji koneksi" ke dalamnya, lalu ROOT_ID = folder induk baru.
 * Salin ID/URL folder induk baru ke aplikasi (Pengaturan → Jembatan Google Drive prodi → Folder induk).
 */
function aturFolderPeriode() {
  var props = PropertiesService.getScriptProperties();
  var lama = DriveApp.getFolderById(props.getProperty('ROOT_ID'));
  if (lama.getName() === 'Penilaian SPA Arsitektur UNMER') { Logger.log('Sudah tersusun. Folder induk: ' + lama.getUrl()); return; }
  var it = lama.getParents();
  var atas = it.hasNext() ? it.next() : DriveApp.getRootFolder();
  var induk = subFolder_(atas, 'Penilaian SPA Arsitektur UNMER');
  var uji = lama.getFoldersByName('_uji koneksi');
  while (uji.hasNext()) uji.next().moveTo(induk);
  lama.moveTo(induk);
  props.setProperty('ROOT_ID', induk.getId());
  Logger.log('Folder induk baru: ' + induk.getUrl());
  Logger.log('ID folder induk (salin ke aplikasi): ' + induk.getId());
}
