// Data untuk cerita kenangan
let memories = [
];

// Data ulang tahun keluarga
const birthdays = [
    { name: "Ibu", date: "03-17", nextOccurrence: null, daysLeft: null },
    { name: "Ayah", date: "08-12", nextOccurrence: null, daysLeft: null },
    { name: "Syafa", date: "12-31", nextOccurrence: null, daysLeft: null },
    { name: "Qahtan", date: "05-15", nextOccurrence: null, daysLeft: null },
    { name: "Zain", date: "09-22", nextOccurrence: null, daysLeft: null }
];

// Inisialisasi saat halaman dimuat
document.addEventListener('DOMContentLoaded', function() {
    // Cek halaman mana yang sedang aktif
    const currentPage = window.location.pathname.split('/').pop();
    
    if (currentPage === 'index.html' || currentPage === '' || currentPage === 'website-keluarga/') {
        initHomePage();
    } else if (currentPage === 'memories.html') {
        initMemoriesPage();
    } else if (currentPage === 'birthdays.html') {
        initBirthdaysPage();
    } else if (currentPage === 'gallery.html') {
        initGalleryPage();
    }
    
    // Inisialisasi komponen umum
    initCommonComponents();
});

// Fungsi untuk halaman home
function initHomePage() {
    loadRecentMemories();
    loadBirthdayPreview();
}

// Fungsi untuk halaman memories
function initMemoriesPage() {
    // Load memories dari localStorage jika ada
    const savedMemories = localStorage.getItem('familyMemories');
    if (savedMemories) {
        memories = JSON.parse(savedMemories);
    }
    
    displayMemories();
    
    // Setup form untuk menambah memory baru
    const memoryForm = document.getElementById('memoryForm');
    if (memoryForm) {
        memoryForm.addEventListener('submit', function(e) {
            e.preventDefault();
            addNewMemory();
        });
    }
}

// Fungsi untuk halaman birthdays
function initBirthdaysPage() {
    calculateBirthdays();
    displayCountdown();
}

// Fungsi untuk halaman gallery
function initGalleryPage() {
    initGalleryFilter();
}

// Fungsi umum untuk semua halaman
function initCommonComponents() {
    // Set tahun saat ini di footer
    const yearElement = document.querySelector('.footer-bottom p');
    if (yearElement) {
        const currentYear = new Date().getFullYear();
        yearElement.innerHTML = yearElement.innerHTML.replace('2024', currentYear);
    }

    // Inisialisasi hamburger menu
    initHamburgerMenu();
}

// Fungsi untuk hamburger menu
function initHamburgerMenu() {
    const hamburger = document.getElementById('hamburger');
    const navUl = document.querySelector('nav ul');

    if (hamburger && navUl) {
        hamburger.addEventListener('click', function() {
            navUl.classList.toggle('active');
        });

        // Tutup menu saat klik di luar
        document.addEventListener('click', function(event) {
            if (!hamburger.contains(event.target) && !navUl.contains(event.target)) {
                navUl.classList.remove('active');
            }
        });
    }
}

// Fungsi untuk menampilkan memory terbaru di home
function loadRecentMemories() {
    const recentMemoriesContainer = document.getElementById('recentMemories');
    if (!recentMemoriesContainer) return;
    
    // Ambil 2 memory terbaru
    const recentMemories = memories.slice(0, 2);
    
    if (recentMemories.length === 0) {
        recentMemoriesContainer.innerHTML = '<p class="no-data">Belum ada cerita kenangan. <a href="memories.html">Tambahkan cerita pertama!</a></p>';
        return;
    }
    
    let html = '';
    recentMemories.forEach(memory => {
        const formattedDate = formatDate(memory.date);
        html += `
            <div class="memory-card">
                <div class="memory-header">
                    <h3>${memory.title}</h3>
                    <span class="memory-date">${formattedDate}</span>
                </div>
                <div class="memory-author">
                    <i class="fas fa-user"></i> Ditulis oleh: ${memory.author}
                </div>
                <div class="memory-content">
                    <p>${memory.content.substring(0, 150)}...</p>
                </div>
                <div class="memory-actions">
                    <button class="btn-like"><i class="far fa-heart"></i> Suka (${memory.likes})</button>
                    <a href="memories.html" class="btn">Baca Selengkapnya</a>
                </div>
            </div>
        `;
    });
    
    recentMemoriesContainer.innerHTML = html;
}

// Fungsi untuk menampilkan preview ulang tahun di home
function loadBirthdayPreview() {
    const birthdayPreviewContainer = document.getElementById('birthdayPreview');
    if (!birthdayPreviewContainer) return;
    
    calculateBirthdays();
    
    // Urutkan berdasarkan hari tersisa (yang paling dekat dulu)
    birthdays.sort((a, b) => a.daysLeft - b.daysLeft);
    
    // Ambil ulang tahun berikutnya
    const nextBirthday = birthdays[0];
    
    if (!nextBirthday || nextBirthday.daysLeft === null) {
        birthdayPreviewContainer.innerHTML = '<p class="no-data">Tidak ada data ulang tahun.</p>';
        return;
    }
    
    let html = `
        <div class="countdown-card next">
            <div class="countdown-header">
                <h3>${nextBirthday.name}</h3>
                <p>Ulang Tahun Berikutnya</p>
            </div>
            <div class="countdown-timer">
                <div class="countdown-unit">
                    <span class="countdown-value">${nextBirthday.daysLeft}</span>
                    <span class="countdown-label">Hari</span>
                </div>
            </div>
            <p>${formatDate(nextBirthday.nextOccurrence.toISOString().split('T')[0])}</p>
            <div class="countdown-actions">
                <a href="birthdays.html" class="btn">Lihat Semua</a>
            </div>
        </div>
    `;
    
    birthdayPreviewContainer.innerHTML = html;
}

// Fungsi untuk menghitung ulang tahun
function calculateBirthdays() {
    const today = new Date();
    const currentYear = today.getFullYear();
    
    birthdays.forEach(birthday => {
        const [month, day] = birthday.date.split('-');
        const birthDateThisYear = new Date(currentYear, parseInt(month) - 1, parseInt(day));
        
        // Jika ulang tahun tahun ini sudah lewat, gunakan tahun depan
        if (birthDateThisYear < today) {
            birthday.nextOccurrence = new Date(currentYear + 1, parseInt(month) - 1, parseInt(day));
        } else {
            birthday.nextOccurrence = birthDateThisYear;
        }
        
        // Hitung selisih hari
        const diffTime = birthday.nextOccurrence - today;
        birthday.daysLeft = Math.ceil(diffTime / (1000 * 60 * 60 * 24));
    });
}

// Fungsi untuk menampilkan countdown di halaman birthdays
function displayCountdown() {
    const countdownGrid = document.getElementById('countdownGrid');
    if (!countdownGrid) return;
    
    // Urutkan berdasarkan hari tersisa
    birthdays.sort((a, b) => a.daysLeft - b.daysLeft);
    
    let html = '';
    birthdays.forEach(birthday => {
        const isNext = birthday.daysLeft === birthdays[0].daysLeft;
        
        html += `
            <div class="countdown-card ${isNext ? 'next' : ''}">
                <div class="countdown-header">
                    <h3>${birthday.name}</h3>
                    <p>${formatDate(birthday.nextOccurrence.toISOString().split('T')[0])}</p>
                </div>
                <div class="countdown-timer">
                    <div class="countdown-unit">
                        <span class="countdown-value">${birthday.daysLeft}</span>
                        <span class="countdown-label">Hari</span>
                    </div>
                </div>
                <div class="countdown-actions">
                    <button class="btn btn-primary" onclick="planGift('${birthday.name}')">
                        <i class="fas fa-gift"></i> Rencanakan Hadiah
                    </button>
                </div>
            </div>
        `;
    });
    
    countdownGrid.innerHTML = html;
}

// Fungsi untuk merencanakan hadiah
function planGift(memberName) {
    const giftIdeas = {
        "Ibu": ["Bunga segar", "Perhiasan", "Spa day", "Masakan spesial", "Album foto keluarga"],
        "Ayah": ["Alat pancing", "Buku", "Perkakas", "Makan di restoran favorit", "Peralatan olahraga"],
        "Syafa": ["Buku novel", "Perangkat makeup", "Pakaian", "Aksesori", "Pengalaman liburan"],
        "Qahtan": ["Mainan edukasi", "Buku cerita", "Sepeda", "Alat musik", "Kursus hobby"],
        "Zain": ["Alat melukis", "Buku seni", "Peralatan menggambar", "Kursus seni", "Studio portable"]
    };
    
    const ideas = giftIdeas[memberName] || ["Hadiah personalized", "Pengalaman bersama", "Makan spesial", "Hadiah handmade"];
    
    let ideasHTML = ideas.map(idea => `<li>${idea}</li>`).join('');
    
    const modalHTML = `
        <div class="gift-modal" id="giftModal">
            <div class="modal-content">
                <span class="close-modal">&times;</span>
                <h2>Rencana Hadiah untuk ${memberName}</h2>
                <div class="gift-suggestions">
                    <h3>Ide Hadiah:</h3>
                    <ul>${ideasHTML}</ul>
                </div>
                <div class="gift-form">
                    <h3>Catat Rencana Hadiahmu</h3>
                    <textarea id="giftNotes" placeholder="Tulis rencana hadiah untuk ${memberName} di sini..." rows="4"></textarea>
                    <button class="btn btn-primary" onclick="saveGiftPlan('${memberName}')">
                        <i class="fas fa-save"></i> Simpan Rencana
                    </button>
                </div>
            </div>
        </div>
    `;
    
    // Hapus modal sebelumnya jika ada
    const existingModal = document.getElementById('giftModal');
    if (existingModal) {
        existingModal.remove();
    }
    
    // Tambahkan modal baru
    document.body.insertAdjacentHTML('beforeend', modalHTML);
    
    // Setup event listener untuk close modal
    const modal = document.getElementById('giftModal');
    const closeBtn = document.querySelector('.close-modal');
    
    closeBtn.onclick = function() {
        modal.remove();
    }
    
    window.onclick = function(event) {
        if (event.target === modal) {
            modal.remove();
        }
    }
    
    // Load saved gift plan jika ada
    loadSavedGiftPlan(memberName);
}

// Fungsi untuk menyimpan rencana hadiah
function saveGiftPlan(memberName) {
    const giftNotes = document.getElementById('giftNotes').value;
    if (giftNotes.trim()) {
        localStorage.setItem(`giftPlan_${memberName}`, giftNotes);
        alert('Rencana hadiah berhasil disimpan!');
        
        // Tutup modal setelah menyimpan
        const modal = document.getElementById('giftModal');
        if (modal) {
            modal.remove();
        }
    } else {
        alert('Silakan tulis rencana hadiah terlebih dahulu.');
    }
}

// Fungsi untuk memuat rencana hadiah yang tersimpan
function loadSavedGiftPlan(memberName) {
    const savedPlan = localStorage.getItem(`giftPlan_${memberName}`);
    if (savedPlan && document.getElementById('giftNotes')) {
        document.getElementById('giftNotes').value = savedPlan;
    }
}

// Fungsi untuk menampilkan semua memories
function displayMemories() {
    const memoriesList = document.getElementById('memoriesList');
    if (!memoriesList) return;
    
    if (memories.length === 0) {
        memoriesList.innerHTML = '<p class="no-data">Belum ada cerita kenangan. Jadilah yang pertama membagikan cerita!</p>';
        return;
    }
    
    // Urutkan memories berdasarkan tanggal (terbaru dulu)
    memories.sort((a, b) => new Date(b.date) - new Date(a.date));
    
    let html = '';
    memories.forEach(memory => {
        const formattedDate = formatDate(memory.date);
        html += `
            <div class="memory-card" data-id="${memory.id}">
                <div class="memory-header">
                    <h3>${memory.title}</h3>
                    <span class="memory-date">${formattedDate}</span>
                </div>
                <div class="memory-author">
                    <i class="fas fa-user"></i> Ditulis oleh: ${memory.author}
                </div>
                <div class="memory-content">
                    <p>${memory.content}</p>
                </div>
                <div class="memory-actions">
                    <button class="btn-like" onclick="likeMemory(${memory.id})">
                        <i class="far fa-heart"></i> Suka (${memory.likes})
                    </button>
                    <button class="btn-comment" onclick="showComments(${memory.id})">
                        <i class="far fa-comment"></i> Komentar (${memory.comments.length})
                    </button>
                </div>
            </div>
        `;
    });
    
    memoriesList.innerHTML = html;
}

// Fungsi untuk menambah memory baru
function addNewMemory() {
    const title = document.getElementById('memoryTitle').value;
    const author = document.getElementById('memoryAuthor').value;
    const date = document.getElementById('memoryDate').value;
    const content = document.getElementById('memoryContent').value;
    
    if (!title || !author || !date || !content) {
        alert('Harap isi semua field yang wajib diisi!');
        return;
    }
    
    const newMemory = {
        id: memories.length > 0 ? Math.max(...memories.map(m => m.id)) + 1 : 1,
        title,
        author,
        date,
        content,
        likes: 0,
        comments: []
    };
    
    memories.unshift(newMemory); // Tambahkan di awal array
    saveMemoriesToLocalStorage();
    displayMemories();
    
    // Reset form
    document.getElementById('memoryForm').reset();
    
    // Tampilkan pesan sukses
    alert('Cerita kenangan berhasil ditambahkan!');
}

// Fungsi untuk like memory
function likeMemory(memoryId) {
    const memory = memories.find(m => m.id === memoryId);
    if (memory) {
        memory.likes++;
        saveMemoriesToLocalStorage();
        displayMemories();
    }
}

// Fungsi untuk menyimpan memories ke localStorage
function saveMemoriesToLocalStorage() {
    localStorage.setItem('familyMemories', JSON.stringify(memories));
}

// Fungsi untuk format tanggal
function formatDate(dateString) {
    const options = { year: 'numeric', month: 'long', day: 'numeric' };
    return new Date(dateString).toLocaleDateString('id-ID', options);
}

// Fungsi untuk filter gallery
function initGalleryFilter() {
    const filterButtons = document.querySelectorAll('.filter-btn');
    const galleryItems = document.querySelectorAll('.gallery-item');
    
    filterButtons.forEach(button => {
        button.addEventListener('click', function() {
            // Hapus class active dari semua button
            filterButtons.forEach(btn => btn.classList.remove('active'));
            // Tambah class active ke button yang diklik
            this.classList.add('active');
            
            const filterValue = this.getAttribute('data-filter');
            
            galleryItems.forEach(item => {
                if (filterValue === 'all' || item.getAttribute('data-category') === filterValue) {
                    item.style.display = 'block';
                } else {
                    item.style.display = 'none';
                }
            });
        });
    });
}

// Fungsi untuk menampilkan komentar (placeholder)
function showComments(memoryId) {
    alert('Fitur komentar akan segera hadir!');
}