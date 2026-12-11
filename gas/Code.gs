/**
 * Jembatan Google Drive — Penilaian SPA (pindotutuko.id/khusus/spa/)
 * Dipasang di akun Google arsitektur@unmer.ac.id (Apps Script → Deploy → Web app).
 *
 * Menerima berkas karya mahasiswa dari server pindotutuko.id dan menyimpannya ke
 * Drive prodi: <Folder induk>/<SPA II>/<NIM - Nama>/<A05 - aspek - berkas>.
 *
 * Pengaturan (Project Settings → Script properties):
 *   SECRET    = kata rahasia panjang, sama dengan yang diisi di aplikasi (menu Pengaturan → Jembatan Drive)
 *   ROOT_ID   = (opsional) ID folder induk; bila kosong dibuat folder "Penilaian SPA" di My Drive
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

/* Uji cepat dari browser: buka URL Web App → tampil status. */
function doGet() {
  return out_({ ok: true, app: 'Jembatan Drive Penilaian SPA', akun: Session.getEffectiveUser().getEmail() });
}

function folderInduk_(id) {
  if (id) {
    try { return DriveApp.getFolderById(id); } catch (e) { /* jatuh ke bawaan */ }
  }
  return subFolder_(DriveApp.getRootFolder(), 'Penilaian SPA');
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
