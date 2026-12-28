/* =========================================================
   GempaEdu — Data demo terpusat
   Catatan: seluruh isi profil, materi, dan dialog adalah
   konten placeholder untuk keperluan prototipe frontend.
   ========================================================= */

window.GEMPA_DATA = {
  profile: {
    name: "Ilham Wijaya S.",
    shortName: "Pak Ilham",
    role: "Mahasiswa Pendidikan Fisika",
    focus: "Fisika Kebencanaan & Seismologi",
    tagline: "Belajar gempa, siap menghadapi bencana.",
    headline: "Memahami getaran bumi lewat fisika, menyiapkan langkah lewat edukasi.",
    bio: "Saya adalah mahasiswa Pendidikan Fisika yang berfokus pada Fisika Kebencanaan dan Seismologi. Melalui penelitian, pengajaran, dan media pembelajaran interaktif, saya membantu mahasiswa dan masyarakat memahami energi gempa bumi serta langkah mitigasi yang tepat.",
    bio2: "Saya percaya literasi kebencanaan bukan hanya milik para ahli. Dengan pendekatan fisika yang sederhana, visual, dan menyenangkan, setiap orang dapat memahami mengapa bumi bergetar dan apa yang harus dilakukan ketika guncangan datang.",
    quote: "Sains menjelaskan mengapa bumi berguncang; kesiapan menentukan apa yang terjadi setelahnya.",
    email: "ilhmwjy13@gmail.com",
    office: "Universitas Nurul Huda, OKU Timur",
    location: "OKU Timur, Sumatra Selatan, Indonesia",
    availability: "Terbuka untuk kolaborasi riset, pengabdian masyarakat, dan pelatihan mitigasi sekolah.",
    socials: [
      { label: "Google Scholar", href: "#", icon: "graduation-cap" },
      { label: "ResearchGate", href: "#", icon: "flask-conical" },
      { label: "LinkedIn", href: "#", icon: "linkedin" },
      { label: "YouTube", href: "#", icon: "youtube" }
    ]
  },

  stats: [
    { value: "10+", label: "Tahun mengajar Fisika" },
    { value: "24", label: "Publikasi & prosiding" },
    { value: "1.200+", label: "Mahasiswa & siswa teredukasi" },
    { value: "18", label: "Sekolah mitra mitigasi" }
  ],

  expertise: [
    { icon: "activity", title: "Fisika Kebencanaan", desc: "Kajian fisik proses gempa, amplifikasi gelombang, dan risiko bencana.", tone: "blue", href: "materi.html#mengenal-gempa-bumi" },
    { icon: "waves", title: "Seismologi Dasar", desc: "Analisis gelombang seismik, sumber gempa, dan struktur bumi.", tone: "sky", href: "materi.html#seismograf-magnitudo-intensitas" },
    { icon: "audio-waveform", title: "Getaran & Gelombang", desc: "Pemodelan osilasi, resonansi bangunan, dan respons dinamik.", tone: "violet", href: "materi.html#gelombang-seismik" },
    { icon: "shield-check", title: "Edukasi Mitigasi", desc: "Perancangan modul dan simulasi kesiapsiagaan berbasis sekolah.", tone: "emerald", href: "materi.html#mitigasi-pra-bencana" },
    { icon: "cpu", title: "Komputasi Geofisika", desc: "Pengolahan sinyal seismik dan pemodelan numerik sederhana.", tone: "amber", href: "jelajah.html#lab" },
    { icon: "presentation", title: "Media Pembelajaran", desc: "Visualisasi 3D, laboratorium virtual, dan kelas interaktif.", tone: "rose", href: "simulasi.html" }
  ],

  education: [
    { year: "2011 — 2017", title: "SD Negeri 2 Tugumulyo", place: "Belitang Madang Raya, OKU Timur", desc: "Pendidikan dasar." },
    { year: "2017 — 2020", title: "SMP Negeri 3 Belitang Madang Raya", place: "OKU Timur, Sumatera Selatan", desc: "Pendidikan menengah pertama." },
    { year: "2020 — 2023", title: "SMK Muhammadiyah Belitang", place: "OKU Timur, Sumatera Selatan", desc: "Pendidikan menengah kejuruan." },
    { year: "2024 — Sekarang", title: "S1 Pendidikan Fisika", place: "Universitas Nurul Huda", desc: "Fokus pada fisika kebencanaan, seismologi, dan media pembelajaran interaktif." }
  ],

  publications: [
    { year: "2024", title: "Amplifikasi Gelombang Seismik pada Cekungan Sedimen: Studi Kasus Wilayah Perkotaan", journal: "Jurnal Fisika Indonesia", tag: "Seismologi", href: "#" },
    { year: "2023", title: "Efektivitas Simulasi Kelas Virtual untuk Literasi Mitigasi Gempa Siswa SMA", journal: "Indonesian Journal of Science Education", tag: "Pendidikan", href: "#" },
    { year: "2022", title: "Estimasi Parameter Sumber Gempa Menggunakan Inversi Waveform Tiga Komponen", journal: "Prosiding Seminar Nasional Geofisika", tag: "Geofisika", href: "#" },
    { year: "2021", title: "Resonansi Struktur Bangunan Rendah terhadap Getaran Permukaan", journal: "Jurnal Teknik Sipil & Fisika Terapan", tag: "Getaran", href: "#" }
  ],

  testimonials: [
    { quote: "Materi gelombang seismik yang biasanya abstrak jadi mudah dibayangkan lewat simulasi kelas 3D. Mahasiswa jauh lebih aktif bertanya.", name: "Rani P.", role: "Mahasiswa Pendidikan Fisika" },
    { quote: "Pelatihan mitigasi dari Pak Ilham membuat siswa kami tahu persis apa yang harus dilakukan saat simulasi gempa. Sangat aplikatif.", name: "Dedi S.", role: "Guru SMA Mitra" },
    { quote: "Penjelasannya selalu menghubungkan rumus dengan fenomena nyata. Fisika jadi terasa dekat dan relevan.", name: "Sinta M.", role: "Alumni, Asisten Peneliti" }
  ],

  categories: [
    { id: "pengertian", label: "Dasar Gempa", icon: "activity", tone: "blue", desc: "Definisi, energi, dan konsep dasar gempa bumi." },
    { id: "gelombang_fisika", label: "Gelombang & Fisika", icon: "waves", tone: "sky", desc: "Gelombang P, S, Love, Rayleigh, dan rumusnya." },
    { id: "penyebab", label: "Penyebab Gempa", icon: "mountain", tone: "rose", desc: "Tektonik, vulkanik, runtuhan, dan tumbukan." },
    { id: "alat_ukur", label: "Alat & Skala", icon: "gauge", tone: "violet", desc: "Seismograf, magnitudo, dan intensitas." },
    { id: "mitigasi", label: "Mitigasi", icon: "shield-check", tone: "emerald", desc: "Pra, saat, dan pasca bencana." }
  ],

  materials: [
    {
      id: 1,
      slug: "mengenal-gempa-bumi",
      title: "Mengenal Gempa Bumi dari Sudut Pandang Fisika",
      category: "pengertian",
      level: "Dasar",
      duration: 8,
      icon: "activity",
      featured: true,
      summary: "Gempa bumi adalah pelepasan energi elastis secara tiba-tiba di dalam bumi yang merambat sebagai gelombang seismik. Kenali konsep dasarnya di sini.",
      content: `
        <p>Setiap tahun, bumi kita bergetar jutaan kali. Sebagian besar getaran itu terlalu kecil untuk dirasakan, tetapi sebagian lain mampu merobohkan bangunan dan mengubah lanskap. Dalam fisika, gempa bumi dipahami sebagai peristiwa pelepasan energi yang tersimpan di dalam batuan.</p>

        <figure class="materi-photo">
          <img src="https://commons.wikimedia.org/wiki/Special:FilePath/Cianjur%20earthquake%20damage%201.jpg?width=1200" alt="Kerusakan bangunan akibat gempa Cianjur 2022" loading="lazy" />
          <figcaption>Dampak nyata gempa Cianjur 2022 — kerusakan dinding dan struktur bangunan · Foto: Wikimedia Commons</figcaption>
        </figure>

        <h2 id="definisi">Apa itu gempa bumi?</h2>
        <p><strong>Gempa bumi</strong> adalah getaran atau guncangan yang terjadi pada permukaan bumi akibat pelepasan energi dari dalam secara tiba-tiba. Energi tersebut merambat ke segala arah dalam bentuk <strong>gelombang seismik</strong>.</p>

        <div class="callout callout-info">
          <div class="callout-icon">i</div>
          <div><strong>Definisi fisika:</strong> gempa adalah respons elastik kerak bumi terhadap akumulasi tegangan yang melebihi kekuatan batuan, sehingga terjadi rekahan dan slip pada bidang patahan.</div>
        </div>

        <h2 id="energi">Dari energi potensial menjadi gelombang</h2>
        <p>Bayangkan dua lempeng batuan yang saling menekan. Selama bertahun-tahun, batuan mengalami deformasi elastis dan menyimpan energi seperti pegas yang ditekan. Ketika kekuatan batuan terlampaui, batuan pecah dan bergerak menuju posisi setimbang baru.</p>
        <p>Peristiwa ini disebut <strong>elastic rebound</strong>. Energi yang sebelumnya tersimpan berubah menjadi:</p>
        <ul>
          <li>energi gelombang seismik yang merambat melalui bumi,</li>
          <li>energi untuk memecah batuan (rekahan baru),</li>
          <li>panas akibat gesekan pada bidang patahan.</li>
        </ul>

        <div class="phet-embed">
          <p class="phet-title"><span class="phet-badge">PhET</span>Simulasi — Massa &amp; Pegas (analogi energi elastis)</p>
          <div class="phet-frame">
            <iframe src="https://phet.colorado.edu/sims/html/masses-and-springs-basics/latest/masses-and-springs-basics_en.html" allowfullscreen title="Simulasi PhET Massa dan Pegas"></iframe>
          </div>
          <p class="phet-note">Coba gantung massa pada pegas: batuan yang menahan tegangan berperilaku seperti pegas — semakin besar deformasi, semakin besar energi elastis yang tersimpan. Simulasi tidak tampil? <a href="https://phet.colorado.edu/sims/html/masses-and-springs-basics/latest/masses-and-springs-basics_en.html" target="_blank" rel="noopener">Buka di tab baru ↗</a></p>
        </div>
        <p>Besarnya energi yang dilepaskan berhubungan dengan magnitudo gempa melalui hubungan empiris Gutenberg–Richter:</p>
        <div class="callout callout-tip">
          <div class="callout-icon">ƒ</div>
          <div><strong>log₁₀ E ≈ 4,8 + 1,5 M</strong><br>dengan <code>E</code> energi dalam joule dan <code>M</code> magnitudo momen. Kenaikan 1 satuan magnitudo berarti energi sekitar 31,6 kali lebih besar.</div>
        </div>

        <h2 id="tilpon-fokus">Hiposenter, episenter, dan fokus</h2>
        <ul>
          <li><strong>Hiposenter (fokus)</strong> adalah titik di dalam bumi tempat energi gempa dilepaskan.</li>
          <li><strong>Episenter</strong> adalah titik di permukaan bumi tepat di atas hiposenter.</li>
          <li><strong>Kedalaman gempa</strong> memengaruhi tingkat kerusakan: gempa dangkal biasanya terasa lebih kuat di permukaan.</li>
        </ul>

        <h2 id="indonesia">Mengapa Indonesia sering gempa?</h2>
        <p>Indonesia terletak di pertemuan beberapa lempeng tektonik besar: Indo-Australia, Eurasia, dan Pasifik, ditambah lempeng mikro seperti Filipina dan Laut Banda. Zona pertemuan ini membentuk jalur gempa dan gunung api yang dikenal sebagai <strong>Cincin Api Pasifik</strong>.</p>
        <p>Karena itu, literasi gempa bukan sekadar pengetahuan, melainkan kebutuhan hidup. Memahami fisika gempa membantu kita menavigasi informasi, membangun bangunan yang lebih aman, dan merespons guncangan dengan tepat.</p>

        <div class="callout callout-info">
          <div class="callout-icon">★</div>
          <div><strong>Studi kasus — Gempa Cianjur 2022 (M 5,6):</strong> magnitudo moderat, tetapi dampaknya besar karena kedalaman hiposenter dangkal (±10 km) dan banyak bangunan belum memenuhi standar tahan gempa. Kedalaman sumber dan kualitas bangunan sama pentingnya dengan besarnya gempa.</div>
        </div>

        <h2 id="poin">Poin kunci</h2>
        <ul>
          <li>Gempa adalah pelepasan energi elastis yang merambat sebagai gelombang seismik.</li>
          <li>Energi berasal dari akumulasi tegangan pada batuan, dilepaskan melalui elastic rebound.</li>
          <li>Magnitudo mengukur energi; intensitas mengukur dampak di suatu lokasi.</li>
          <li>Indonesia berada pada zona tektonik aktif sehingga kesiapsiagaan menjadi kunci.</li>
        </ul>
      `
    },
    {
      id: 2,
      slug: "gelombang-seismik",
      title: "Gelombang Seismik: P, S, Love, dan Rayleigh",
      category: "gelombang_fisika",
      level: "Menengah",
      duration: 12,
      icon: "waves",
      featured: true,
      summary: "Gelombang P dan S merambat di dalam bumi, sedangkan gelombang Love dan Rayleigh menyusur permukaan. Kenali karakter dan kecepatannya.",
      content: `
        <p>Energi gempa tidak sampai ke kita secara instan. Energi itu merambat sebagai gelombang mekanik melalui batuan, dan setiap jenis gelombang memiliki cara rambat, kecepatan, serta dampak yang berbeda.</p>

        <h2 id="body-wave">1. Body wave: gelombang tubuh</h2>
        <h3>Gelombang P (primer)</h3>
        <p>Gelombang P adalah gelombang longitudinal: arah getar partikel sejajar dengan arah rambat. Gelombang ini paling cepat sehingga tercatat pertama kali oleh seismograf. Gelombang P dapat merambat melalui padat, cair, dan gas.</p>
        <h3>Gelombang S (sekunder)</h3>
        <p>Gelombang S adalah gelombang transversal: arah getar partikel tegak lurus arah rambat. Gelombang S hanya merambat melalui medium padat dan bergerak sekitar 1,7 kali lebih lambat daripada gelombang P. Karena amplitudonya lebih besar, gelombang S sering menjadi penyebab utama kerusakan bangunan.</p>

        <figure class="materi-photo">
          <img src="https://thumb.wikimedia.org/wikipedia/commons/thumb/a/a7/Earthquake_wave_paths_he.jpg/1280px-Earthquake_wave_paths_he.jpg" alt="Ilustrasi lintasan perambatan gelombang seismik dari hiposenter ke stasiun" loading="lazy" />
          <figcaption>Lintasan gelombang seismik dari sumber ke stasiun pengamatan · Foto: Wikimedia Commons</figcaption>
        </figure>

        <table>
          <thead><tr><th>Aspek</th><th>Gelombang P</th><th>Gelombang S</th></tr></thead>
          <tbody>
            <tr><td>Jenis</td><td>Longitudinal (kompresi)</td><td>Transversal (geser)</td></tr>
            <tr><td>Kecepatan</td><td>± 5–8 km/s di kerak</td><td>± 3–4,5 km/s di kerak</td></tr>
            <tr><td>Medium</td><td>Padat, cair, gas</td><td>Hanya padat</td></tr>
            <tr><td>Dampak</td><td>Getaran awal, bunyi dentuman</td><td>Goyangan kuat, kerusakan struktur</td></tr>
          </tbody>
        </table>

        <div class="callout callout-info">
          <div class="callout-icon">ƒ</div>
          <div>Kecepatan gelombang P dan S dirumuskan dari modulus medium:<br>
          <strong>v<sub>P</sub> = √((K + 4μ/3) / ρ)</strong> &nbsp;dan&nbsp; <strong>v<sub>S</sub> = √(μ / ρ)</strong><br>
          dengan <code>K</code> modulus bulk, <code>μ</code> modulus geser, dan <code>ρ</code> massa jenis batuan.</div>
        </div>

        <div class="phet-embed">
          <p class="phet-title"><span class="phet-badge">PhET</span>Simulasi — Gelombang pada Tali</p>
          <div class="phet-frame">
            <iframe src="https://phet.colorado.edu/sims/html/wave-on-a-string/latest/wave-on-a-string_en.html" allowfullscreen title="Simulasi PhET Gelombang pada Tali"></iframe>
          </div>
          <p class="phet-note">Goyangkan ujung tali untuk melihat gelombang transversal (analogi gelombang S) dan atur mode "Driving" untuk gelombang kompresi (analogi gelombang P). Amplitudo dan frekuensi bisa Anda ubah sendiri. Simulasi tidak tampil? <a href="https://phet.colorado.edu/sims/html/wave-on-a-string/latest/wave-on-a-string_en.html" target="_blank" rel="noopener">Buka di tab baru ↗</a></p>
        </div>

        <h2 id="surface-wave">2. Surface wave: gelombang permukaan</h2>
        <p>Gelombang permukaan merambat di sepanjang batas antara bumi dan udara. Meskipun lebih lambat, gelombang ini memiliki amplitudo besar dan periode panjang sehingga sangat merusak.</p>
        <ul>
          <li><strong>Gelombang Love:</strong> getaran horizontal tegak lurus arah rambat; cepat dan merusak fondasi.</li>
          <li><strong>Gelombang Rayleigh:</strong> gerakan partikel berbentuk elips, seperti gelombang laut; membuat bangunan bergoyang vertikal dan horizontal.</li>
        </ul>

        <h2 id="urutan">Urutan kedatangan gelombang</h2>
        <p>Karena kecepatannya berbeda, gelombang P tiba lebih dulu, disusul gelombang S, lalu gelombang permukaan. Selisih waktu kedatangan (S − P) digunakan untuk memperkirakan jarak episenter:</p>
        <div class="callout callout-tip">
          <div class="callout-icon">Δ</div>
          <div><strong>Δd ≈ v<sub>P</sub> · v<sub>S</sub> / (v<sub>P</sub> − v<sub>S</sub>) × (t<sub>S</sub> − t<sub>P</sub>)</strong><br>Semakin besar selisih waktu, semakin jauh stasiun dari episenter.</div>
        </div>

        <h2 id="amplifikasi">Amplifikasi dan resonansi</h2>
        <p>Ketika gelombang merambat dari batuan keras ke sedimen lunak, kecepatan gelombang menurun dan amplitudo bertambah. Fenomena ini disebut <strong>amplifikasi</strong>. Jika frekuensi dominan gelombang mendekati frekuensi alami bangunan, terjadi <strong>resonansi</strong> yang dapat memperbesar goyangan secara dramatis.</p>

        <h2 id="poin">Poin kunci</h2>
        <ul>
          <li>Gelombang P paling cepat dan tercatat pertama, gelombang S lebih merusak.</li>
          <li>Gelombang permukaan (Love & Rayleigh) memiliki amplitudo besar dan periode panjang.</li>
          <li>Selisih waktu P–S dapat digunakan untuk memperkirakan jarak episenter.</li>
          <li>Amplifikasi dan resonansi menjelaskan mengapa kerusakan bisa sangat lokal.</li>
        </ul>
      `
    },
    {
      id: 3,
      slug: "penyebab-gempa-bumi",
      title: "Penyebab Gempa Bumi: Tektonik hingga Vulkanik",
      category: "penyebab",
      level: "Dasar",
      duration: 10,
      icon: "mountain",
      featured: true,
      summary: "Sebagian besar gempa disebabkan pergerakan lempeng tektonik. Namun ada pula gempa vulkanik, runtuhan, tumbukan, dan aktivitas manusia.",
      content: `
        <p>Tidak semua gempa berasal dari sumber yang sama. Para ahli membedakan gempa berdasarkan proses fisik yang menyebabkannya. Memahami penyebab gempa membantu kita menilai karakter bahaya dan menyiapkan respons yang sesuai.</p>

        <h2 id="tektonik">1. Gempa tektonik</h2>
        <p>Gempa tektonik terjadi akibat pergerakan lempeng bumi. Sekitar 90% gempa besar di dunia termasuk kategori ini. Ada tiga jenis batas lempeng:</p>

        <figure class="materi-photo">
          <img src="https://thumb.wikimedia.org/wikipedia/commons/thumb/d/dc/Tectonic_plates.png/1280px-Tectonic_plates.png" alt="Peta lempeng tektonik dunia" loading="lazy" />
          <figcaption>Peta lempeng tektonik dunia — Indonesia berada di pertemuan lempeng Indo-Australia, Eurasia, dan Pasifik · Foto: Wikimedia Commons</figcaption>
        </figure>
        <ul>
          <li><strong>Divergen:</strong> lempeng saling menjauh, magma naik membentuk kerak baru (contoh: Mid-Atlantic Ridge).</li>
          <li><strong>Konvergen:</strong> satu lempeng menunjam ke bawah lempeng lain (subduksi), menghasilkan gempa megathrust dan tsunami.</li>
          <li><strong>Transform:</strong> lempeng bergeser horizontal, seperti Sesar San Andreas dan Sesar Palu-Koro.</li>
        </ul>

        <h2 id="vulkanik">2. Gempa vulkanik</h2>
        <p>Gempa vulkanik terjadi akibat pergerakan magma, gas, dan fluida di dalam gunung api. Magnitudonya umumnya lebih kecil, tetapi dapat menjadi tanda awal erupsi. Getarannya sering terasa lokal di sekitar gunung.</p>

        <h2 id="runtuhan">3. Gempa runtuhan</h2>
        <p>Runtuhnya atap gua, terowongan, atau lereng tambang dapat menghasilkan getaran lokal. Gempa jenis ini jarang besar, tetapi dapat menimbulkan kerusakan pada area terbatas.</p>

        <h2 id="tumbukan">4. Gempa tumbukan</h2>
        <p>Tumbukan meteorit atau benda langit besar dapat menghasilkan guncangan dan gelombang seismik. Peristiwanya sangat jarang, tetapi pernah tercatat dalam sejarah bumi.</p>

        <h2 id="buatan">5. Gempa buatan (induced seismicity)</h2>
        <p>Aktivitas manusia seperti pengeboran, penambangan, pengisian waduk, atau injeksi fluida dapat mengubah tekanan pada batuan dan memicu gempa kecil. Fenomena ini menjadi perhatian dalam studi risiko infrastruktur.</p>

        <h2 id="perbandingan">Ringkasan perbandingan</h2>
        <table>
          <thead><tr><th>Jenis</th><th>Sumber</th><th>Karakter</th></tr></thead>
          <tbody>
            <tr><td>Tektonik</td><td>Pergerakan lempeng/sesar</td><td>Skala besar, dapat memicu tsunami</td></tr>
            <tr><td>Vulkanik</td><td>Aktivitas magma</td><td>Lokal, berkaitan erupsi</td></tr>
            <tr><td>Runtuhan</td><td>Keruntuhan massa batuan</td><td>Lokal, skala kecil</td></tr>
            <tr><td>Tumbukan</td><td>Benda langit</td><td>Sangat langka</td></tr>
            <tr><td>Buatan</td><td>Aktivitas manusia</td><td>Umumnya kecil</td></tr>
          </tbody>
        </table>

        <div class="callout callout-warn">
          <div class="callout-icon">!</div>
          <div><strong>Catatan:</strong> gempa tidak dapat diprediksi secara tepat waktu. Yang dapat dilakukan adalah memperkirakan probabilitas, memantau aktivitas, dan meningkatkan kesiapsiagaan.</div>
        </div>

        <h2 id="poin">Poin kunci</h2>
        <ul>
          <li>Gempa tektonik mendominasi kejadian gempa besar di dunia.</li>
          <li>Batas lempeng divergen, konvergen, dan transform menghasilkan karakter gempa berbeda.</li>
          <li>Gempa vulkanik, runtuhan, tumbukan, dan buatan memiliki skala lebih lokal.</li>
          <li>Prediksi tepat waktu belum mungkin; fokus pada mitigasi dan peringatan dini.</li>
        </ul>
      `
    },
    {
      id: 4,
      slug: "seismograf-magnitudo-intensitas",
      title: "Seismograf, Magnitudo, dan Skala Intensitas",
      category: "alat_ukur",
      level: "Menengah",
      duration: 9,
      icon: "gauge",
      featured: false,
      summary: "Bagaimana ilmuwan mengukur gempa? Pelajari cara kerja seismograf serta perbedaan magnitudo Richter, momen, dan intensitas MMI.",
      content: `
        <p>Untuk memahami gempa, kita perlu data. Seismograf merekam getaran bumi, sedangkan skala magnitudo dan intensitas membantu kita menafsirkan kekuatan serta dampaknya.</p>

        <h2 id="seismograf">Cara kerja seismograf</h2>
        <p>Seismograf modern terdiri dari sensor gerak (seismometer), penguat sinyal, dan perekam digital. Ketika tanah bergetar, massa yang digantung dengan pegas cenderung diam karena inersia, sementara kerangka alat bergerak. Perbedaan gerak ini diubah menjadi sinyal listrik yang direkam sebagai <strong>seismogram</strong>.</p>
        <p>Dari seismogram, ahli dapat membaca waktu tiba gelombang P dan S, amplitudo, serta durasi guncangan. Data dari minimal tiga stasiun digunakan untuk menentukan lokasi episenter melalui <em>triangulasi</em>.</p>

        <figure class="materi-photo">
          <img src="https://commons.wikimedia.org/wiki/Special:FilePath/Kinemetrics%20seismograph.jpg?width=1200" alt="Alat seismograf modern dengan perekam" loading="lazy" />
          <figcaption>Seismograf modern di stasiun pengamatan · Foto: Wikimedia Commons</figcaption>
        </figure>

        <h2 id="magnitudo">Magnitudo: ukuran energi</h2>
        <p>Magnitudo adalah ukuran objektif energi yang dilepaskan di sumber gempa. Skala ini tidak bergantung pada lokasi pengamat.</p>
        <table>
          <thead><tr><th>Skala</th><th>Dasar pengukuran</th><th>Catatan</th></tr></thead>
          <tbody>
            <tr><td>Richter (M<sub>L</sub>)</td><td>Amplitudo maksimum pada seismograf Wood–Anderson</td><td>Cocok untuk gempa lokal kecil; kurang akurat untuk gempa besar</td></tr>
            <tr><td>Magnitudo momen (M<sub>w</sub>)</td><td>Momen seismik: luas bidang sesar × slip × kekakuan batuan</td><td>Standar modern untuk gempa besar</td></tr>
            <tr><td>Magnitudo body wave (m<sub>b</sub>) / surface wave (M<sub>s</sub>)</td><td>Amplitudo gelombang tubuh/permukaan</td><td>Digunakan untuk skala regional</td></tr>
          </tbody>
        </table>

        <div class="callout callout-info">
          <div class="callout-icon">M</div>
          <div><strong>M<sub>w</sub> = (2/3) log₁₀ M₀ − 6,07</strong><br>dengan <code>M₀ = μ · A · D</code> (momen seismik). Setiap kenaikan 1 magnitudo ≈ 31,6 kali energi.</div>
        </div>

        <figure class="materi-photo">
          <img src="https://commons.wikimedia.org/wiki/Special:FilePath/A%20seismogram%20of%202011%20T%C5%8Dhoku%20earthquake%20and%20tsunami.jpg?width=1200" alt="Rekaman seismogram gempa Tohoku 2011" loading="lazy" />
          <figcaption>Seismogram gempa Tōhoku 2011 — perhatikan tiba gelombang P lebih dulu, disusul S dengan amplitudo besar · Foto: Wikimedia Commons</figcaption>
        </figure>

        <div class="phet-embed">
          <p class="phet-title"><span class="phet-badge">PhET</span>Simulasi — Intro Gelombang (amplitudo &amp; frekuensi)</p>
          <div class="phet-frame">
            <iframe src="https://phet.colorado.edu/sims/html/waves-intro/latest/waves-intro_en.html" allowfullscreen title="Simulasi PhET Intro Gelombang"></iframe>
          </div>
          <p class="phet-note">Ubah amplitudo dan frekuensi lalu amati: amplitudo besar berarti energi besar — inilah dasar perbedaan magnitudo dan intensitas yang kita pelajari. Simulasi tidak tampil? <a href="https://phet.colorado.edu/sims/html/waves-intro/latest/waves-intro_en.html" target="_blank" rel="noopener">Buka di tab baru ↗</a></p>
        </div>

        <h2 id="intensitas">Intensitas: ukuran dampak</h2>
        <p>Intensitas menggambarkan seberapa kuat guncangan dirasakan dan dampaknya di suatu lokasi. Skala <strong>Modified Mercalli Intensity (MMI)</strong> terdiri dari I hingga XII.</p>
        <table>
          <thead><tr><th>MMI</th><th>Deskripsi singkat</th></tr></thead>
          <tbody>
            <tr><td>I–II</td><td>Tidak terasa atau hanya terasa oleh orang diam.</td></tr>
            <tr><td>III–IV</td><td>Terasa di dalam ruangan, benda ringan bergoyang.</td></tr>
            <tr><td>V–VI</td><td>Terasa oleh semua, perabot bergeser, retak ringan.</td></tr>
            <tr><td>VII–VIII</td><td>Kerusakan bangunan lemah, dinding retak.</td></tr>
            <tr><td>IX–X</td><td>Kerusakan berat, tanah retak, likuefaksi.</td></tr>
            <tr><td>XI–XII</td><td>Kerusakan hampir total, perubahan permukaan bumi.</td></tr>
          </tbody>
        </table>

        <h2 id="perbedaan">Magnitudo ≠ intensitas</h2>
        <p>Satu gempa memiliki satu magnitudo, tetapi intensitasnya berbeda-beda di setiap lokasi. Gempa M 6,0 di dekat permukiman bisa terasa MMI VIII, sementara di lokasi jauh hanya MMI III. Jarak, kedalaman, jenis batuan, dan kualitas bangunan memengaruhi intensitas.</p>

        <h2 id="poin">Poin kunci</h2>
        <ul>
          <li>Seismograf merekam getaran bumi menjadi seismogram.</li>
          <li>Magnitudo mengukur energi di sumber; intensitas mengukur dampak di lokasi.</li>
          <li>Magnitudo momen (M<sub>w</sub>) adalah standar modern untuk gempa besar.</li>
          <li>Skala MMI menggambarkan tingkat kerusakan dan pengalaman manusia.</li>
        </ul>
      `
    },
    {
      id: 5,
      slug: "mitigasi-pra-bencana",
      title: "Mitigasi Pra-Bencana: Siap Sebelum Guncangan",
      category: "mitigasi",
      level: "Dasar",
      duration: 11,
      icon: "backpack",
      featured: true,
      summary: "Kesiapsiagaan dibangun sebelum gempa terjadi: tas siaga 72 jam, denah evakuasi, penguatan struktur, dan simulasi rutin.",
      content: `
        <p>Mitigasi pra-bencana adalah investasi paling efektif. Ketika guncangan terjadi, waktu untuk berpikir sangat singkat—yang bekerja adalah kebiasaan dan persiapan.</p>

        <h2 id="tas-siaga">1. Tas siaga bencana 72 jam</h2>
        <p>Siapkan tas yang mudah dijangkau dan tahan air. Isinya cukup untuk bertahan minimal 72 jam:</p>
        <ul>
          <li>Air minum 2–3 liter per orang dan makanan siap saji bergizi.</li>
          <li>Obat-obatan pribadi, kotak P3K, masker, dan hand sanitizer.</li>
          <li>Senteri, baterai cadangan, power bank, peluit, dan radio portabel.</li>
          <li>Dokumen penting dalam plastik kedap air (fotokopi KTP, KK, polis).</li>
          <li>Uang tunai pecahan kecil, selimut foil, pakaian ganti, dan alas kaki tertutup.</li>
          <li>Salinan kontak darurat dan daftar titik kumpul keluarga.</li>
        </ul>

        <div class="callout callout-tip">
          <div class="callout-icon">✓</div>
          <div><strong>Tips:</strong> periksa isi tas setiap 6 bulan. Ganti air, makanan kedaluwarsa, dan baterai. Libatkan seluruh anggota keluarga agar semua tahu isi dan lokasinya.</div>
        </div>

        <h2 id="denah">2. Denah dan jalur evakuasi</h2>
        <p>Pelajari minimal dua jalur keluar dari setiap ruangan. Tentukan titik kumpul (<em>assembly point</em>) yang jauh dari bangunan tinggi, tiang listrik, dan jalur jatuhan kaca.</p>
        <ul>
          <li>Tempel denah evakuasi di tempat yang mudah terlihat.</li>
          <li>Pastikan jalur tidak terhalang lemari, sepeda, atau barang lain.</li>
          <li>Latih evakuasi dalam kondisi gelap dan saat ramai.</li>
        </ul>

        <h2 id="struktur">3. Penguatan struktur bangunan</h2>
        <p>Bangunan yang aman adalah pertahanan utama. Beberapa langkah yang dapat dilakukan:</p>

        <figure class="materi-photo">
          <img src="https://thumb.wikimedia.org/wikipedia/commons/thumb/b/b3/2009_earthquake_damage_in_Padang_%289%29.JPG/1280px-2009_earthquake_damage_in_Padang_%289%29.JPG" alt="Kerusakan bangunan akibat gempa Padang 2009" loading="lazy" />
          <figcaption>Kerusakan bangunan akibat gempa Padang 2009 — alasan mengapa standar &amp; retrofit penting · Foto: Wikimedia Commons (AusAID)</figcaption>
        </figure>
        <ul>
          <li>Gunakan material dan sambungan struktural sesuai standar bangunan tahan gempa.</li>
          <li>Lakukan <em>retrofit</em> pada bangunan lama: pengikat dinding, penguat kolom, dan bracing.</li>
          <li>Kunci lemari tinggi ke dinding dan tempatkan barang berat di rak bawah.</li>
          <li>Hindari menggantung benda berat di atas tempat tidur atau meja belajar.</li>
        </ul>

        <div class="phet-embed">
          <p class="phet-title"><span class="phet-badge">PhET</span>Simulasi — Hukum Hooke (kekakuan struktur)</p>
          <div class="phet-frame">
            <iframe src="https://phet.colorado.edu/sims/html/hookes-law/latest/hookes-law_en.html" allowfullscreen title="Simulasi PhET Hukum Hooke"></iframe>
          </div>
          <p class="phet-note">Bangunan tahan gempa bekerja seperti pegas: <strong>F = k·Δx</strong>. Semakin kaku struktur (nilai k besar), semakin kecil deformasinya saat gempa. Coba ubah konstanta pegas di simulasi. Simulasi tidak tampil? <a href="https://phet.colorado.edu/sims/html/hookes-law/latest/hookes-law_en.html" target="_blank" rel="noopener">Buka di tab baru ↗</a></p>
        </div>

        <h2 id="simulasi">4. Simulasi dan kesepakatan keluarga</h2>
        <p>Latihan rutin membuat respons menjadi otomatis. Sepakati:</p>
        <ul>
          <li>siapa mengambil tas siaga dan siapa membantu anggota rentan,</li>
          <li>titik kumpul utama dan alternatif,</li>
          <li>cara menghubungi keluarga jika jaringan terputus (misalnya pesan singkat ke satu kontak perantara).</li>
        </ul>

        <div class="callout callout-warn">
          <div class="callout-icon">!</div>
          <div><strong>Ingat:</strong> mitigasi bukan sekadar memiliki alat, tetapi mengetahui cara memakainya dan berlatih menggunakannya di bawah tekanan.</div>
        </div>

        <h2 id="poin">Poin kunci</h2>
        <ul>
          <li>Tas siaga 72 jam harus lengkap, mudah dijangkau, dan diperiksa berkala.</li>
          <li>Kenali dua jalur evakuasi dan titik kumpul yang aman.</li>
          <li>Penguatan struktur dan penataan perabot mengurangi risiko cedera.</li>
          <li>Simulasi rutin mengubah pengetahuan menjadi respons otomatis.</li>
        </ul>
      `
    },
    {
      id: 6,
      slug: "drop-cover-hold-on",
      title: "Saat Gempa: Drop, Cover, Hold On",
      category: "mitigasi",
      level: "Dasar",
      duration: 8,
      icon: "shield",
      featured: true,
      summary: "Tiga gerakan penyelamat nyawa: merunduk, berlindung, dan berpegangan. Pelajari juga tindakan di luar ruangan, kendaraan, dan lift.",
      content: `
        <p>Ketika guncangan terjadi, keputusan dalam beberapa detik sangat menentukan. Prinsip universal yang direkomendasikan adalah <strong>Drop, Cover, Hold On</strong>.</p>

        <h2 id="dch">Tiga langkah inti</h2>
        <ol>
          <li><strong>Drop</strong> — segera merunduk ke lantai sebelum guncangan menjatuhkan Anda.</li>
          <li><strong>Cover</strong> — berlindung di bawah meja kokoh, lindungi kepala dan leher dengan tangan.</li>
          <li><strong>Hold On</strong> — berpegangan pada kaki meja atau struktur kokoh sampai guncangan berhenti.</li>
        </ol>

        <figure class="materi-photo">
          <img src="https://thumb.wikimedia.org/wikipedia/commons/thumb/7/74/The_drill_begins_%2848914614438%29.jpg/1280px-The_drill_begins_%2848914614438%29.jpg" alt="Latihan evakuasi gempa (drill)" loading="lazy" />
          <figcaption>Latihan (drill) gempa — gerakan Drop, Cover, Hold On dilatih hingga menjadi refleks · Foto: Wikimedia Commons</figcaption>
        </figure>

        <div class="callout callout-danger">
          <div class="callout-icon">!</div>
          <div><strong>Jangan berlari keluar saat guncangan masih berlangsung.</strong> Jatuhan benda, kaca, dan puing lebih berbahaya daripada bertahan di tempat perlindungan yang tepat.</div>
        </div>

        <h2 id="dalam">Di dalam ruangan</h2>
        <ul>
          <li>Jauhi jendela, kaca, lemari tinggi, dan benda yang mudah jatuh.</li>
          <li>Jangan menggunakan lift. Jika sedang di lift, tekan semua tombol lantai dan keluar saat pintu terbuka.</li>
          <li>Jika tidak ada meja, merunduk di sudut dalam ruangan dengan tangan melindungi kepala.</li>
          <li>Matikan kompor atau sumber api bila memungkinkan tanpa membahayakan diri.</li>
        </ul>

        <h2 id="luar">Di luar ruangan</h2>
        <ul>
          <li>Menjauh dari bangunan, tiang listrik, pohon besar, dan papan reklame.</li>
          <li>Cari area terbuka, merunduk, dan lindungi kepala.</li>
          <li>Hindari tepi jurang, lereng, dan area yang berpotensi longsor.</li>
        </ul>

        <h2 id="kendaraan">Di dalam kendaraan</h2>
        <ul>
          <li>Berhenti di tempat aman, jauh dari jembatan, terowongan, dan kabel listrik.</li>
          <li>Tetap di dalam kendaraan dengan sabuk pengaman terpasang.</li>
          <li>Ikuti informasi resmi sebelum melanjutkan perjalanan.</li>
        </ul>

        <h2 id="setelah">Begitu guncangan berhenti</h2>
        <ul>
          <li>Periksa diri dan orang di sekitar untuk cedera.</li>
          <li>Waspadai gempa susulan; siap untuk Drop, Cover, Hold On kembali.</li>
          <li>Evakuasi dengan tenang melalui tangga darurat jika bangunan berpotensi tidak aman.</li>
          <li>Jangan menyalakan api atau merokok di area yang berpotensi kebocoran gas.</li>
        </ul>

        <h2 id="poin">Poin kunci</h2>
        <ul>
          <li>Drop, Cover, Hold On adalah respons standar saat guncangan.</li>
          <li>Jangan berlari keluar atau menggunakan lift saat gempa.</li>
          <li>Di luar ruangan: cari area terbuka dan lindungi kepala.</li>
          <li>Setelah guncangan: waspadai gempa susulan dan evakuasi dengan tenang.</li>
        </ul>
      `
    },
    {
      id: 7,
      slug: "mitigasi-pasca-bencana",
      title: "Mitigasi Pasca-Bencana: Evakuasi hingga Pemulihan",
      category: "mitigasi",
      level: "Menengah",
      duration: 9,
      icon: "heart-handshake",
      featured: false,
      summary: "Setelah guncangan mereda, risiko belum berakhir. Pelajari evakuasi, pemeriksaan utilitas, dukungan psikologis, dan cara menghindari hoaks.",
      content: `
        <p>Guncangan berhenti bukan berarti bahaya selesai. Gempa susulan, kebocoran gas, instalasi listrik rusak, dan bangunan tidak stabil masih mengancam. Fase pasca-bencana harus dijalankan dengan tenang dan terkoordinasi.</p>

        <figure class="materi-photo">
          <img src="https://thumb.wikimedia.org/wikipedia/commons/thumb/1/1b/Street_in_downtown_Banda_Aceh_after_2004_tsunami_DD-SD-06-07372.JPEG/1280px-Street_in_downtown_Banda_Aceh_after_2004_tsunami_DD-SD-06-07372.JPEG" alt="Kondisi kota Banda Aceh pasca tsunami 2004" loading="lazy" />
          <figcaption>Banda Aceh pasca gempa &amp; tsunami 2004 — pemulihan membutuhkan koordinasi panjang · Foto: Wikimedia Commons (US DoD)</figcaption>
        </figure>

        <h2 id="evakuasi">1. Evakuasi dan titik kumpul</h2>
        <ul>
          <li>Gunakan tangga darurat, bukan lift.</li>
          <li>Bawa tas siaga, dokumen penting, dan obat pribadi bila aman.</li>
          <li>Bantu anak-anak, lansia, ibu hamil, dan penyandang disabilitas.</li>
          <li>Menuju titik kumpul yang telah ditentukan, jauh dari bangunan dan tiang listrik.</li>
          <li>Lakukan absensi dan laporkan orang yang belum ditemukan kepada petugas.</li>
        </ul>

        <h2 id="utilitas">2. Periksa utilitas dan bangunan</h2>
        <div class="callout callout-warn">
          <div class="callout-icon">!</div>
          <div>Jika mencium bau gas, jangan menyalakan saklar, api, atau menggunakan telepon di dalam ruangan. Keluar, lalu hubungi petugas dari tempat aman.</div>
        </div>
        <ul>
          <li>Matikan aliran gas dan listrik utama hanya jika aman dilakukan.</li>
          <li>Jangan menghidupkan listrik sebelum diperiksa teknisi.</li>
          <li>Periksa retak besar, kemiringan, atau suara aneh pada struktur bangunan.</li>
          <li>Jangan masuk kembali ke bangunan yang ditandai tidak aman.</li>
        </ul>

        <h2 id="trauma">3. Dukungan psikologis</h2>
        <p>Reaksi seperti cemas, sulit tidur, atau mudah terkejut adalah respons normal setelah bencana. Beberapa langkah yang membantu:</p>
        <ul>
          <li>Dengarkan tanpa menghakimi dan hindari memaksa bercerita.</li>
          <li>Jaga rutinitas sederhana: makan, istirahat, dan informasi yang jelas.</li>
          <li>Batasi paparan berita berulang yang memperkuat rasa takut.</li>
          <li>Libatkan pendamping profesional bila gejala bertahan atau mengganggu fungsi sehari-hari.</li>
        </ul>

        <h2 id="informasi">4. Informasi dan hoaks</h2>
        <p>Setelah gempa, informasi yang keliru dapat memicu kepanikan dan menghambat bantuan.</p>
        <ul>
          <li>Gunakan sumber resmi seperti BMKG, BNPB, dan pemerintah daerah.</li>
          <li>Periksa tanggal, lokasi, dan sumber sebelum membagikan informasi.</li>
          <li>Jangan menyebarkan prediksi gempa yang tidak memiliki dasar ilmiah.</li>
          <li>Laporkan kerusakan melalui kanal resmi agar bantuan tepat sasaran.</li>
        </ul>

        <h2 id="poin">Poin kunci</h2>
        <ul>
          <li>Evakuasi melalui tangga darurat dan menuju titik kumpul yang aman.</li>
          <li>Periksa gas, listrik, dan struktur sebelum kembali ke bangunan.</li>
          <li>Dukungan psikologis adalah bagian penting dari pemulihan.</li>
          <li>Gunakan informasi resmi dan jangan sebarkan hoaks.</li>
        </ul>
      `
    },
    {
      id: 8,
      slug: "mitos-vs-fakta-gempa",
      title: "Mitos vs Fakta Seputar Gempa Bumi",
      category: "mitigasi",
      level: "Dasar",
      duration: 6,
      icon: "messages-square",
      featured: false,
      summary: "Dari 'gempa bisa diprediksi' hingga 'berdiri di pintu paling aman'—luruskan mitos yang beredar dengan penjelasan fisika.",
      content: `
        <p>Informasi keliru tentang gempa mudah menyebar, terutama setelah peristiwa besar. Berikut beberapa mitos umum dan penjelasan ilmiahnya.</p>

        <h2 id="mitos-1">Mitos 1: Gempa dapat diprediksi tanggalnya</h2>
        <p><strong>Fakta:</strong> hingga kini belum ada metode ilmiah yang mampu memprediksi waktu, lokasi, dan magnitudo gempa secara tepat. Yang dikembangkan adalah prakiraan probabilistik jangka panjang serta sistem peringatan dini yang mendeteksi gelombang setelah gempa dimulai.</p>

        <h2 id="mitos-2">Mitos 2: Berdiri di pintu adalah perlindungan terbaik</h2>
        <p><strong>Fakta:</strong> pada rumah modern, pintu tidak lebih kuat dari struktur lain. Berlindung di bawah meja kokoh dan melindungi kepala jauh lebih aman. Anjuran pintu berasal dari bangunan adobe kuno.</p>

        <h2 id="mitos-3">Mitos 3: Cuaca panas atau hewan gelisah selalu tanda gempa</h2>
        <p><strong>Fakta:</strong> belum ada bukti ilmiah yang konsisten bahwa cuaca atau perilaku hewan dapat digunakan sebagai prediktor gempa. Perubahan perilaku hewan dapat dipengaruhi banyak faktor.</p>

        <h2 id="mitos-4">Mitos 4: Gempa besar selalu disusul tsunami</h2>
        <p><strong>Fakta:</strong> tsunami terjadi bila gempa besar berpusat di bawah laut, dangkal, dan menyebabkan deformasi vertikal dasar laut. Tidak semua gempa laut menghasilkan tsunami.</p>

        <figure class="materi-photo">
          <img src="https://thumb.wikimedia.org/wikipedia/commons/thumb/2/2d/2004-tsunami.jpg/1280px-2004-tsunami.jpg" alt="Gelombang tsunami 2004 menghantam pesisir" loading="lazy" />
          <figcaption>Tsunami Samudra Hindia 2004 — hanya gempa laut dangkal dengan deformasi vertikal yang memicunya · Foto: Wikimedia Commons</figcaption>
        </figure>

        <h2 id="mitos-5">Mitos 5: Semakin besar magnitudo, semakin besar kerusakan di semua tempat</h2>
        <p><strong>Fakta:</strong> kerusakan bergantung pada kedalaman, jarak, kondisi tanah, amplifikasi, kualitas bangunan, dan durasi guncangan. Gempa dengan magnitudo lebih kecil tetapi sangat dangkal dapat lebih merusak secara lokal.</p>

        <h2 id="mitos-6">Mitos 6: Gempa bisa dihentikan atau dibelokkan</h2>
        <p><strong>Fakta:</strong> energi gempa sangat besar dan berasal dari proses tektonik berskala ratusan kilometer. Manusia tidak dapat menghentikannya; yang dapat dilakukan adalah mengurangi risiko melalui mitigasi.</p>

        <div class="callout callout-info">
          <div class="callout-icon">i</div>
          <div><strong>Ciri informasi tepercaya:</strong> mencantumkan sumber resmi, data terukur, dan tidak memakai kata-kata provokatif seperti "gempa dahsyat pasti terjadi besok".</div>
        </div>

        <h2 id="poin">Poin kunci</h2>
        <ul>
          <li>Prediksi gempa tepat waktu belum tersedia secara ilmiah.</li>
          <li>Drop, Cover, Hold On tetap menjadi respons paling aman.</li>
          <li>Dampak gempa bergantung pada banyak faktor, bukan magnitudo saja.</li>
          <li>Verifikasi informasi sebelum membagikannya.</li>
        </ul>
      `
    }
  ],

  characters: [
    { id: "guru", name: "Pak Ilham", role: "GURU", color: "#f59e0b", shirt: "#047857", skin: "#e6ab80", position: [-0.2, 0, -3.7], facing: 0 },
    { id: "budi", name: "Budi", role: "SISWA", color: "#2dd4bf", shirt: "#059669", skin: "#e8b58c", position: [-2.5, 0, 0.2], facing: 0 },
    { id: "siti", name: "Siti", role: "SISWA", color: "#f472b6", shirt: "#be185d", skin: "#f0c19c", position: [2.5, 0, 0.2], facing: 0 },
    { id: "rian", name: "Rian", role: "SISWA", color: "#34d399", shirt: "#047857", skin: "#d9a276", position: [-2.5, 0, 3.1], facing: 0 },
    { id: "maya", name: "Maya", role: "SISWA", color: "#a78bfa", shirt: "#6d28d9", skin: "#f3c9a8", position: [2.5, 0, 3.1], facing: 0 },
    { id: "doni", name: "Doni", role: "SISWA", color: "#fb923c", shirt: "#c2410c", skin: "#c88f63", position: [0, 0, 3.1], facing: 0 }
  ],

  dialogues: [
    { id: 1, characterId: "guru", action: "EXPLAIN", text: "Selamat pagi, anak-anak! Hari ini kita belajar fisika kebencanaan. Kita akan memahami mengapa bumi bisa berguncang dan apa yang harus kita lakukan." },
    { id: 2, characterId: "guru", action: "EXPLAIN", text: "Sebelum mulai, coba ingat kembali—pernahkah kalian merasakan lantai atau meja bergetar?" },
    { id: 3, characterId: "budi", action: "EXPLAIN", text: "Pernah, Pak! Waktu itu lampu di rumah saya ikut bergoyang. Saya sempat panik dan langsung lari ke luar." },
    { id: 4, characterId: "siti", action: "EXPLAIN", text: "Pak, sebenarnya kenapa gempa bumi bisa terjadi? Apakah karena bumi sedang 'bernapas'?" },
    { id: 5, characterId: "guru", action: "EXPLAIN", text: "Pertanyaan bagus, Siti! Bumi tidak bernapas, tetapi kerak bumi tersusun dari lempeng yang terus bergerak. Batuan menyimpan energi elastis, lalu melepaskannya saat patah. Itu yang kita sebut gempa tektonik." },
    { id: 6, characterId: "rian", action: "EXPLAIN", text: "Kalau gelombang P dan gelombang S itu apa, Pak? Saya sering dengar di berita." },
    { id: 7, characterId: "guru", action: "EXPLAIN", text: "Gelombang P itu longitudinal—paling cepat, seperti suara. Gelombang S transversal, lebih lambat, tetapi amplitudonya lebih besar. Setelah itu ada gelombang permukaan Love dan Rayleigh yang paling merusak." },
    { id: 8, characterId: "maya", action: "EXPLAIN", text: "Jadi gelombang S yang membuat bangunan roboh? Berarti yang kita rasakan pertama belum tentu yang paling kuat, ya?" },
    { id: 9, characterId: "guru", action: "EXPLAIN", text: "Tepat, Maya! Gelombang P datang lebih dulu sebagai peringatan awal. Gelombang S dan permukaan menyusul dengan goyangan lebih kuat. Karena itu, setiap detik setelah guncangan pertama sangat berharga." },
    { id: 10, characterId: "doni", action: "EXPLAIN", text: "Pak, kalau gempa datang tiba-tiba, apa yang harus kami lakukan? Saya takut salah langkah." },
    { id: 11, characterId: "guru", action: "EXPLAIN", text: "Ingat tiga kata: Drop, Cover, Hold On! Merunduk, berlindung di bawah meja kokoh, dan berpegangan sampai guncangan berhenti. Jangan berlari keluar saat masih berguncang." },
    { id: 12, characterId: "guru", action: "SHAKE", text: "Tunggu—kalian merasakan itu? Meja mulai bergetar! Ini simulasi gempa. Tetap tenang dan ikuti instruksi!" },
    { id: 13, characterId: "guru", action: "DROP_COVER", text: "DROP sekarang! Merunduk di bawah meja, lindungi kepala dan leher dengan tangan. Jangan menuju jendela!" },
    { id: 14, characterId: "budi", action: "DROP_COVER", text: "Saya sudah di bawah meja, Pak! Tangan saya melindungi kepala." },
    { id: 15, characterId: "siti", action: "DROP_COVER", text: "Saya juga, Pak! Jangan pakai lift, ya? Pintu kelas sudah tertutup." },
    { id: 16, characterId: "guru", action: "DROP_COVER", text: "Betul, Siti. Jauhi kaca, jendela, dan lemari tinggi. Berpegangan pada kaki meja dan tunggu sampai guncangan benar-benar berhenti." },
    { id: 17, characterId: "guru", action: "STOP_SHAKE", text: "Guncangan mulai mereda. Tetap waspada—gempa susulan bisa terjadi. Periksa diri kalian dan teman di sekitar." },
    { id: 18, characterId: "rian", action: "STOP_SHAKE", text: "Pak, lemari di belakang bergeser dan ada kaca retak. Apakah kita harus keluar sekarang?" },
    {
      id: 19,
      characterId: "guru",
      action: "CHOICE",
      text: "Situasi kelas cukup aman untuk evakuasi. Menurut kalian, jalur mana yang harus kita gunakan?",
      choices: [
        { text: "Turun lewat lift agar lebih cepat sampai", correct: false, feedback: "Belum tepat. Lift berbahaya saat gempa karena bisa mati listrik atau macet. Gunakan tangga darurat." },
        { text: "Lewat tangga darurat menuju titik kumpul", correct: true, feedback: "Tepat! Tangga darurat adalah jalur teraman. Bergerak tenang, jangan berlari, dan lindungi kepala." },
        { text: "Tetap di kelas sampai situasi benar-benar aman", correct: false, feedback: "Kurang tepat. Setelah guncangan mereda, evakuasi ke titik kumpul justru lebih aman, terutama jika ada kaca retak." }
      ]
    },
    { id: 20, characterId: "guru", action: "EVACUATE", text: "Bagus. Kita evakuasi lewat tangga darurat. Berbaris rapi, jangan berlari, dan tetap waspada terhadap gempa susulan." },
    { id: 21, characterId: "maya", action: "EVACUATE", text: "Saya bawa tas siaga dan memastikan Doni ikut di belakang saya. Ada air, senter, dan kotak P3K." },
    { id: 22, characterId: "doni", action: "EVACUATE", text: "Saya sudah di barisan paling belakang, Pak. Pintu kelas sudah kami tutup, tidak ada yang tertinggal." },
    { id: 23, characterId: "guru", action: "ASSEMBLY", text: "Kita sudah sampai di titik kumpul, jauh dari bangunan dan tiang listrik. Sekarang lakukan absensi satu per satu." },
    { id: 24, characterId: "budi", action: "ASSEMBLY", text: "Semua siswa kelas kita lengkap, Pak! Lima orang, termasuk saya, Siti, Rian, Maya, dan Doni." },
    { id: 25, characterId: "siti", action: "ASSEMBLY", text: "Pak, kalau gempa susulan datang saat kita di titik kumpul, apa yang harus dilakukan?" },
    { id: 26, characterId: "guru", action: "END", text: "Tetap di area terbuka, merunduk, dan lindungi kepala sampai guncangan berhenti. Jangan kembali ke dalam bangunan sebelum petugas menyatakan aman. Kalian sudah hebat hari ini!" }
  ],

  safetyTips: [
    { icon: "backpack", title: "Siapkan tas siaga", text: "Air, makanan, P3K, senter, dokumen, dan peluit—cukup untuk 72 jam." },
    { icon: "map", title: "Kenali jalur evakuasi", text: "Hafalkan dua jalur keluar dan titik kumpul terdekat dari rumah serta sekolah." },
    { icon: "shield", title: "Drop, Cover, Hold On", text: "Merunduk, berlindung di bawah meja kokoh, dan berpegangan sampai reda." },
    { icon: "radio", title: "Pantau sumber resmi", text: "Ikuti informasi BMKG dan BNPB, jangan sebarkan berita yang belum terverifikasi." }
  ]
};
