<?php
/**
 * Penilaian Studio Perancangan Arsitektur (SPA I–VI) — /spa/ (alamat lama /khusus/spa/ dialihkan)
 * Showcase Prodi Arsitektur UNMER Malang.
 * Antarmuka: ~/khusus-apps/spa/index.html ; data: ~/khusus-data/spa/ (di luar public_html).
 *
 * Akses:
 *  - Mahasiswa (tanpa login): menu Unggah karya, dengan kode unggah kelas dari dosen.
 *  - spa_view / spa_edit (peran "Penilaian SPA — Dosen"): menilai, rekap, pengaturan.
 *  - Administrator: memasang berkas aplikasi dan mengatur jembatan Google Drive.
 * Berkas karya disimpan di server lalu diteruskan ke Google Drive prodi (arsitektur@unmer.ac.id)
 * melalui Google Apps Script (lihat gas/Code.gs di repo pindotutuko-hub/spa).
 *
 * Dibuat oleh Pindo Tutuko.
 *
 * @package pindotutuko
 */

if ( ! defined( 'ABSPATH' ) ) {
	exit;
}
define( 'PT_SPA_APP', dirname( untrailingslashit( ABSPATH ), 2 ) . '/khusus-apps/spa' );
define( 'PT_SPA_DATA', dirname( untrailingslashit( ABSPATH ), 2 ) . '/khusus-data/spa' );
define( 'PT_SPA_MAXB', 50 * 1024 * 1024 ); /* batas tertinggi yang boleh diatur administrator: 50 MB */
/* Batas unggah karya per berkas (MB) yang diatur administrator; bawaan 10 MB (keputusan Kokok), 1–50 MB. */
function pt_spa_maxmb() {
	$m = (int) get_option( 'pt_spa_maxmb', 10 );
	return max( 1, min( 50, $m ? $m : 10 ) );
}
function pt_spa_maxb() {
	return min( pt_spa_maxmb() * 1024 * 1024, PT_SPA_MAXB );
}
/* Periode bawaan (data kelas tertanam di aplikasi). Periode lain disimpan di config.periode dan memakai awalan kunci. */
define( 'PT_SPA_PER0', '20261' );

/* ---------------- peran ---------------- */
add_action(
	'init',
	function () {
		if ( get_option( 'pt_spa_roles_v' ) === '1' ) {
			return;
		}
		if ( ! get_role( 'spa_dosen' ) ) {
			add_role( 'spa_dosen', 'Penilaian SPA — Dosen', array( 'read' => true, 'spa_view' => true, 'spa_edit' => true ) );
		}
		$admin = get_role( 'administrator' );
		if ( $admin ) {
			$admin->add_cap( 'spa_view' );
			$admin->add_cap( 'spa_edit' );
		}
		update_option( 'pt_spa_roles_v', '1' );
	},
	6
);

add_filter(
	'login_redirect',
	function ( $to, $req, $user ) {
		if ( $user instanceof WP_User && ! user_can( $user, 'edit_posts' ) && user_can( $user, 'spa_view' ) && ! user_can( $user, 'iamon_view' ) && ! user_can( $user, 'jurnal_view' ) && ! user_can( $user, 'mintakat_view' ) ) {
			return ( $req && ( false !== strpos( $req, '/khusus/' ) || false !== strpos( $req, '/spa/' ) ) ) ? $req : home_url( '/spa/' );
		}
		return $to;
	},
	23,
	3
);

/* ---------------- rute ---------------- */
add_action( 'init', 'pt_spa_route', 96 );
function pt_spa_route() {
	$path = wp_parse_url( isset( $_SERVER['REQUEST_URI'] ) ? wp_unslash( $_SERVER['REQUEST_URI'] ) : '', PHP_URL_PATH );
	if ( ! is_string( $path ) || ! preg_match( '#^/(khusus/)?spa(/.*)?$#', $path, $m ) ) {
		return;
	}
	$rest = isset( $m[2] ) ? $m[2] : '';
	if ( ! empty( $m[1] ) ) { /* alamat lama */
		$q = isset( $_SERVER['QUERY_STRING'] ) && '' !== $_SERVER['QUERY_STRING'] ? '?' . wp_unslash( $_SERVER['QUERY_STRING'] ) : ''; // phpcs:ignore
		wp_safe_redirect( home_url( '/spa' . ( '' === $rest ? '/' : $rest ) ) . $q, preg_match( '#^/api/#', $rest ) ? 307 : 301 );
		exit;
	}
	nocache_headers();
	header( 'X-Robots-Tag: noindex, nofollow' );
	header( 'Cache-Control: no-store, private' );
	if ( '' === $rest ) {
		wp_safe_redirect( home_url( '/spa/' ), 301 );
		exit;
	}
	/* Ditutup sementara oleh administrator: semua pengunjung (mahasiswa, dosen) ditolak; administrator tetap bisa masuk. */
	if ( get_option( 'pt_spa_tutup' ) && ! current_user_can( 'manage_options' ) ) {
		$is_api = (bool) preg_match( '#^/api/#', $rest );
		status_header( 503 );
		header( 'Retry-After: 86400' );
		if ( $is_api ) {
			header( 'Content-Type: application/json; charset=utf-8' );
			echo wp_json_encode( array( 'error' => 'Aplikasi Penilaian SPA sedang ditutup sementara.' ) );
			exit;
		}
		header( 'Content-Type: text/html; charset=utf-8' );
		echo '<!DOCTYPE html><html lang="id"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><meta name="robots" content="noindex"><title>Penilaian SPA — ditutup sementara</title><style>body{font-family:system-ui,sans-serif;background:#fffcf9;color:#2b1a13;display:grid;place-items:center;min-height:100vh;margin:0;padding:20px}main{max-width:520px;text-align:center}h1{font-size:22px;color:#b0502a}a{color:#b0502a}</style></head><body><main><h1>Penilaian Studio Perancangan Arsitektur</h1><p>Aplikasi ini sedang <b>ditutup sementara</b>. Silakan kembali lagi nanti atau hubungi dosen pengampu.</p><p><a href="' . esc_url( home_url( '/' ) ) . '">Beranda pindotutuko.id</a></p></main></body></html>';
		exit;
	}
	if ( preg_match( '#^/api/(.*)$#', $rest, $a ) ) {
		pt_spa_api( $a[1] );
	}
	$f = ltrim( $rest, '/' );
	/* Gambar ilustrasi aspek: /spa/ilus/ilus-denah.jpg */
	if ( preg_match( '#^ilus/(ilus-[a-z0-9-]{2,30}\.jpg)$#', $f, $im ) ) {
		$p = PT_SPA_APP . '/ilus/' . $im[1];
		if ( ! is_file( $p ) ) {
			status_header( 404 );
			exit;
		}
		header_remove( 'Cache-Control' );
		header_remove( 'Pragma' );
		header_remove( 'Expires' );
		status_header( 200 );
		header( 'Content-Type: image/jpeg' );
		header( 'Content-Length: ' . filesize( $p ) );
		header( 'Cache-Control: public, max-age=2592000' );
		header( 'X-Content-Type-Options: nosniff' );
		readfile( $p );
		exit;
	}
	if ( '' !== $f && 'index.html' !== $f ) {
		status_header( 404 );
		exit;
	}
	pt_spa_index();
}

function pt_spa_json( $v, $code = 200 ) {
	status_header( $code );
	header( 'Content-Type: application/json; charset=utf-8' );
	echo wp_json_encode( $v );
	exit;
}
function pt_spa_dosen() {
	return is_user_logged_in() && current_user_can( 'spa_view' );
}
function pt_spa_nonce_ok() {
	$n = isset( $_SERVER['HTTP_X_PT_NONCE'] ) ? sanitize_text_field( wp_unslash( $_SERVER['HTTP_X_PT_NONCE'] ) ) : '';
	return (bool) wp_verify_nonce( $n, 'pt_spa' );
}
function pt_spa_need_dosen( $edit = false ) {
	if ( ! is_user_logged_in() ) {
		pt_spa_json( array( 'error' => 'Silakan login sebagai dosen.' ), 401 );
	}
	if ( ! current_user_can( $edit ? 'spa_edit' : 'spa_view' ) ) {
		pt_spa_json( array( 'error' => 'Akun Anda tidak punya akses penilaian SPA.' ), 403 );
	}
	if ( $edit && ! pt_spa_nonce_ok() ) {
		pt_spa_json( array( 'error' => 'Sesi kedaluwarsa. Muat ulang halaman.' ), 403 );
	}
}

/* ---------------- penyimpanan JSON ---------------- */
function pt_spa_read( $name ) {
	$p = PT_SPA_DATA . '/' . $name . '.json';
	$d = is_file( $p ) ? json_decode( (string) file_get_contents( $p ), true ) : null;
	if ( ! is_array( $d ) ) {
		$d = array( 'rev' => 0, 'at' => '', 'by' => '', 'data' => array() );
	}
	if ( ! isset( $d['data'] ) || ! is_array( $d['data'] ) ) {
		$d['data'] = array();
	}
	return $d;
}
/* Ubah berkas JSON secara atomik di bawah kunci; $fn menerima data dan mengembalikan data baru atau WP_Error. */
function pt_spa_ubah( $name, $fn, $by = '' ) {
	if ( ! is_dir( PT_SPA_DATA ) ) {
		wp_mkdir_p( PT_SPA_DATA );
	}
	$fh = fopen( PT_SPA_DATA . '/.lock', 'c' );
	if ( ! $fh || ! flock( $fh, LOCK_EX ) ) {
		return new WP_Error( 'sibuk', 'Server sibuk, coba lagi.' );
	}
	$cur = pt_spa_read( $name );
	$new = call_user_func( $fn, $cur['data'], (int) $cur['rev'] );
	if ( is_wp_error( $new ) ) {
		flock( $fh, LOCK_UN );
		fclose( $fh );
		return $new;
	}
	$p = PT_SPA_DATA . '/' . $name . '.json';
	if ( is_file( $p ) && 'penilaian' === $name ) {
		copy( $p, PT_SPA_DATA . '/riwayat-' . gmdate( 'Ymd-His' ) . '-r' . (int) $cur['rev'] . '.json' );
		$old = glob( PT_SPA_DATA . '/riwayat-*.json' );
		if ( is_array( $old ) && count( $old ) > 30 ) {
			sort( $old );
			foreach ( array_slice( $old, 0, count( $old ) - 30 ) as $o ) {
				unlink( $o );
			}
		}
	}
	$out = array( 'rev' => (int) $cur['rev'] + 1, 'at' => gmdate( 'c' ), 'by' => $by, 'data' => $new );
	$js  = wp_json_encode( $out );
	$wr  = ( false !== $js ) ? file_put_contents( $p . '.tmp', $js ) : false;
	if ( false === $wr || $wr !== strlen( $js ) || ! rename( $p . '.tmp', $p ) ) {
		@unlink( $p . '.tmp' );
		flock( $fh, LOCK_UN );
		fclose( $fh );
		return new WP_Error( 'tulis', 'Server gagal menulis data (ruang disk?). Data lama tetap utuh.' );
	}
	flock( $fh, LOCK_UN );
	fclose( $fh );
	return $out;
}

/* Kunci SPA_NIM; SPA romawi I–VI. */
function pt_spa_ok_spa( $s ) {
	return in_array( $s, array( 'I', 'II', 'III', 'IV', 'V', 'VI' ), true );
}
function pt_spa_per( $p ) {
	$p = (string) $p;
	return preg_match( '/^20\d{2}[1-3]$/', $p ) ? $p : PT_SPA_PER0;
}
function pt_spa_pre( $per ) {
	return PT_SPA_PER0 === $per ? '' : $per . '_';
}
/* Tahap penilaian: 'showcase' (bawaan) atau 'akhir' (penilaian akhir SPA). */
function pt_spa_tahap( $t ) {
	return 'akhir' === (string) $t ? 'akhir' : 'showcase';
}
function pt_spa_key( $spa, $nim, $per = PT_SPA_PER0, $tahap = 'showcase' ) {
	return pt_spa_pre( $per ) . ( 'akhir' === $tahap ? 'akhir_' : '' ) . $spa . '_' . preg_replace( '/[^0-9A-Za-z]/', '', $nim );
}
function pt_spa_dir( $per, $spa, $nim, $tahap = 'showcase' ) {
	return PT_SPA_DATA . '/karya/' . ( PT_SPA_PER0 === $per ? '' : $per . '/' ) . ( 'akhir' === $tahap ? 'akhir/' : '' ) . $spa . '/' . $nim;
}
/* Label periode, mis. "Genap 2026/2027" (dari config.periode atau dihitung dari kode). */
function pt_spa_per_label( $per ) {
	$cfg = pt_spa_read( 'penilaian' );
	if ( ! empty( $cfg['data']['config']['periode'][ $per ]['label'] ) ) {
		return sanitize_text_field( (string) $cfg['data']['config']['periode'][ $per ]['label'] );
	}
	$y = (int) substr( $per, 0, 4 );
	$s = substr( $per, 4, 1 );
	return ( '1' === $s ? 'Gasal' : ( '2' === $s ? 'Genap' : 'Antara' ) ) . ' ' . $y . '/' . ( $y + 1 );
}
/* Kode unggah kelas yang ditetapkan dosen (config.kode["II-A"]). */
function pt_spa_kode_ok( $spa, $kelas, $kode, $per = PT_SPA_PER0 ) {
	$cfg = pt_spa_read( 'penilaian' );
	$id  = ( PT_SPA_PER0 === $per ? '' : $per . ':' ) . $spa . '-' . $kelas;
	$k   = isset( $cfg['data']['config']['kode'][ $id ] ) ? (string) $cfg['data']['config']['kode'][ $id ] : '';
	return '' !== $k && hash_equals( strtoupper( $k ), strtoupper( trim( (string) $kode ) ) );
}
/* Mahasiswa: kode kelas benar. Dosen: selalu boleh. */
function pt_spa_boleh_mhs( $spa, $kelas, $kode, $per = PT_SPA_PER0 ) {
	return pt_spa_dosen() || pt_spa_kode_ok( $spa, $kelas, $kode, $per );
}

/* ---------------- Google Drive (jembatan Apps Script) ---------------- */
function pt_spa_drive_cfg() {
	$c = get_option( 'pt_spa_drive', array() );
	return is_array( $c ) ? $c : array();
}
function pt_spa_drive_kirim( $folders, $name, $mime, $bytes ) {
	$c = pt_spa_drive_cfg();
	if ( empty( $c['url'] ) || empty( $c['secret'] ) ) {
		return new WP_Error( 'drive', 'Jembatan Google Drive belum diatur.' );
	}
	$r = wp_remote_post(
		$c['url'],
		array(
			'timeout'     => 90,
			'redirection' => 0,
			'headers'     => array( 'Content-Type' => 'application/json' ),
			'body'        => wp_json_encode(
				array(
					'secret'  => $c['secret'],
					'root'    => isset( $c['root'] ) ? $c['root'] : '',
					'folders' => array_values( $folders ),
					'name'    => $name,
					'mime'    => $mime,
					'data'    => base64_encode( $bytes ), // phpcs:ignore
				)
			),
		)
	);
	if ( is_wp_error( $r ) ) {
		return $r;
	}
	/* Apps Script menjawab POST dengan 302 ke script.googleusercontent.com; hasilnya diambil dengan GET. */
	$code = (int) wp_remote_retrieve_response_code( $r );
	$loc  = (string) wp_remote_retrieve_header( $r, 'location' );
	if ( $code >= 300 && $code < 400 && preg_match( '#^https://script\.google(usercontent)?\.com/#', $loc ) ) {
		$r = wp_remote_get( $loc, array( 'timeout' => 60, 'redirection' => 3 ) );
		if ( is_wp_error( $r ) ) {
			return $r;
		}
	}
	$j = json_decode( (string) wp_remote_retrieve_body( $r ), true );
	if ( ! is_array( $j ) || empty( $j['ok'] ) || empty( $j['url'] ) ) {
		return new WP_Error( 'drive', is_array( $j ) && ! empty( $j['error'] ) ? (string) $j['error'] : 'Jawaban Apps Script tidak dikenali (HTTP ' . wp_remote_retrieve_response_code( $r ) . ').' );
	}
	return array( 'id' => (string) $j['id'], 'url' => esc_url_raw( (string) $j['url'] ) );
}
function pt_spa_folder_per( $per ) {
	return 'Penilaian SPA ' . str_replace( '/', '-', pt_spa_per_label( $per ) );
}
function pt_spa_folder_mhs( $spa, $nim, $nama, $per = PT_SPA_PER0, $tahap = '' ) {
	$n = trim( preg_replace( '#[/\\\\]+#', '-', ( $nim ? $nim . ' - ' : '' ) . $nama ) );
	/* Satu folder per periode semester di bawah folder induk Drive:
	   <Induk>/Penilaian SPA Gasal 2026-2027/SPA II/<NIM - Nama>. */
	$f = array( pt_spa_folder_per( $per ), 'SPA ' . $spa, '' !== $n ? $n : 'Tanpa nama' );
	/* Karya dipisah per tahap: <NIM - Nama>/Showcase dan <NIM - Nama>/Akhir SPA. Rekap ('' ) langsung di folder mahasiswa. */
	if ( '' !== $tahap ) {
		$f[] = 'akhir' === $tahap ? 'Akhir SPA' : 'Showcase';
	}
	return $f;
}

/* ---------------- API ---------------- */
function pt_spa_api( $ep ) {
	$ep  = trim( (string) $ep, '/' );
	$met = isset( $_SERVER['REQUEST_METHOD'] ) ? $_SERVER['REQUEST_METHOD'] : 'GET';
	$g   = function ( $k ) {
		return isset( $_REQUEST[ $k ] ) ? sanitize_text_field( wp_unslash( $_REQUEST[ $k ] ) ) : ''; // phpcs:ignore
	};
	$per   = pt_spa_per( $g( 'periode' ) );
	$tahap = pt_spa_tahap( $g( 'tahap' ) );

	/* Publik: progres pengumpulan per SPA dan tahap untuk satu periode (angka agregat, tanpa data pribadi). */
	if ( 'progres' === $ep && 'GET' === $met ) {
		$k   = pt_spa_read( 'karya' );
		$out = array();
		foreach ( array( 'I', 'II', 'III', 'IV', 'V', 'VI' ) as $r ) {
			$out[ $r ] = array( 'showcase' => array( 'mhs' => 0, 'aspek' => 0, 'berkas' => 0 ), 'akhir' => array( 'mhs' => 0, 'aspek' => 0, 'berkas' => 0 ) );
		}
		foreach ( (array) $k['data'] as $r ) {
			if ( ! is_array( $r ) || ! isset( $r['spa'] ) || ! isset( $out[ $r['spa'] ] ) || pt_spa_per( isset( $r['per'] ) ? $r['per'] : '' ) !== $per ) {
				continue;
			}
			$t  = pt_spa_tahap( isset( $r['tahap'] ) ? $r['tahap'] : '' );
			$na = 0;
			$nb = 0;
			$o  = &$out[ $r['spa'] ][ $t ];
			foreach ( (array) ( isset( $r['files'] ) ? $r['files'] : array() ) as $asp => $arr ) {
				if ( count( (array) $arr ) ) {
					if ( 'o' !== (string) $asp ) {
						$na++;
					}
					/* Agregat per aspek (jumlah mahasiswa yang sudah mengunggah aspek itu). */
					$o['asp'][ (string) $asp ] = ( isset( $o['asp'][ (string) $asp ] ) ? $o['asp'][ (string) $asp ] : 0 ) + 1;
				}
				$nb += count( (array) $arr );
			}
			if ( $nb ) {
				/* Agregat per kelas (tanpa nama/NIM). */
				$kl = isset( $r['kelas'] ) ? substr( preg_replace( '/[^A-Za-z0-9]/', '', (string) $r['kelas'] ), 0, 6 ) : '';
				$o['kelas'][ $kl ] = ( isset( $o['kelas'][ $kl ] ) ? $o['kelas'][ $kl ] : 0 ) + 1;
				$out[ $r['spa'] ][ $t ]['mhs']++;
				$out[ $r['spa'] ][ $t ]['aspek']  += $na;
				$out[ $r['spa'] ][ $t ]['berkas'] += $nb;
			}
		}
		unset( $o );
		pt_spa_json( array( 'periode' => $per, 'data' => $out ) );
	}

	/* Publik: daftar kelas periode aktif untuk halaman mahasiswa (tanpa kode unggah). Null = pakai data bawaan aplikasi. */
	if ( 'roster' === $ep && 'GET' === $met ) {
		$c   = pt_spa_read( 'penilaian' );
		$cf  = isset( $c['data']['config'] ) && is_array( $c['data']['config'] ) ? $c['data']['config'] : array();
		$akt = pt_spa_per( isset( $cf['aktif'] ) ? $cf['aktif'] : '' );
		$pr  = isset( $cf['periode'][ $akt ] ) && is_array( $cf['periode'][ $akt ] ) ? $cf['periode'][ $akt ] : null;
		$out = null;
		if ( $pr ) {
			$out = array( 'label' => isset( $pr['label'] ) ? (string) $pr['label'] : pt_spa_per_label( $akt ), 'kelas' => array() );
			foreach ( ( isset( $pr['kelas'] ) && is_array( $pr['kelas'] ) ? $pr['kelas'] : array() ) as $k ) {
				if ( is_array( $k ) && isset( $k['spa'] ) && pt_spa_ok_spa( $k['spa'] ) ) {
					$out['kelas'][] = array( 'spa' => $k['spa'], 'kelas' => (string) $k['kelas'], 'dosen' => (string) ( isset( $k['dosen'] ) ? $k['dosen'] : '' ), 'mhs' => isset( $k['mhs'] ) && is_array( $k['mhs'] ) ? $k['mhs'] : array(), 'ruang' => (string) ( isset( $k['ruang'] ) ? $k['ruang'] : '' ), 'jadwal' => (string) ( isset( $k['jadwal'] ) ? $k['jadwal'] : '' ) );
				}
			}
		}
		pt_spa_json( array( 'aktif' => $akt, 'periode' => $out, 'akhirBuka' => ! empty( $cf['akhirBuka'] ), 'aspek' => isset( $cf['aspek'] ) && is_array( $cf['aspek'] ) ? (object) $cf['aspek'] : new stdClass() ) );
	}

	/* Dosen: semua penilaian + konfigurasi + karya. */
	if ( 'data' === $ep && 'GET' === $met ) {
		pt_spa_need_dosen();
		$p = pt_spa_read( 'penilaian' );
		$k = pt_spa_read( 'karya' );
		$c = pt_spa_drive_cfg();
		pt_spa_json(
			array(
				'rev'   => $p['rev'],
				'at'    => $p['at'],
				'by'    => $p['by'],
				'data'  => array( 'penilaian' => (object) ( isset( $p['data']['penilaian'] ) ? $p['data']['penilaian'] : array() ), 'config' => (object) ( isset( $p['data']['config'] ) ? $p['data']['config'] : array() ) ),
				'karya' => (object) $k['data'],
				'drive' => array( 'aktif' => ! empty( $c['url'] ) && ! empty( $c['secret'] ), 'root' => isset( $c['root'] ) ? $c['root'] : '', 'url' => current_user_can( 'manage_options' ) && isset( $c['url'] ) ? $c['url'] : '', 'adaSecret' => ! empty( $c['secret'] ) ),
			)
		);
	}

	/* Dosen: simpan penilaian & konfigurasi (dengan cek revisi). */
	if ( 'save' === $ep && 'POST' === $met ) {
		pt_spa_need_dosen( true );
		$raw = (string) file_get_contents( 'php://input' );
		if ( strlen( $raw ) > 8 * 1024 * 1024 ) {
			pt_spa_json( array( 'error' => 'Data terlalu besar.' ), 413 );
		}
		$in = json_decode( $raw, true );
		if ( ! is_array( $in ) || ! isset( $in['data'] ) || ! is_array( $in['data'] ) ) {
			pt_spa_json( array( 'error' => 'Format data tidak valid.' ), 400 );
		}
		$rev  = isset( $in['rev'] ) ? (int) $in['rev'] : -1;
		$data = $in['data'];
		$pen  = array();
		foreach ( ( isset( $data['penilaian'] ) && is_array( $data['penilaian'] ) ? $data['penilaian'] : array() ) as $id => $r ) {
			if ( is_array( $r ) && preg_match( '/^[A-Za-z0-9_-]{3,120}$/', (string) $id ) && isset( $r['spa'] ) && pt_spa_ok_spa( $r['spa'] ) ) {
				$pen[ $id ] = $r;
			}
		}
		$cfg = isset( $data['config'] ) && is_array( $data['config'] ) ? $data['config'] : array();
		$res = pt_spa_ubah(
			'penilaian',
			function ( $cur, $crev ) use ( $rev, $pen, $cfg ) {
				if ( $crev !== $rev ) {
					return new WP_Error( 'conflict', 'conflict' );
				}
				return array( 'penilaian' => (object) $pen, 'config' => (object) $cfg );
			},
			wp_get_current_user()->display_name
		);
		if ( is_wp_error( $res ) ) {
			if ( 'conflict' === $res->get_error_code() ) {
				$cur         = pt_spa_read( 'penilaian' );
				$cur['data'] = array( 'penilaian' => (object) ( isset( $cur['data']['penilaian'] ) ? $cur['data']['penilaian'] : array() ), 'config' => (object) ( isset( $cur['data']['config'] ) ? $cur['data']['config'] : array() ) );
				pt_spa_json( array( 'error' => 'conflict', 'current' => $cur ), 409 );
			}
			pt_spa_json( array( 'error' => $res->get_error_message() ), 500 );
		}
		pt_spa_json( array( 'ok' => true, 'rev' => $res['rev'], 'at' => $res['at'], 'by' => $res['by'] ) );
	}

	/* Mahasiswa/dosen: karya satu mahasiswa. */
	if ( 'karya' === $ep && 'GET' === $met ) {
		$spa = $g( 'spa' );
		$nim = $g( 'nim' );
		if ( ! pt_spa_ok_spa( $spa ) || '' === $nim ) {
			pt_spa_json( array( 'error' => 'Parameter tidak lengkap.' ), 400 );
		}
		if ( ! pt_spa_boleh_mhs( $spa, $g( 'kelas' ), $g( 'kode' ), $per ) ) {
			pt_spa_json( array( 'error' => 'Kode unggah kelas salah atau belum ditetapkan dosen.' ), 403 );
		}
		$k   = pt_spa_read( 'karya' );
		$key = pt_spa_key( $spa, $nim, $per, $tahap );
		pt_spa_json( array( 'karya' => isset( $k['data'][ $key ] ) ? $k['data'][ $key ] : null ) );
	}

	/* Unggah satu berkas karya untuk satu aspek. */
	if ( 'unggah' === $ep && 'POST' === $met ) {
		$spa   = $g( 'spa' );
		$kelas = $g( 'kelas' );
		$nim   = preg_replace( '/[^0-9A-Za-z]/', '', $g( 'nim' ) );
		$nama  = $g( 'nama' );
		$asp   = $g( 'aspek' );
		$label = $g( 'label' );
		if ( ! pt_spa_ok_spa( $spa ) || '' === $nim || ! preg_match( '/^(0|[1-9]|1[0-9]|o)$/', $asp ) ) {
			pt_spa_json( array( 'error' => 'Data unggahan tidak lengkap.' ), 400 );
		}
		if ( ! pt_spa_boleh_mhs( $spa, $kelas, $g( 'kode' ), $per ) ) {
			pt_spa_json( array( 'error' => 'Kode unggah kelas salah atau belum ditetapkan dosen.' ), 403 );
		}
		if ( pt_spa_dosen() && ! pt_spa_nonce_ok() ) {
			pt_spa_json( array( 'error' => 'Sesi kedaluwarsa. Muat ulang halaman.' ), 403 );
		}
		if ( 'akhir' === $tahap && ! pt_spa_dosen() ) {
			$cf0 = pt_spa_read( 'penilaian' );
			if ( empty( $cf0['data']['config']['akhirBuka'] ) ) {
				pt_spa_json( array( 'error' => 'Pengumpulan untuk penilaian akhir SPA belum dibuka.' ), 403 );
			}
		}
		if ( empty( $_FILES['file'] ) || ! empty( $_FILES['file']['error'] ) || ! is_uploaded_file( $_FILES['file']['tmp_name'] ) ) {
			pt_spa_json( array( 'error' => 'Berkas tidak diterima server (mungkin melebihi batas unggah ' . size_format( wp_max_upload_size() ) . ').' ), 400 );
		}
		$fl   = $_FILES['file'];
		$size = (int) $fl['size'];
		if ( $size <= 0 || $size > pt_spa_maxb() ) {
			pt_spa_json( array( 'error' => 'Ukuran berkas maksimal ' . pt_spa_maxmb() . ' MB.' ), 413 );
		}
		$orig = sanitize_file_name( basename( (string) $fl['name'] ) );
		$ext  = strtolower( pathinfo( $orig, PATHINFO_EXTENSION ) );
		$okx  = array(
			'jpg'  => 'image/jpeg',
			'jpeg' => 'image/jpeg',
			'png'  => 'image/png',
			'pdf'  => 'application/pdf',
		);
		if ( ! isset( $okx[ $ext ] ) ) {
			pt_spa_json( array( 'error' => 'Jenis berkas harus PDF, JPG, atau PNG.' ), 415 );
		}
		$mime = $okx[ $ext ];
		$head = (string) file_get_contents( $fl['tmp_name'], false, null, 0, 12 );
		$sig  = ( 'pdf' === $ext && 0 === strpos( $head, '%PDF' ) ) || ( 'png' === $ext && 0 === strpos( $head, "\x89PNG" ) ) || ( in_array( $ext, array( 'jpg', 'jpeg' ), true ) && 0 === strpos( $head, "\xFF\xD8" ) );
		if ( ! $sig ) {
			pt_spa_json( array( 'error' => 'Isi berkas tidak sesuai jenisnya.' ), 415 );
		}
		$id  = strtolower( wp_generate_password( 16, false ) );
		$dir = pt_spa_dir( $per, $spa, $nim, $tahap );
		if ( ! is_dir( $dir ) ) {
			wp_mkdir_p( $dir );
		}
		$dest = $dir . '/' . $id . '.' . $ext;
		if ( ! move_uploaded_file( $fl['tmp_name'], $dest ) ) {
			pt_spa_json( array( 'error' => 'Server gagal menyimpan berkas.' ), 500 );
		}
		$ent = array(
			'id'    => $id,
			'name'  => $orig,
			'type'  => $mime,
			'size'  => $size,
			'ext'   => $ext,
			'waktu' => wp_date( 'd/m/Y H:i' ),
			'oleh'  => pt_spa_dosen() ? 'dosen' : 'mahasiswa',
			'drive' => '',
		);
		/* Teruskan ke Google Drive prodi (bila jembatan aktif). */
		$an  = 'o' === $asp ? 'AT' : 'A' . str_pad( (string) ( (int) $asp + 1 ), 2, '0', STR_PAD_LEFT );
		$nm  = substr( trim( $an . ' - ' . preg_replace( '#[/\\\\]+#', '-', $label ) ), 0, 90 ) . ' - ' . $orig;
		$drv = pt_spa_drive_kirim( pt_spa_folder_mhs( $spa, $nim, $nama, $per, $tahap ), $nm, $mime, (string) file_get_contents( $dest ) );
		if ( ! is_wp_error( $drv ) ) {
			$ent['drive'] = $drv['url'];
		} else {
			$ent['driveErr'] = $drv->get_error_message();
		}
		$key = pt_spa_key( $spa, $nim, $per, $tahap );
		$res = pt_spa_ubah(
			'karya',
			function ( $cur ) use ( $key, $spa, $kelas, $nim, $nama, $asp, $ent, $per, $tahap ) {
				$r = isset( $cur[ $key ] ) && is_array( $cur[ $key ] ) ? $cur[ $key ] : array( 'files' => array() );
				$r['per']   = $per;
				$r['tahap'] = $tahap;
				$r['spa']   = $spa;
				$r['kelas'] = $kelas;
				$r['nim']   = $nim;
				$r['nama']  = $nama;
				if ( ! isset( $r['files'][ $asp ] ) || ! is_array( $r['files'][ $asp ] ) ) {
					$r['files'][ $asp ] = array();
				}
				$r['files'][ $asp ][] = $ent;
				$r['diperbarui']      = wp_date( 'd/m/Y H:i' );
				$cur[ $key ]          = $r;
				return $cur;
			},
			pt_spa_dosen() ? wp_get_current_user()->display_name : 'mahasiswa ' . $nim
		);
		if ( is_wp_error( $res ) ) {
			@unlink( $dest );
			pt_spa_json( array( 'error' => $res->get_error_message() ), 500 );
		}
		pt_spa_json( array( 'ok' => true, 'file' => $ent, 'karya' => $res['data'][ $key ] ) );
	}

	/* Hapus satu berkas (mahasiswa dengan kode kelas, atau dosen). */
	if ( 'hapus' === $ep && 'POST' === $met ) {
		$spa = $g( 'spa' );
		$nim = preg_replace( '/[^0-9A-Za-z]/', '', $g( 'nim' ) );
		$asp = $g( 'aspek' );
		$fid = preg_replace( '/[^a-z0-9]/', '', $g( 'id' ) );
		if ( ! pt_spa_ok_spa( $spa ) || '' === $nim || '' === $fid ) {
			pt_spa_json( array( 'error' => 'Parameter tidak lengkap.' ), 400 );
		}
		if ( ! pt_spa_boleh_mhs( $spa, $g( 'kelas' ), $g( 'kode' ), $per ) ) {
			pt_spa_json( array( 'error' => 'Kode unggah kelas salah.' ), 403 );
		}
		if ( pt_spa_dosen() && ! pt_spa_nonce_ok() ) {
			pt_spa_json( array( 'error' => 'Sesi kedaluwarsa. Muat ulang halaman.' ), 403 );
		}
		$key   = pt_spa_key( $spa, $nim, $per, $tahap );
		$found = null;
		$res   = pt_spa_ubah(
			'karya',
			function ( $cur ) use ( $key, $asp, $fid, &$found ) {
				if ( ! isset( $cur[ $key ]['files'][ $asp ] ) ) {
					return new WP_Error( 'nf', 'Berkas tidak ditemukan.' );
				}
				$keep = array();
				foreach ( $cur[ $key ]['files'][ $asp ] as $f ) {
					if ( isset( $f['id'] ) && $f['id'] === $fid ) {
						$found = $f;
					} else {
						$keep[] = $f;
					}
				}
				if ( ! $found ) {
					return new WP_Error( 'nf', 'Berkas tidak ditemukan.' );
				}
				$cur[ $key ]['files'][ $asp ] = $keep;
				return $cur;
			},
			pt_spa_dosen() ? wp_get_current_user()->display_name : 'mahasiswa ' . $nim
		);
		if ( is_wp_error( $res ) ) {
			pt_spa_json( array( 'error' => $res->get_error_message() ), 'nf' === $res->get_error_code() ? 404 : 500 );
		}
		@unlink( pt_spa_dir( $per, $spa, $nim, $tahap ) . '/' . $fid . '.' . $found['ext'] );
		pt_spa_json( array( 'ok' => true, 'karya' => $res['data'][ $key ], 'drive' => $found['drive'] ) );
	}

	/* Tampilkan berkas karya (gambar/PDF). */
	if ( 'berkas' === $ep && 'GET' === $met ) {
		$spa = $g( 'spa' );
		$nim = preg_replace( '/[^0-9A-Za-z]/', '', $g( 'nim' ) );
		$fid = preg_replace( '/[^a-z0-9]/', '', $g( 'id' ) );
		if ( ! pt_spa_ok_spa( $spa ) || '' === $nim || '' === $fid || ! pt_spa_boleh_mhs( $spa, $g( 'kelas' ), $g( 'kode' ), $per ) ) {
			status_header( 403 );
			exit;
		}
		$k = pt_spa_read( 'karya' );
		$f = null;
		$bk = pt_spa_key( $spa, $nim, $per, $tahap );
		foreach ( (array) ( isset( $k['data'][ $bk ]['files'] ) ? $k['data'][ $bk ]['files'] : array() ) as $arr ) {
			foreach ( (array) $arr as $x ) {
				if ( isset( $x['id'] ) && $x['id'] === $fid ) {
					$f = $x;
				}
			}
		}
		$p = $f ? pt_spa_dir( $per, $spa, $nim, $tahap ) . '/' . $fid . '.' . $f['ext'] : '';
		if ( ! $f || ! is_file( $p ) ) {
			status_header( 404 );
			exit;
		}
		status_header( 200 );
		header( 'Content-Type: ' . $f['type'] );
		header( 'Content-Length: ' . filesize( $p ) );
		header( 'Content-Disposition: inline; filename="' . rawurlencode( $f['name'] ) . '"' );
		header( 'X-Content-Type-Options: nosniff' );
		header( 'Cache-Control: private, max-age=86400' );
		readfile( $p );
		exit;
	}

	/* Dosen: kirim ulang ke Drive berkas yang belum tersalin (maks. 10 per panggilan). */
	if ( 'sync' === $ep && 'POST' === $met ) {
		pt_spa_need_dosen( true );
		$k     = pt_spa_read( 'karya' );
		$label = json_decode( (string) file_get_contents( 'php://input' ), true );
		$label = is_array( $label ) && isset( $label['label'] ) && is_array( $label['label'] ) ? $label['label'] : array();
		$done  = array();
		$fail  = array();
		$sisa  = 0;
		foreach ( $k['data'] as $key => $r ) {
			foreach ( (array) $r['files'] as $asp => $arr ) {
				foreach ( (array) $arr as $f ) {
					if ( ! empty( $f['drive'] ) ) {
						continue;
					}
					if ( count( $done ) + count( $fail ) >= 10 ) {
						$sisa++;
						continue;
					}
					$rp = pt_spa_per( isset( $r['per'] ) ? $r['per'] : '' );
					$rt = pt_spa_tahap( isset( $r['tahap'] ) ? $r['tahap'] : '' );
					$p  = pt_spa_dir( $rp, $r['spa'], $r['nim'], $rt ) . '/' . $f['id'] . '.' . $f['ext'];
					$an = 'o' === (string) $asp ? 'AT' : 'A' . str_pad( (string) ( (int) $asp + 1 ), 2, '0', STR_PAD_LEFT );
					$lk = ( 'akhir' === $rt ? 'akhir_' : '' ) . $r['spa'];
					$lb = isset( $label[ $lk ][ $asp ] ) ? sanitize_text_field( (string) $label[ $lk ][ $asp ] ) : '';
					$dv = is_file( $p ) ? pt_spa_drive_kirim( pt_spa_folder_mhs( $r['spa'], $r['nim'], $r['nama'], $rp, $rt ), substr( trim( $an . ' - ' . $lb ), 0, 90 ) . ' - ' . $f['name'], $f['type'], (string) file_get_contents( $p ) ) : new WP_Error( 'hilang', 'Berkas server hilang.' );
					if ( is_wp_error( $dv ) ) {
						$fail[] = $f['name'] . ': ' . $dv->get_error_message();
					} else {
						$done[ $key . '|' . $asp . '|' . $f['id'] ] = $dv['url'];
					}
				}
			}
		}
		if ( $done ) {
			pt_spa_ubah(
				'karya',
				function ( $cur ) use ( $done ) {
					foreach ( $done as $ref => $url ) {
						list( $key, $asp, $fid ) = explode( '|', $ref );
						if ( isset( $cur[ $key ]['files'][ $asp ] ) ) {
							foreach ( $cur[ $key ]['files'][ $asp ] as $i => $f ) {
								if ( $f['id'] === $fid ) {
									$cur[ $key ]['files'][ $asp ][ $i ]['drive'] = $url;
									unset( $cur[ $key ]['files'][ $asp ][ $i ]['driveErr'] );
								}
							}
						}
					}
					return $cur;
				},
				wp_get_current_user()->display_name
			);
		}
		pt_spa_json( array( 'ok' => true, 'tersalin' => count( $done ), 'gagal' => $fail, 'sisa' => $sisa, 'karya' => (object) pt_spa_read( 'karya' )['data'] ) );
	}

	/* Dosen: simpan lembar rekap penilaian ke folder mahasiswa di Drive. */
	if ( 'rekap-drive' === $ep && 'POST' === $met ) {
		pt_spa_need_dosen( true );
		$in = json_decode( (string) file_get_contents( 'php://input' ), true );
		if ( ! is_array( $in ) || ! pt_spa_ok_spa( isset( $in['spa'] ) ? $in['spa'] : '' ) || empty( $in['teks'] ) ) {
			pt_spa_json( array( 'error' => 'Data rekap tidak lengkap.' ), 400 );
		}
		$nim = preg_replace( '/[^0-9A-Za-z]/', '', isset( $in['nim'] ) ? (string) $in['nim'] : '' );
		$dv  = pt_spa_drive_kirim( pt_spa_folder_mhs( $in['spa'], $nim, sanitize_text_field( (string) $in['nama'] ), pt_spa_per( isset( $in['periode'] ) ? $in['periode'] : '' ) ), 'Rekap Penilaian ' . ( 'akhir' === pt_spa_tahap( isset( $in['tahap'] ) ? $in['tahap'] : '' ) ? 'Akhir' : 'Showcase' ) . ' SPA ' . $in['spa'] . ' - ' . $nim . '.txt', 'text/plain', (string) $in['teks'] );
		if ( is_wp_error( $dv ) ) {
			pt_spa_json( array( 'error' => $dv->get_error_message() ), 502 );
		}
		pt_spa_json( array( 'ok' => true, 'url' => $dv['url'] ) );
	}

	/* Administrator: atur jembatan Google Drive. */
	/* Administrator: buka/tutup sementara aplikasi. */
	if ( 'tutup' === $ep && 'POST' === $met ) {
		if ( ! current_user_can( 'manage_options' ) || ! pt_spa_nonce_ok() ) {
			pt_spa_json( array( 'error' => 'Khusus administrator.' ), 403 );
		}
		$in = json_decode( (string) file_get_contents( 'php://input' ), true );
		update_option( 'pt_spa_tutup', ! empty( $in['tutup'] ) ? 1 : 0, false );
		pt_spa_json( array( 'ok' => true, 'tutup' => (bool) get_option( 'pt_spa_tutup' ) ) );
	}

	/* Administrator: batas ukuran unggah karya per berkas (1–50 MB). */
	if ( 'batas-set' === $ep && 'POST' === $met ) {
		if ( ! current_user_can( 'manage_options' ) || ! pt_spa_nonce_ok() ) {
			pt_spa_json( array( 'error' => 'Khusus administrator.' ), 403 );
		}
		$in = json_decode( (string) file_get_contents( 'php://input' ), true );
		$mb = is_array( $in ) && isset( $in['mb'] ) ? (int) $in['mb'] : 0;
		if ( $mb < 1 || $mb > 50 ) {
			pt_spa_json( array( 'error' => 'Batas harus 1–50 MB.' ), 400 );
		}
		update_option( 'pt_spa_maxmb', $mb, false );
		pt_spa_json( array( 'ok' => true, 'mb' => pt_spa_maxmb(), 'maxup' => min( pt_spa_maxb(), (int) wp_max_upload_size() ), 'server' => (int) wp_max_upload_size() ) );
	}

	if ( 'drive-set' === $ep && 'POST' === $met ) {
		if ( ! current_user_can( 'manage_options' ) || ! pt_spa_nonce_ok() ) {
			pt_spa_json( array( 'error' => 'Khusus administrator.' ), 403 );
		}
		$in  = json_decode( (string) file_get_contents( 'php://input' ), true );
		$cur = pt_spa_drive_cfg();
		$url = isset( $in['url'] ) ? esc_url_raw( trim( (string) $in['url'] ) ) : '';
		if ( '' !== $url && ! preg_match( '#^https://script\.google\.com/macros/s/[A-Za-z0-9_-]+/exec$#', $url ) ) {
			pt_spa_json( array( 'error' => 'URL harus alamat Web App Apps Script (https://script.google.com/macros/s/…/exec).' ), 400 );
		}
		$new = array(
			'url'    => $url,
			'secret' => isset( $in['secret'] ) && '' !== $in['secret'] ? sanitize_text_field( (string) $in['secret'] ) : ( isset( $cur['secret'] ) ? $cur['secret'] : '' ),
			'root'   => isset( $in['root'] ) ? preg_replace( '/[^A-Za-z0-9_-]/', '', (string) $in['root'] ) : '',
		);
		update_option( 'pt_spa_drive', $new, false );
		$tes = array( 'aktif' => ! empty( $new['url'] ) && ! empty( $new['secret'] ) );
		if ( $tes['aktif'] && ! empty( $in['uji'] ) ) {
			$dv          = pt_spa_drive_kirim( array( '_uji koneksi' ), 'uji-koneksi-' . gmdate( 'Ymd-His' ) . '.txt', 'text/plain', 'Uji koneksi aplikasi Penilaian SPA dari pindotutuko.id' );
			$tes['uji']  = is_wp_error( $dv ) ? $dv->get_error_message() : 'ok';
			$tes['url']  = is_wp_error( $dv ) ? '' : $dv['url'];
		}
		pt_spa_json( array( 'ok' => true ) + $tes );
	}

	/* Administrator: daftar akun dan akses dosen SPA (peran tambahan, peran lama tetap). */
	if ( 'pengguna' === $ep && 'GET' === $met ) {
		if ( ! current_user_can( 'manage_options' ) ) {
			pt_spa_json( array( 'error' => 'Khusus administrator.' ), 403 );
		}
		$list = array();
		foreach ( get_users( array( 'orderby' => 'display_name', 'number' => 500 ) ) as $u ) {
			$list[] = array(
				'login' => $u->user_login,
				'nama'  => $u->display_name,
				'peran' => implode( ', ', array_map( function ( $r ) { $o = get_role( $r ); return $o ? translate_user_role( wp_roles()->role_names[ $r ] ) : $r; }, (array) $u->roles ) ),
				'spa'   => in_array( 'spa_dosen', (array) $u->roles, true ),
				'admin' => user_can( $u, 'manage_options' ),
			);
		}
		pt_spa_json( array( 'users' => $list ) );
	}
	if ( 'akses' === $ep && 'POST' === $met ) {
		if ( ! current_user_can( 'manage_options' ) || ! pt_spa_nonce_ok() ) {
			pt_spa_json( array( 'error' => 'Khusus administrator.' ), 403 );
		}
		$in = json_decode( (string) file_get_contents( 'php://input' ), true );
		$u  = get_user_by( 'login', isset( $in['login'] ) ? sanitize_user( (string) $in['login'] ) : '' );
		if ( ! $u ) {
			pt_spa_json( array( 'error' => 'Akun tidak ditemukan.' ), 404 );
		}
		if ( ! empty( $in['aktif'] ) ) {
			$u->add_role( 'spa_dosen' );
		} else {
			$u->remove_role( 'spa_dosen' );
		}
		pt_spa_json( array( 'ok' => true, 'login' => $u->user_login, 'spa' => in_array( 'spa_dosen', (array) get_userdata( $u->ID )->roles, true ) ) );
	}

	/* Administrator: pasang index.html dari unggahan. */
	if ( 'pasang' === $ep && 'POST' === $met ) {
		if ( ! current_user_can( 'manage_options' ) || ! pt_spa_nonce_ok() ) {
			pt_spa_json( array( 'error' => 'Khusus administrator.' ), 403 );
		}
		$done = array();
		foreach ( $_FILES as $fl ) {
			$name = isset( $fl['name'] ) ? basename( (string) $fl['name'] ) : '';
			/* Ilustrasi aspek (gambar dari Wikimedia Commons, domain publik/CC) disimpan di khusus-apps/spa/ilus/. */
			if ( preg_match( '/^ilus-[a-z0-9-]{2,30}\.jpg$/', $name ) && empty( $fl['error'] ) && is_uploaded_file( $fl['tmp_name'] ) && (int) $fl['size'] <= 800 * 1024 && 0 === strpos( (string) file_get_contents( $fl['tmp_name'], false, null, 0, 3 ), "\xFF\xD8\xFF" ) ) {
				wp_mkdir_p( PT_SPA_APP . '/ilus' );
				if ( move_uploaded_file( $fl['tmp_name'], PT_SPA_APP . '/ilus/' . $name ) ) {
					$done[] = $name;
				}
				continue;
			}
			if ( 'index.html' !== $name || ! empty( $fl['error'] ) || ! is_uploaded_file( $fl['tmp_name'] ) ) {
				continue;
			}
			if ( ! is_dir( PT_SPA_APP ) ) {
				wp_mkdir_p( PT_SPA_APP );
			}
			if ( is_file( PT_SPA_APP . '/index.html' ) ) {
				copy( PT_SPA_APP . '/index.html', PT_SPA_APP . '/index.html.bak-' . gmdate( 'Ymd-His' ) );
			}
			if ( move_uploaded_file( $fl['tmp_name'], PT_SPA_APP . '/index.html' ) ) {
				$done[] = $name;
			}
		}
		if ( $done ) {
			if ( ! is_dir( PT_SPA_DATA ) ) {
				wp_mkdir_p( PT_SPA_DATA );
			}
			@file_put_contents( PT_SPA_DATA . '/pasang.log', gmdate( 'c' ) . "\t" . wp_get_current_user()->user_login . "\t" . implode( ',', $done ) . "\n", FILE_APPEND );
		}
		pt_spa_json( array( 'ok' => true, 'files' => $done ) );
	}

	pt_spa_json( array( 'error' => 'Tidak ditemukan.' ), 404 );
}

function pt_spa_index() {
	$p = PT_SPA_APP . '/index.html';
	if ( ! is_file( $p ) ) {
		if ( current_user_can( 'manage_options' ) ) {
			status_header( 200 );
			echo '<!DOCTYPE html><meta charset="utf-8"><title>Pasang Penilaian SPA</title><body style="font:16px system-ui;max-width:640px;margin:40px auto"><h1>Penilaian SPA belum dipasang</h1><p>Pilih berkas <b>index.html</b> dari repo pindotutuko-hub/spa lalu klik Pasang.</p><form id="f"><input type="file" name="index.html" accept=".html" required> <button>Pasang</button></form><p id="m"></p><script>document.getElementById("f").onsubmit=async e=>{e.preventDefault();const fd=new FormData();fd.append("f",e.target[0].files[0],"index.html");const r=await fetch("' . esc_url( home_url( '/spa/api/pasang' ) ) . '",{method:"POST",headers:{"X-PT-Nonce":"' . esc_js( wp_create_nonce( 'pt_spa' ) ) . '"},body:fd,credentials:"same-origin"});const j=await r.json();document.getElementById("m").textContent=j.ok&&j.files.length?"Terpasang. Muat ulang halaman.":(j.error||"Gagal.")}</script>';
			exit;
		}
		status_header( 404 );
		echo 'Aplikasi Penilaian SPA belum dipasang.';
		exit;
	}
	status_header( 200 );
	header( 'Content-Type: text/html; charset=utf-8' );
	header( 'X-Frame-Options: SAMEORIGIN' );
	header( 'X-Content-Type-Options: nosniff' );
	$dosen = pt_spa_dosen();
	$cfg   = array(
		'api'    => home_url( '/spa/api/' ),
		'home'   => home_url( '/spa/' ), /* Beranda = halaman depan aplikasi SPA, bukan pindotutuko.id */
		'khusus' => home_url( '/khusus/' ),
		'login'  => html_entity_decode( wp_login_url( home_url( '/spa/' ) ) ),
		'logout' => html_entity_decode( wp_logout_url( home_url( '/spa/' ) ) ), /* wp_logout_url mengembalikan &amp; — harus didekode agar redirect_to terbaca */
		'nonce'  => $dosen ? wp_create_nonce( 'pt_spa' ) : '',
		'user'   => is_user_logged_in() ? wp_get_current_user()->display_name : '',
		'dosen'  => $dosen,
		'edit'   => $dosen && current_user_can( 'spa_edit' ),
		'admin'  => current_user_can( 'manage_options' ),
		'maxup'  => min( pt_spa_maxb(), (int) wp_max_upload_size() ),
		'maxmb'  => pt_spa_maxmb(),
		'tutup'  => (bool) get_option( 'pt_spa_tutup' ),
		'maxsrv' => (int) wp_max_upload_size(),
	);
	$body = (string) file_get_contents( $p );
	$body = str_replace( '<!--PT_CFG-->', '<script>window.PT_SPA=' . wp_json_encode( $cfg ) . ';</script>', $body );
	echo $body; // phpcs:ignore
	exit;
}
