// Fungsi menambah baris input cabai
function tambahBarisCabai() {
    const wadah = document.getElementById('wadah-cabai');
    const barisBaru = document.createElement('div');
    barisBaru.className = 'cabai-row';
    barisBaru.innerHTML = `
        <input type="text" class="input-jenis" placeholder="Jenis (Cth: Keriting)">
        <input type="number" class="input-shu" placeholder="SHU" value="0">
        <input type="number" class="input-jumlah" placeholder="Jml" value="0">
        <button class="btn-hapus" onclick="hapusBaris(this)">X</button>
    `;
    wadah.appendChild(barisBaru);
}

// Fungsi menghapus baris input cabai
function hapusBaris(tombol) {
    tombol.parentElement.remove();
}

function hitungKepedasan() {
    const makanan = document.getElementById('makanan').value;
    
    // 1. PRA-PEMROSESAN: Menghitung SHU Gabungan & Total Cabai
    const barisCabai = document.querySelectorAll('.cabai-row');
    let totalJumlah = 0;
    let totalBobotSHU = 0;

    barisCabai.forEach(baris => {
        let shu = parseFloat(baris.querySelector('.input-shu').value) || 0;
        let jml = parseFloat(baris.querySelector('.input-jumlah').value) || 0;
        
        totalJumlah += jml;
        totalBobotSHU += (shu * jml);
    });

    // Jika tidak ada cabai sama sekali
    if (totalJumlah === 0) {
        alert("Masukkan minimal 1 cabai!");
        return;
    }

    // Rumus Rata-rata Tertimbang (Weighted Average)
    let shuGabungan = totalBobotSHU / totalJumlah;

    // 2. FUZZIFIKASI 
    let muShuRendah = 0;
    let muShuTinggi = 0;
    
    // Menggunakan shuGabungan bukan shu tunggal lagi
    if (shuGabungan <= 10000) {
        muShuRendah = 1;
        muShuTinggi = 0;
    } else if (shuGabungan >= 80000) {
        muShuRendah = 0;
        muShuTinggi = 1;
    } else {
        muShuRendah = (80000 - shuGabungan) / (80000 - 10000);
        muShuTinggi = (shuGabungan - 10000) / (80000 - 10000);
    }

    let muJumlahSedikit = 0;
    let muJumlahBanyak = 0;

    // Menggunakan totalJumlah
    if (totalJumlah <= 1) {
        muJumlahSedikit = 1;
        muJumlahBanyak = 0;
    } else if (totalJumlah >= 10) {
        muJumlahSedikit = 0;
        muJumlahBanyak = 1;
    } else {
        muJumlahSedikit = (10 - totalJumlah) / (10 - 1);
        muJumlahBanyak = (totalJumlah - 1) / (10 - 1);
    }

    // 3. INFERENSI RULE BASE (Sugeno Orde-1)
    let alpha1 = Math.min(muShuRendah, muJumlahSedikit);
    let z1 = 20 + (totalJumlah * 0.5); 

    let alpha2 = Math.min(muShuRendah, muJumlahBanyak);
    let z2 = 40 + (totalJumlah * 2);

    let alpha3 = Math.min(muShuTinggi, muJumlahSedikit);
    let z3 = 60 + (totalJumlah * 3);

    let alpha4 = Math.min(muShuTinggi, muJumlahBanyak);
    let z4 = 80 + (totalJumlah * 5); 

    // 4. DEFUZZIFIKASI
    let totalAlpha = alpha1 + alpha2 + alpha3 + alpha4;
    let skorAkhir = 0;

    if (totalAlpha > 0) {
        skorAkhir = (alpha1*z1 + alpha2*z2 + alpha3*z3 + alpha4*z4) / totalAlpha;
    }

    // 5. PENENTUAN KATEGORI
    let teksHasil = "";
    if (skorAkhir <= 40) {
        teksHasil = "Tidak Pedas";
    } else if (skorAkhir <= 65) {
        teksHasil = "Sedang";
    } else if (skorAkhir <= 80) {
        teksHasil = "Pedas";
    } else if (skorAkhir <= 130) {
        teksHasil = "Sangat Pedas";
    } else {
        teksHasil = "Ekstrem / Berbahaya ☠️"; 
    }

    // 6. TAMPILKAN HASIL
    document.getElementById('resMakanan').innerText = makanan;
    document.getElementById('resJumlah').innerText = totalJumlah;
    document.getElementById('resSHU').innerText = Math.round(shuGabungan).toLocaleString('id-ID'); // Diformat agar rapi
    document.getElementById('resSkor').innerText = skorAkhir.toFixed(2);
    document.getElementById('resHasil').innerText = teksHasil;

    document.getElementById('resultBox').style.display = 'block';
}