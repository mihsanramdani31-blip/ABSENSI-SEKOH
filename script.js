
// Mengambil data dari Local Storage
let siswa = JSON.parse(localStorage.getItem("siswa")) || [];
let absensi = JSON.parse(localStorage.getItem("absensi")) || [];

const hariIni = new Date().toLocaleDateString("en-CA");

// Mengatur tanggal
document.getElementById("tanggal").textContent =
    "Tanggal: " + new Date().toLocaleDateString("id-ID");

document.getElementById("tanggalAbsensi").value = hariIni;
document.getElementById("tanggalLaporan").value = hariIni;

// Navigasi halaman
function showPage(page) {
    document.querySelectorAll(".page").forEach(item => {
        item.classList.add("hidden");
    });

    document.getElementById(page).classList.remove("hidden");

    if (page === "dashboard") updateDashboard();
    if (page === "siswa") tampilkanSiswa();
    if (page === "absensi") tampilkanAbsensi();
    if (page === "laporan") tampilkanLaporan();
}

// Menyimpan data
function simpanData() {
    localStorage.setItem("siswa", JSON.stringify(siswa));
    localStorage.setItem("absensi", JSON.stringify(absensi));
}

// Menambah siswa
document.getElementById("formSiswa").addEventListener("submit", function(e) {
    e.preventDefault();

    const nis = document.getElementById("nis").value.trim();
    const nama = document.getElementById("nama").value.trim();
    const kelas = document.getElementById("kelas").value.trim();

    if (siswa.some(s => s.nis === nis)) {
        alert("NIS sudah terdaftar!");
        return;
    }

    siswa.push({ nis, nama, kelas });

    simpanData();
    this.reset();
    tampilkanSiswa();
    updateDashboard();

    alert("Data siswa berhasil ditambahkan!");
});

// Menampilkan siswa
function tampilkanSiswa() {
    const tabel = document.getElementById("tabelSiswa");
    const pencarian = document.getElementById("cariSiswa").value.toLowerCase();

    tabel.innerHTML = "";

    const hasil = siswa.filter(s =>
        s.nama.toLowerCase().includes(pencarian) ||
        s.nis.toLowerCase().includes(pencarian)
    );

    hasil.forEach((s, i) => {
        tabel.innerHTML += `
            <tr>
                <td>${i + 1}</td>
                <td>${s.nis}</td>
                <td>${s.nama}</td>
                <td>${s.kelas}</td>
                <td>
                    <button onclick="editSiswa('${s.nis}')">Edit</button>
                    <button onclick="hapusSiswa('${s.nis}')">Hapus</button>
                </td>
            </tr>
        `;
    });
}

// Pencarian siswa
document.getElementById("cariSiswa").addEventListener("input", tampilkanSiswa);

// Edit siswa
function editSiswa(nis) {
    const s = siswa.find(item => item.nis === nis);
    if (!s) return;

    const namaBaru = prompt("Nama siswa:", s.nama);
    if (namaBaru === null || !namaBaru.trim()) return;

    const kelasBaru = prompt("Kelas:", s.kelas);
    if (kelasBaru === null || !kelasBaru.trim()) return;

    s.nama = namaBaru.trim();
    s.kelas = kelasBaru.trim();

    simpanData();
    tampilkanSiswa();
    tampilkanAbsensi();
    updateDashboard();
}

// Hapus siswa
function hapusSiswa(nis) {
    if (!confirm("Yakin ingin menghapus siswa ini?")) return;

    siswa = siswa.filter(s => s.nis !== nis);

    // Menghapus riwayat absensi siswa tersebut
    absensi = absensi.filter(a => a.nis !== nis);

    simpanData();
    tampilkanSiswa();
    updateDashboard();
}

// Menampilkan tabel absensi
function tampilkanAbsensi() {
    const tanggal = document.getElementById("tanggalAbsensi").value;
    const tabel = document.getElementById("tabelAbsensi");

    tabel.innerHTML = "";

    siswa.forEach((s, i) => {
        const data = absensi.find(a =>
            a.nis === s.nis && a.tanggal === tanggal
        );

        const status = data ? data.status : "Hadir";

        tabel.innerHTML += `
            <tr>
                <td>${i + 1}</td>
                <td>${s.nis}</td>
                <td>${s.nama}</td>
                <td>${s.kelas}</td>
                <td>
                    <select class="status" data-nis="${s.nis}">
                        <option value="Hadir" ${status === "Hadir" ? "selected" : ""}>Hadir</option>
                        <option value="Izin" ${status === "Izin" ? "selected" : ""}>Izin</option>
                        <option value="Sakit" ${status === "Sakit" ? "selected" : ""}>Sakit</option>
                        <option value="Alpa" ${status === "Alpa" ? "selected" : ""}>Alpa</option>
                    </select>
                </td>
            </tr>
        `;
    });
}

// Menyimpan absensi
function simpanAbsensi() {
    const tanggal = document.getElementById("tanggalAbsensi").value;

    if (!tanggal) {
        alert("Pilih tanggal absensi!");
        return;
    }

    const pilihan = document.querySelectorAll(".status");

    pilihan.forEach(p => {
        const nis = p.dataset.nis;

        const index = absensi.findIndex(a =>
            a.nis === nis && a.tanggal === tanggal
        );

        const data = {
            nis: nis,
            tanggal: tanggal,
            status: p.value
        };

        if (index >= 0) {
            absensi[index] = data;
        } else {
            absensi.push(data);
        }
    });

    simpanData();
    updateDashboard();
    alert("Absensi berhasil disimpan!");
}

// Menampilkan laporan
function tampilkanLaporan() {
    const tanggal = document.getElementById("tanggalLaporan").value;
    const tabel = document.getElementById("tabelLaporan");

    tabel.innerHTML = "";

    const dataTanggal = absensi.filter(a => a.tanggal === tanggal);

    dataTanggal.forEach((a, i) => {
        const s = siswa.find(item => item.nis === a.nis);

        if (!s) return;

        tabel.innerHTML += `
            <tr>
                <td>${i + 1}</td>
                <td>${s.nama}</td>
                <td>${s.kelas}</td>
                <td>${a.status}</td>
            </tr>
        `;
    });

    if (dataTanggal.length === 0) {
        tabel.innerHTML = `
            <tr>
                <td colspan="4">Belum ada data absensi.</td>
            </tr>
        `;
    }
}

// Dashboard
function updateDashboard() {
    const dataHariIni = absensi.filter(a => a.tanggal === hariIni);

    document.getElementById("totalSiswa").textContent = siswa.length;

    document.getElementById("totalHadir").textContent =
        dataHariIni.filter(a => a.status === "Hadir").length;

    document.getElementById("totalIzin").textContent =
        dataHariIni.filter(a => a.status === "Izin").length;

    document.getElementById("totalSakit").textContent =
        dataHariIni.filter(a => a.status === "Sakit").length;

    document.getElementById("totalAlpa").textContent =
        dataHariIni.filter(a => a.status === "Alpa").length;
}

// Menjalankan dashboard saat aplikasi dibuka
updateDashboard();
