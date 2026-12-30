// The app's two languages. Indonesian is the source text and the key; EN holds the English for it.
// PONG, CHI, KANG, HU and ZI-MO are the calls used at the table and stay the same in both.
export const lang = { now: 'id' };
export const EN = {
  // menus
  Main: 'Play', Simulasi: 'Simulation', Riwayat: 'History', Poin: 'Points', 'Menu utama': 'Main menu', Hasil: 'Result', Bahasa: 'Language',
  'Permainan baru': 'New game', Lawan: 'Opponents', Mudah: 'Easy', Campur: 'Mixed', Kuat: 'Strong', Rahasia: 'Secret', 'Min. 5': 'Min. 5', Santai: 'Relaxed', Tanding: 'Timed',
  Lanjutkan: 'Continue', 'Main {0} dari 8, ubin yang sama': 'Game {0} of 8, same tiles', 'Babak baru, ubin diacak': 'New round, shuffled tiles',
  Jeda: 'Paused', Kecepatan: 'Speed', Pelan: 'Slow', Normal: 'Normal', Cepat: 'Fast', Langsung: 'Instant', Suara: 'Sound', Nyala: 'On', Mati: 'Off',
  Akhiri: 'End round', 'Simpan, keluar': 'Save and exit', Lanjut: 'Continue',
  // table
  Timur: 'East', Selatan: 'South', Barat: 'West', Utara: 'North', Merah: 'Red', Hijau: 'Green', Putih: 'White', aksara: 'characters', koin: 'dots', bambu: 'bamboo', 'bunga merah': 'red flower', 'bunga hitam': 'black flower',
  Anda: 'You', Kanan: 'Right', Seberang: 'Across', Kiri: 'Left', Bunga: 'Flowers', 'Kursi {0}': 'Seat {0}',
  '{0}, {1}, skor {2}': '{0}, {1}, score {2}', '{0} poin': '{0} pts', '{0} poin di tangan': '{0} points in hand', 'Tangan mati': 'Dead hand', '{0} membuang {1}': '{0} threw {1}', 'Giliran Anda': 'Your turn', 'Giliran {0}': "{0}'s turn",
  '<u>L</u>ewat': '<u>S</u>kip', Lewat: 'Skip', Buang: 'Throw', 'Tambah 15 detik, sisa {0}': 'Add 15 seconds, {0} left', 'Main {0}': 'Game {0}', 'Angin meja {0}': 'Table wind {0}', 'Sisa {0} ubin': '{0} tiles left',
  'Urutkan ubin': 'Sort tiles', ', ubin baru': ', new tile', 'Salah HU!': 'Wrong HU!', 'Terlambat!': 'Too slow!',
  // results
  '{0} menang': '{0} wins', 'Anda menang!': 'You win!', 'Seri, ubin habis': 'Draw, no tiles left', 'Lebih baik begini': 'Better this way', 'Main rapi, tanpa kesalahan besar': 'Clean game, no big mistakes', 'Hasil babak': 'Round result',
  'Juara 1!': '1st place!', 'Peringkat {0}': 'Place {0}', skor: 'score', menang: 'won', 'langkah tepat': 'best moves', 'skor terbuang': 'score lost', Selesai: 'Done', 'Main lagi': 'Play again',
  // simulation
  ' dan ': ' and ', '{0} unggul': '{0} on top', '{0} tertinggal': '{0} falls behind', 'Semua gaya hampir setara': 'All styles are nearly equal', 'Meja lemah': 'Weak table', 'Meja campur': 'Mixed table', 'Meja kuat': 'Strong table',
  'Skor per babak, {0} babak per gaya. Hanya warna merah yang jelas beda dari Seimbang, sisanya bisa kebetulan.': 'Score per round, {0} rounds per style. Only red is clearly different from Balanced, the rest may be chance.',
  'Tangan awal mana yang bagus?': 'Which starting hands are good?', Pasangan: 'Pairs', Joker: 'Joker', 'Satu motif': 'One suit', 'Skor rata-rata per permainan.': 'Average score per game.',
  'Adu bot': 'Bot against bot', Babak: 'Rounds', Tingkat: 'Level', Berhenti: 'Stop', Jalankan: 'Run', juara: '1st',
  // history
  'Belum ada babak': 'No rounds yet', 'Main dulu, yuk': 'Play one first',
  'Gaya Anda mirip': 'You play most like', 'Rata-rata {0}': 'Average {0}', babak: 'rounds', 'juara 1': '1st place', 'poin per HU': 'points per HU', 'memberi HU': 'gave a HU', terbuang: 'lost', Terakhir: 'Latest', 'Salin data': 'Copy data', Hapus: 'Delete',
  'Yakin hapus?': 'Really delete?', Tersalin: 'Copied', 'Gagal menyalin': 'Could not copy',
  // account
  Masuk: 'Sign in', 'Buat akun': 'Create account', 'Buat akun baru': 'Create a new account', 'Sudah punya akun': 'I already have an account', Keluar: 'Sign out', 'Yakin keluar?': 'Really sign out?', 'Nama pengguna': 'Username', 'Kata sandi': 'Password', Lihat: 'Show', Tutup: 'Hide', Simpan: 'Save',
  'Kata sandi, minimal 8 karakter': 'Password, at least 8 characters', 'Kata sandi sekarang': 'Current password', 'Kata sandi baru, minimal 8 karakter': 'New password, at least 8 characters', 'Ganti kata sandi': 'Change password', 'Kata sandi diganti': 'Password changed',
  'Hapus akun': 'Delete account', 'Akun, riwayat, dan permainan akan terhapus selamanya.': 'Your account, history and games will be deleted for good.', 'Masuk agar riwayat tersimpan di semua perangkat': 'Sign in to keep your history on every device', 'Masuk lagi untuk menyimpan permainan.': 'Sign in again to save your games.',
  'Simpan kata sandi di browser. Tanpa email, kata sandi yang lupa tidak bisa dikirim ulang.': 'Save the password in your browser. Without an email address, a forgotten password cannot be sent to you.',
  'Menyimpan…': 'Saving…', 'Semua tersimpan': 'Everything is saved', 'Belum tersimpan, menunggu koneksi': 'Not saved yet, waiting for a connection', 'Nama 3 sampai 20 huruf atau angka, tanpa spasi': 'Use 3 to 20 letters or numbers, no spaces', 'Kata sandi minimal 8 karakter': 'The password needs at least 8 characters',
  'Kata sandi tidak boleh sama dengan nama': 'The password cannot be the same as the name', 'Nama itu sudah dipakai': 'That name is taken', 'Nama atau kata sandi salah': 'Wrong name or password', 'Terlalu banyak percobaan. Coba lagi 15 menit lagi.': 'Too many tries. Try again in 15 minutes.', 'Silakan masuk lagi': 'Please sign in again',
  'Ada masalah di server, coba lagi': 'Something went wrong on the server, try again', 'Tidak ada koneksi, coba lagi': 'No connection, try again',
  // bots
  Seimbang: 'Balanced', 'Tangan besar': 'Big hands', 'Pemburu Seragam': 'Flush hunter', 'Pemburu Pasangan': 'Pairs hunter', Tertutup: 'Concealed', Bertahan: 'Defensive', Adaptif: 'Adaptive', 'Asal buang': 'Random', Pemula: 'Beginner', Pembalap: 'Racer', Lumayan: 'Decent',
  'Pilih peluang × poin terbaik': 'Picks the best chance × points', 'Menang kecil secepatnya': 'Small wins as fast as possible', 'Rela lambat demi tangan 15+ poin': 'Goes slowly for hands of 15+ points', 'Mengutamakan satu motif': 'Prefers one suit', 'Mengutamakan Tujuh Pasangan': 'Prefers Seven Pairs',
  'Tidak pernah CHI atau PONG': 'Never calls CHI or PONG', 'Menghindari buangan berbahaya': 'Avoids dangerous throws', 'Berubah sesuai posisi skor': 'Changes with the score', 'Buang acak, sering PONG/CHI': 'Throws at random, calls a lot', 'PONG hampir semuanya, lupa hitung poin': 'Calls PONG on almost everything, forgets to count points',
  'Mengejar susunan tercepat tanpa melihat poin': 'Chases the fastest hand and ignores points', 'Mengerti poin tapi sering salah pilih': 'Knows the points but often picks wrong',
  // hands and extra points
  'Semua Kuartet': 'All Kongs', 'Empat Angin Besar': 'Big Four Winds', 'Empat Angin Kecil': 'Little Four Winds', 'Tiga Surat Besar': 'Big Three Dragons', 'Tiga Surat Kecil': 'Little Three Dragons', 'Semua Angin/Surat': 'All Winds/Dragons', 'Semua Terminal': 'All Terminals', 'Campuran Terminal': 'Mixed Terminals',
  '9 Pintu': 'Nine Gates', 'Seragam Lengkap': 'Full Flush', 'Setengah Seragam': 'Half Flush', '4 Deret Urut': 'All Runs', '4 Trio': 'All Trios', 'Urutan Lengkap': 'Full Straight', '7 Pasangan': 'Seven Pairs', 'Tujuh Pasangan': 'Seven Pairs', '13 Pusaka': 'Thirteen Orphans', '4 Joker': '4 Jokers', '8 Bunga': '8 Flowers', '8 Bunga Lengkap': 'All 8 Flowers',
  'Trio merah': 'Red dragon trio', 'Trio hijau': 'Green dragon trio', 'Trio putih': 'White dragon trio', 'Trio angin meja': 'Table wind trio', 'Trio angin kursi': 'Seat wind trio', 'Pasangan 2': 'Pair of 2s', 'Pasangan 8': 'Pair of 8s', 'Pasangan 2 / 8': 'Pair of 2s / 8s',
  '2 joker jadi pasangan': '2 jokers as the pair', '3 joker jadi trio': '3 jokers as a trio', '2 joker = pasangan': '2 jokers as the pair', '3 joker = trio': '3 jokers as a trio', '1 joker': '1 joker', '2 joker': '2 jokers', '3 joker': '3 jokers', 'Tiap joker': 'Each joker', 'Tanpa joker': 'No joker',
  'Tanpa bunga, surat, dan angin': 'No flowers, dragons or winds', 'Tanpa bunga, surat, angin': 'No flowers, dragons or winds', 'Seluruhnya dari dinding': 'All from the wall', 'ZI-MO': 'ZI-MO', 'ZI-MO tertutup': 'Concealed ZI-MO', 'Tangan tertutup': 'Concealed hand',
  '1 bunga merah': '1 red flower', '2 bunga merah': '2 red flowers', '3 bunga merah': '3 red flowers', '4 bunga merah': '4 red flowers', '4 bunga hitam': '4 black flowers', 'Bunga merah': 'Red flower', 'Bunga kursi': 'Seat flower', 'Bunga kursi sendiri': 'Own seat flower',
  'Cepat selesai': 'Finish fast', 'Tiga Surat': 'Three Dragons', 'Empat Angin': 'Four Winds', 'Joker jadi pasangan': 'Joker as the pair', 'Joker jadi trio': 'Joker as a trio', 'Tinggal satu ubin': 'One tile away',
  // points page
  'minimal lanjutan': 'minimum, advanced', Tambahan: 'Extra points', Susunan: 'Hands', 'Dua angka: dengan joker / tanpa joker': 'Two numbers: with joker / without joker', 'Aturan yang belum pasti': 'Rules still unclear', 'Tebakan simulator. Tanyakan ke wasit.': "The simulator's guess. Ask the referee.",
  'Tangan besar tanpa joker: apakah masih dapat +2 Tanpa joker? Di sini tidak.': 'Big hands without a joker: do they still get +2 for No joker? Not here.',
  'Setelah melewatkan HU: semua HU ditutup sampai giliran Anda selesai, atau hanya ubin itu? Di sini semua.': 'After skipping a HU: is every HU blocked until your turn is over, or only that tile? Here, every HU.',
  'Ubin joker selalu dihitung joker, juga saat dipakai sebagai dirinya sendiri.': 'A joker tile always counts as a joker, even when used as itself.', 'Ubin yang ditambahkan ke PONG tidak bisa di-HU lawan.': 'Opponents cannot HU on a tile you add to a PONG.',
};
/** The text in the chosen language, with {0}, {1}… filled in. */
export const tr = (s, ...v) => { const x = lang.now === 'en' ? EN[s] ?? s : s; return v.length ? x.replace(/\{(\d)\}/g, (_, i) => v[i]) : x; };
