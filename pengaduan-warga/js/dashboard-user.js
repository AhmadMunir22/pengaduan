/**
 * Dashboard User JavaScript - FULL FUNCTIONALITY
 * File: js/dashboard-user.js
 */

let userData = null;
let kategoris = [];

document.addEventListener('DOMContentLoaded', function() {
    // Check login
    const storedUserData = localStorage.getItem('userData');
    if (!storedUserData) {
        window.location.href = 'index.html';
        return;
    }
    
    userData = JSON.parse(storedUserData);
    
    // Set user name
    document.getElementById('userName').textContent = userData.nama_lengkap;
    
    // Load data
    loadKategori();
    loadMyComplaints();
    
    // Event listeners
    document.getElementById('logoutBtn').addEventListener('click', logout);
    document.getElementById('btnBuatPengaduan').addEventListener('click', openModal);
    document.getElementById('btnCloseModal').addEventListener('click', closeModal);
    document.getElementById('btnRefresh').addEventListener('click', loadMyComplaints);
    document.getElementById('formPengaduan').addEventListener('submit', submitPengaduan);
});

// Load Kategori
async function loadKategori() {
    try {
        const response = await fetch('php/controllers/PengaduanController.php?action=getKategori');
        const data = await response.json();
        
        if (data.success) {
            kategoris = data.kategoris;
            
            const select = document.getElementById('kategori_id');
            select.innerHTML = '<option value="">Pilih Kategori</option>';
            
            kategoris.forEach(kat => {
                select.innerHTML += `<option value="${kat.id_kategori}">${kat.nama_kategori}</option>`;
            });
        }
    } catch (error) {
        console.error('Error loading kategori:', error);
    }
}

// Load My Complaints
async function loadMyComplaints() {
    try {
        const response = await fetch(`php/controllers/PengaduanController.php?action=getMyComplaints&user_id=${userData.id_user}`);
        const data = await response.json();
        
        if (data.success) {
            displayComplaints(data.complaints);
            updateStats(data.complaints);
        }
    } catch (error) {
        console.error('Error loading complaints:', error);
        document.getElementById('complaintsList').innerHTML = '<p class="text-center text-red-500">Gagal memuat data</p>';
    }
}

// Display Complaints
function displayComplaints(complaints) {
    const container = document.getElementById('complaintsList');
    
    if (complaints.length === 0) {
        container.innerHTML = `
            <div class="text-center py-12 text-gray-500">
                <svg class="w-16 h-16 mx-auto mb-4 text-gray-300" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z"></path>
                </svg>
                <p class="text-xl font-semibold">Belum ada pengaduan</p>
                <p class="text-gray-400">Klik tombol "Buat Pengaduan Baru" untuk memulai</p>
            </div>
        `;
        return;
    }
    
    container.innerHTML = complaints.map(complaint => {
        const statusColors = {
            pending: 'bg-yellow-100 text-yellow-800 border-yellow-300',
            proses: 'bg-blue-100 text-blue-800 border-blue-300',
            selesai: 'bg-green-100 text-green-800 border-green-300',
            ditolak: 'bg-red-100 text-red-800 border-red-300'
        };
        
        const statusText = {
            pending: 'Menunggu',
            proses: 'Diproses',
            selesai: 'Selesai',
            ditolak: 'Ditolak'
        };
        
        return `
            <div class="border border-gray-200 rounded-xl p-6 hover:shadow-md transition">
                <div class="flex justify-between items-start mb-4">
                    <div class="flex-1">
                        <div class="flex items-center gap-2 mb-2">
                            <span class="px-3 py-1 text-xs font-semibold rounded-full ${statusColors[complaint.status]} border">
                                ${statusText[complaint.status]}
                            </span>
                            <span class="px-3 py-1 text-xs font-semibold bg-gray-100 text-gray-700 rounded-full">
                                ${complaint.nama_kategori}
                            </span>
                        </div>
                        <h3 class="text-xl font-bold text-gray-800 mb-1">${complaint.judul}</h3>
                        <p class="text-sm text-gray-500">
                            <svg class="w-4 h-4 inline" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M8 7V3m8 4V3m-9 8h10M5 21h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v12a2 2 0 002 2z"></path>
                            </svg>
                            ${formatDate(complaint.tgl_pengaduan)}
                        </p>
                    </div>
                    ${complaint.foto ? `<img src="uploads/${complaint.foto}" alt="Foto" class="w-20 h-20 object-cover rounded-lg ml-4">` : ''}
                </div>
                
                <p class="text-gray-700 mb-3">${complaint.isi_laporan.substring(0, 150)}${complaint.isi_laporan.length > 150 ? '...' : ''}</p>
                
                ${complaint.lokasi ? `
                    <p class="text-sm text-gray-600 mb-3">
                        <svg class="w-4 h-4 inline text-red-500" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                            <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M17.657 16.657L13.414 20.9a1.998 1.998 0 01-2.827 0l-4.244-4.243a8 8 0 1111.314 0z"></path>
                            <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M15 11a3 3 0 11-6 0 3 3 0 016 0z"></path>
                        </svg>
                        ${complaint.lokasi}
                    </p>
                ` : ''}
                
                ${complaint.tanggapan ? `
                    <div class="mt-4 p-4 bg-blue-50 border-l-4 border-blue-500 rounded">
                        <p class="font-semibold text-blue-800 mb-1">Tanggapan Admin:</p>
                        <p class="text-gray-700">${complaint.tanggapan}</p>
                        <p class="text-xs text-gray-500 mt-2">${formatDate(complaint.tgl_tanggapan)}</p>
                    </div>
                ` : ''}
            </div>
        `;
    }).join('');
}

// Update Stats
function updateStats(complaints) {
    const stats = {
        pending: 0,
        proses: 0,
        selesai: 0,
        ditolak: 0
    };
    
    complaints.forEach(c => {
        stats[c.status]++;
    });
    
    document.getElementById('statPending').textContent = stats.pending;
    document.getElementById('statProses').textContent = stats.proses;
    document.getElementById('statSelesai').textContent = stats.selesai;
    document.getElementById('statDitolak').textContent = stats.ditolak;
}

// Open Modal
function openModal() {
    document.getElementById('modalForm').classList.remove('hidden');
    document.getElementById('formPengaduan').reset();
}

// Close Modal
function closeModal() {
    document.getElementById('modalForm').classList.add('hidden');
}

// Submit Pengaduan
async function submitPengaduan(e) {
    e.preventDefault();
    
    const formData = new FormData();
    formData.append('action', 'create');
    formData.append('user_id', userData.id_user);
    formData.append('kategori_id', document.getElementById('kategori_id').value);
    formData.append('judul', document.getElementById('judul').value);
    formData.append('lokasi', document.getElementById('lokasi').value);
    formData.append('isi_laporan', document.getElementById('isi_laporan').value);
    
    const fotoFile = document.getElementById('foto').files[0];
    if (fotoFile) {
        formData.append('foto', fotoFile);
    }
    
    try {
        const response = await fetch('php/controllers/PengaduanController.php', {
            method: 'POST',
            body: formData
        });
        
        const data = await response.json();
        
        if (data.success) {
            showAlert('Pengaduan berhasil dibuat!', 'success');
            closeModal();
            loadMyComplaints();
        } else {
            showAlert(data.message, 'error');
        }
    } catch (error) {
        console.error('Error:', error);
        showAlert('Terjadi kesalahan!', 'error');
    }
}

// Format Date
function formatDate(dateString) {
    const date = new Date(dateString);
    const options = { year: 'numeric', month: 'long', day: 'numeric', hour: '2-digit', minute: '2-digit' };
    return date.toLocaleDateString('id-ID', options);
}

// Logout
function logout() {
    if (confirm('Yakin ingin logout?')) {
        localStorage.removeItem('userData');
        window.location.href = 'index.html';
    }
}

// Show Alert
function showAlert(message, type) {
    const alertBox = document.getElementById('alertBox');
    
    const colors = {
        success: 'border-green-500 bg-green-50',
        error: 'border-red-500 bg-red-50'
    };
    
    const icons = {
        success: '<svg class="w-6 h-6 text-green-500" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M5 13l4 4L19 7"></path></svg>',
        error: '<svg class="w-6 h-6 text-red-500" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M6 18L18 6M6 6l12 12"></path></svg>'
    };
    
    alertBox.className = `fixed top-4 right-4 max-w-sm ${colors[type]} border-l-4 shadow-lg rounded-lg p-4 z-50 flex items-start space-x-3`;
    alertBox.innerHTML = `
        <div class="flex-shrink-0">${icons[type]}</div>
        <div class="flex-1"><p class="font-semibold text-gray-800">${message}</p></div>
    `;
    alertBox.classList.remove('hidden');
    
    setTimeout(() => alertBox.classList.add('hidden'), 5000);
}
