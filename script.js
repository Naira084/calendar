const $ = (id) => document.getElementById(id);
const KUNCI = "jadwalKalender";

// Ubah objek Date menjadi "YYYY-MM-DD" sesuai waktu lokal
function keTeks(d) {
    const bulan = String(d.getMonth() + 1).padStart(2, "0");
    const hari = String(d.getDate()).padStart(2, "0");
    return `${d.getFullYear()}-${bulan}-${hari}`;
}

function muat() {
    try { return JSON.parse(localStorage.getItem(KUNCI)) || []; }
    catch { return []; }
}

function simpan() {
    try { localStorage.setItem(KUNCI, JSON.stringify(jadwal)); }
    catch { alert("Jadwal tidak bisa disimpan di browser ini."); }
}

let jadwal = muat();
let dipilih = keTeks(new Date());
let tampil = new Date(new Date().getFullYear(), new Date().getMonth(), 1);

function buat(tag, teks, kelas) {
    const el = document.createElement(tag);
    if (teks) el.textContent = teks;
    if (kelas) el.className = kelas;
    return el;
}

// Jadwal pada satu tanggal, diurutkan berdasarkan jam
function jadwalPada(tanggal) {
    return jadwal
        .filter((j) => j.tanggal === tanggal)
        .sort((a, b) => a.jam.localeCompare(b.jam));
}

function gambarKalender() {
    const tahun = tampil.getFullYear();
    const bulan = tampil.getMonth();
    $("judulBulan").textContent = tampil.toLocaleDateString("id-ID", { month: "long", year: "numeric" });

    const kalender = $("kalender");
    kalender.innerHTML = "";
    ["Min", "Sen", "Sel", "Rab", "Kam", "Jum", "Sab"].forEach((h) =>
        kalender.append(buat("div", h, "nama-hari")));

    // Kotak kosong sebelum tanggal 1
    for (let i = 0; i < tampil.getDay(); i++) kalender.append(buat("div"));

    const jumlahHari = new Date(tahun, bulan + 1, 0).getDate();
    for (let n = 1; n <= jumlahHari; n++) {
        const tanggal = keTeks(new Date(tahun, bulan, n));
        const kotak = buat("button", "", "hari");
        kotak.append(buat("span", n));
        if (tanggal === keTeks(new Date())) kotak.classList.add("hari-ini");
        if (tanggal === dipilih) kotak.classList.add("dipilih");

        jadwalPada(tanggal).forEach((j) =>
            kotak.append(buat("span", `${j.jam} ${j.judul}`, "label")));

        kotak.onclick = () => { dipilih = tanggal; gambar(); };
        kalender.append(kotak);
    }
}

function gambarDaftar() {
    $("tanggal").value = dipilih;
    $("judulDaftar").textContent = "Jadwal " + new Date(dipilih + "T00:00").toLocaleDateString("id-ID", { day: "numeric", month: "long", year: "numeric" });

    const daftar = $("daftar");
    daftar.innerHTML = "";
    const isi = jadwalPada(dipilih);
    if (isi.length === 0) daftar.append(buat("li", "Belum ada jadwal."));

    isi.forEach((j) => {
        const li = buat("li");
        const info = buat("div");
        info.append(buat("strong", `${j.jam} - ${j.judul}`), buat("p", j.catatan));

        const hapus = buat("button", "Hapus", "hapus");
        hapus.onclick = () => {
            if (!confirm(`Hapus jadwal "${j.judul}"?`)) return;
            jadwal = jadwal.filter((x) => x.id !== j.id);
            simpan();
            gambar();
        };

        li.append(info, hapus);
        daftar.append(li);
    });
}

function gambar() {
    gambarKalender();
    gambarDaftar();
}

$("form").onsubmit = (e) => {
    e.preventDefault();
    const judul = $("judul").value.trim();
    if (!judul) return;

    const baru = {
        id: Date.now(),
        judul,
        tanggal: $("tanggal").value,
        jam: $("jam").value,
        catatan: $("catatan").value.trim(),
    };
    jadwal.push(baru);
    simpan();

    // Langsung tampilkan bulan dan tanggal jadwal yang baru
    dipilih = baru.tanggal;
    const d = new Date(baru.tanggal + "T00:00");
    tampil = new Date(d.getFullYear(), d.getMonth(), 1);
    e.target.reset();
    gambar();
};

$("sebelum").onclick = () => { tampil.setMonth(tampil.getMonth() - 1); gambarKalender(); };
$("sesudah").onclick = () => { tampil.setMonth(tampil.getMonth() + 1); gambarKalender(); };

gambar();