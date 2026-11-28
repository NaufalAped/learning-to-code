// ===== Pengaturan login =====
// Catatan: ini hanya pembatas tampilan. Kode ini bisa dibaca siapa pun yang
// membuka "View source", jadi jangan pakai kata sandi yang sama dengan akun lain.
const USERNAME = "NaufalJiwoo";
const PASSWORD = "081333";
const KUNCI_LOGIN = "login-tersimpan";

const $ = (id) => document.getElementById(id);

// ===== Data tugas =====
// Setiap tugas: { id, nama, matkul, tenggat, selesai, selesaiPada, diingatkan }
let tugas = JSON.parse(localStorage.getItem("tugas")) || [];
tugas.forEach((t) => {
  t.id = t.id || Date.now().toString(36) + Math.random().toString(36).slice(2, 6);
  t.selesai = !!t.selesai; // data lama (versi sebelumnya) dianggap belum selesai
});

function simpan() {
  localStorage.setItem("tugas", JSON.stringify(tugas));
}

// ===== Fungsi bantu =====
function format(teks) {
  return new Date(teks).toLocaleString("id-ID", {
    day: "numeric", month: "short", year: "numeric",
    hour: "2-digit", minute: "2-digit",
  });
}

function sisaWaktu(tenggat) {
  const selisih = new Date(tenggat) - new Date();
  const menit = Math.floor(Math.abs(selisih) / 60000);
  const hari = Math.floor(menit / 1440);
  const jam = Math.floor((menit % 1440) / 60);
  let teks;
  if (hari > 0) teks = hari + " hari " + jam + " jam";
  else if (jam > 0) teks = jam + " jam " + (menit % 60) + " menit";
  else teks = menit + " menit";
  return selisih < 0 ? "Terlambat " + teks : teks + " lagi";
}

function kelasBaris(tenggat) {
  const jamSisa = (new Date(tenggat) - new Date()) / 3600000;
  if (jamSisa < 0) return "terlambat";
  if (jamSisa <= 24) return "dekat";
  return "";
}

function tombol(teks, kelas, aksi) {
  const b = document.createElement("button");
  b.type = "button";
  b.className = kelas;
  b.textContent = teks;
  b.onclick = aksi;
  return b;
}

function buatTabel(kepala, baris) {
  const wadah = document.createElement("div");
  wadah.className = "gulir";
  const tabel = document.createElement("table");

  const trKepala = tabel.createTHead().insertRow();
  kepala.forEach((k) => {
    const th = document.createElement("th");
    th.textContent = k;
    trKepala.appendChild(th);
  });

  const badan = tabel.createTBody();
  baris.forEach((b) => {
    const tr = badan.insertRow();
    if (b.kelas) tr.className = b.kelas;
    b.sel.forEach((isi) => {
      const td = tr.insertCell();
      if (isi instanceof Node) td.appendChild(isi);
      else td.textContent = isi; // textContent aman dari kode jahat
    });
  });

  wadah.appendChild(tabel);
  return wadah;
}

function kotakKosong(teks) {
  const d = document.createElement("div");
  d.className = "kosong";
  d.textContent = teks;
  return d;
}

let timerPesan;
function tampilPesan(teks) {
  const p = $("pesan");
  p.textContent = teks;
  p.hidden = false;
  clearTimeout(timerPesan);
  timerPesan = setTimeout(() => { p.hidden = true; }, 3500);
}

// ===== Tab =====
function bukaTab(nama) {
  ["tambah", "daftar", "riwayat"].forEach((n) => {
    $("p-" + n).hidden = n !== nama;
  });
  document.querySelectorAll("#tab button").forEach((b) => {
    b.classList.toggle("aktif", b.dataset.tab === nama);
  });
}

document.querySelectorAll("#tab button").forEach((b) => {
  b.addEventListener("click", () => bukaTab(b.dataset.tab));
});

// ===== Tampilkan List tugas =====
function renderDaftar() {
  const wadah = $("wadah-daftar");
  wadah.innerHTML = "";

  const aktif = tugas
    .filter((t) => !t.selesai)
    .sort((a, b) => a.tenggat.localeCompare(b.tenggat));

  $("jml-daftar").textContent = aktif.length || "";

  if (!aktif.length) {
    wadah.appendChild(kotakKosong("Belum ada tugas. Buka tab Masukkan tugas untuk menambah."));
    return;
  }

  const baris = aktif.map((t) => {
    const hapus = tombol("Hapus (sudah dikerjakan)", "tombol kecil bahaya", () => {
      t.selesai = true;
      t.selesaiPada = new Date().toISOString();
      simpan();
      render();
      tampilPesan("Tugas " + t.nama + " dipindah ke Riwayat.");
    });
    return {
      kelas: kelasBaris(t.tenggat),
      sel: [t.nama, t.matkul, format(t.tenggat), sisaWaktu(t.tenggat), hapus],
    };
  });

  wadah.appendChild(buatTabel(["Nama tugas", "Mata kuliah", "Tenggat", "Sisa waktu", "Aksi"], baris));
}

// ===== Tampilkan Riwayat =====
function renderRiwayat() {
  const wadah = $("wadah-riwayat");
  wadah.innerHTML = "";

  const selesai = tugas
    .filter((t) => t.selesai)
    .sort((a, b) => (b.selesaiPada || "").localeCompare(a.selesaiPada || ""));

  $("btn-kosongkan").hidden = !selesai.length;

  if (!selesai.length) {
    wadah.appendChild(kotakKosong("Belum ada tugas yang selesai dikerjakan."));
    return;
  }

  const baris = selesai.map((t) => ({
    sel: [
      t.nama,
      t.matkul,
      format(t.tenggat),
      t.selesaiPada ? format(t.selesaiPada) : "-",
    ],
  }));

  wadah.appendChild(buatTabel(["Nama tugas", "Mata kuliah", "Tenggat", "Dikerjakan pada"], baris));
}

function render() {
  renderDaftar();
  renderRiwayat();
}

// ===== Form: Masukkan tugas =====
$("form-tugas").addEventListener("submit", (e) => {
  e.preventDefault();
  const nama = $("nama").value.trim();

  tugas.push({
    id: Date.now().toString(36) + Math.random().toString(36).slice(2, 6),
    nama: nama,
    matkul: $("matkul").value.trim(),
    tenggat: $("tenggat").value,
    selesai: false,
  });

  simpan();
  e.target.reset();
  render();
  bukaTab("daftar");
  tampilPesan("Tugas " + nama + " berhasil disimpan.");
});

$("btn-kosongkan").addEventListener("click", () => {
  if (!confirm("Hapus semua riwayat tugas yang sudah dikerjakan?")) return;
  tugas = tugas.filter((t) => !t.selesai);
  simpan();
  render();
});

// ===== Login (sekali input, lalu diingat di browser) =====
function tampilkanHalaman() {
  const masuk = localStorage.getItem(KUNCI_LOGIN) === "ya";
  $("halaman-login").hidden = masuk;
  $("halaman-utama").hidden = !masuk;
  if (masuk) {
    $("nama-user").textContent = USERNAME;
    render();
  }
}

$("form-login").addEventListener("submit", (e) => {
  e.preventDefault();
  const u = $("username").value.trim();
  const p = $("password").value;

  if (u === USERNAME && p === PASSWORD) {
    localStorage.setItem(KUNCI_LOGIN, "ya"); // inilah yang membuat login "diingat"
    $("pesan-login").hidden = true;
    e.target.reset();
    tampilkanHalaman();
  } else {
    $("pesan-login").textContent = "Nama pengguna atau kata sandi salah.";
    $("pesan-login").hidden = false;
    $("password").value = "";
  }
});

$("btn-keluar").addEventListener("click", () => {
  localStorage.removeItem(KUNCI_LOGIN);
  bukaTab("tambah");
  tampilkanHalaman();
});

// ===== Notifikasi tenggat (hanya jalan saat halaman masih terbuka) =====
const BATAS_JAM = 24; // ingatkan kalau tenggat kurang dari 24 jam lagi
const tombolNotif = $("btn-notif");

function perbaruiTombolNotif() {
  if (!("Notification" in window)) {
    tombolNotif.hidden = true;
  } else if (Notification.permission === "granted") {
    tombolNotif.textContent = "Notifikasi aktif";
    tombolNotif.disabled = true;
  } else if (Notification.permission === "denied") {
    tombolNotif.textContent = "Notifikasi diblokir di browser";
    tombolNotif.disabled = true;
  }
}

tombolNotif.addEventListener("click", () => {
  Notification.requestPermission().then(perbaruiTombolNotif);
});

function cekTenggat() {
  if (!("Notification" in window) || Notification.permission !== "granted") return;

  tugas.forEach((t) => {
    if (t.selesai) return;
    const sisaJam = (new Date(t.tenggat) - new Date()) / 3600000;
    if (sisaJam > 0 && sisaJam <= BATAS_JAM && !t.diingatkan) {
      new Notification("Tenggat dekat: " + t.nama, {
        body: t.matkul + ", sisa waktu " + sisaWaktu(t.tenggat),
      });
      t.diingatkan = true; // supaya tidak muncul berulang
      simpan();
    }
  });
}

setInterval(() => {
  cekTenggat();
  if (localStorage.getItem(KUNCI_LOGIN) === "ya") render(); // segarkan "sisa waktu"
}, 60000);

// ===== Mulai =====
perbaruiTombolNotif();
cekTenggat();
tampilkanHalaman();