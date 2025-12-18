/**
 * Dashboard Admin JavaScript - FULL FUNCTIONALITY
 * File: js/dashboard-admin.js
 */

let adminData = null;
let allComplaints = [];
let currentComplaint = null;

document.addEventListener('DOMContentLoaded', function() {
    // Check admin login
    const storedAdminData = localStorage.getItem('adminData');
    if (!storedAdminData) {
        window.location.href = 'admin-login.html';
        return;
    }
    
    adminData = JSON.parse(storedAdminData);
    
    // Set admin name
    document.getElementById('adminName').textContent = adminData.nama_lengkap;
    
    // Load data
    loadAllComplaints();
    loadStats();
    
    // Event listeners
    document.getElementById('logoutBtn').addEventListener('click', logout);
    document.getElementById('btnRefresh').addEventListener('click', () => {
        loadAllComplaints();
        loadStats();
    });
    document.getElementById('filterStatus').addEventListener('change', filterComplaints);
});

// Load All Complaints
async function loadAllComplaints() {
    try {
        const response = await fetch('php/controllers/PengaduanController.php?action=getAllComplaints');
        const data = await response.json();
        
        if (data.success) {
            allComplaints = data.complaints;
            displayComplaints(allComplaints);
        }
    } catch (error) {
        console.error('Error loading complaints:', error);
        showTableError();
    }
}

// Load Stats
async function loadStats() {
    try {
        const response = await fetch('php/controllers/PengaduanController.php?action=getStats');
        const data = await response.json();
        
        if (data.success) {
            const stats = data.stats;
            document.getElementById('statTotal').textContent = stats.total || 0;
            document.getElementById('statPending').textContent = stats.pending || 0;
            document.getElementById('statProses').textContent = stats.proses || 0;
            document.getElementById('statSelesai').textContent = stats.selesai || 0;
            document.getElementById('statDitolak').textContent = stats.ditolak || 0;
        }
    } catch (error) {
        console.error('Error loading stats:', error);
    }
}

// Display Complaints in Table
function displayComplaints(complaints) {
    const tbody = document.getElementById('complaintsTableBody');
    
    if (complaints.length === 0) {
        tbody.innerHTML = `
            <tr>
                <td colspan="7" class="px-6 py-12 text-center text-gray-500">
                    <svg class="w-16 h-16 mx-auto mb-4 text-gray-300" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M20 13V6a2 2 0 00-2-2H6a2 2 0 00-2 2v7m16 0v5a2 2 0 01-2 2H6a2 2 0 01-2-2v-5m16 0h-2.586a1 1 0 00-.707.293l-2.414 2.414a1 1 0 01-.707.293h-3.172a1 1 0 01-.707-.293l-2.414-2.414A1 1 0 006.586 13H4"></path>
                    </svg>
                    <p class="text-lg font-semibold">Tidak ada pengaduan</p>
                </td>
            </tr>
        `;
        return;
    }
    
    tbody.innerHTML = complaints.map(complaint => {
        const statusColors = {
            pending: 'bg-yellow-100 text-yellow-800',
            proses: 'bg-blue-100 text-blue-800',
            selesai: 'bg-green-100 text-green-800',
            ditolak: 'bg-red-100 text-red-800'
        };
        
        const statusText = {
            pending: 'Pending',
            proses: 'Diproses',
            selesai: 'Selesai',
            ditolak: 'Ditolak'
        };
        
        return `
            <tr class="hover:bg-gray-50">
                <td class="px-6 py-4 text-sm font-semibold text-gray-900">#${complaint.id_pengaduan}</td>
                <td class="px-6 py-4 text-sm text-gray-600">${formatDate(complaint.tgl_pengaduan)}</td>
                <td class="px-6 py-4">
                    <span class="px-2 py-1 text-xs font-semibold bg-purple-100 text-purple-800 rounded">
                        ${complaint.nama_kategori}
                    </span>
                </td>
                <td class="px-6 py-4 text-sm font-medium text-gray-900 max-w-xs truncate">
                    ${complaint.judul}
                </td>
                <td class="px-6 py-4 text-sm text-gray-600">
                    <div class="font-semibold">${complaint.nama_lengkap}</div>
                    <div class="text-xs text-gray-500">${complaint.email}</div>
                </td>
                <td class="px-6 py-4">
                    <span class="px-3 py-1 text-xs font-semibold rounded-full ${statusColors[complaint.status]}">
                        ${statusText[complaint.status]}
                    </span>
                </td>
                <td class="px-6 py-4">
                    <div class="flex gap-2">
                        <button onclick="viewComplaint(${complaint.id_pengaduan})" 
                                class="bg-blue-500 hover:bg-blue-600 text-white px-3 py-1 rounded text-xs font-semibold transition">
                            Detail
                        </button>
                        ${complaint.status !== 'selesai' && complaint.status !== 'ditolak' ? `
                            <button onclick="respondComplaint(${complaint.id_pengaduan})" 
                                    class="bg-green-500 hover:bg-green-600 text-white px-3 py-1 rounded text-xs font-semibold transition">
                                Tanggapi
                            </button>
                        ` : ''}
                        <button onclick="deleteComplaint(${complaint.id_pengaduan})" 
                                class="bg-red-500 hover:bg-red-600 text-white px-3 py-1 rounded text-xs font-semibold transition">
                            Hapus
                        </button>
                    </div>
                </td>
            </tr>
        `;
    }).join('');
}

// Filter Complaints
function filterComplaints() {
    const filterValue = document.getElementById('filterStatus').value;
    
    if (filterValue === '') {
        displayComplaints(allComplaints);
    } else {
        const filtered = allComplaints.filter(c => c.status === filterValue);
        displayComplaints(filtered);
    }
}

// View Complaint Detail
async function viewComplaint(id) {
    try {
        const response = await fetch(`php/controllers/PengaduanController.php?action=getComplaintById&id=${id}`);
        const data = await response.json();
        
        if (data.success) {
            currentComplaint = data.complaint;
            showDetailModal(currentComplaint);
        }
    } catch (error) {
        console.error('Error:', error);
        showAlert('Gagal memuat detail pengaduan', 'error');
    }
}

// Show Detail Modal
function showDetailModal(complaint) {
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
    
    const modalContent = document.getElementById('modalContent');
    modalContent.innerHTML = `
        <div class="space-y-6">
            <!-- Status Badge -->
            <div class="flex items-center justify-between">
                <span class="px-4 py-2 text-sm font-bold rounded-full border ${statusColors[complaint.status]}">
                    ${statusText[complaint.status]}
                </span>
                <span class="text-sm text-gray-500">ID: #${complaint.id_pengaduan}</span>
            </div>
            
            <!-- Complaint Info -->
            <div class="border-b pb-4">
                <h4 class="text-2xl font-bold text-gray-800 mb-2">${complaint.judul}</h4>
                <div class="grid md:grid-cols-2 gap-4 text-sm">
                    <div>
                        <span class="text-gray-600">Kategori:</span>
                        <span class="font-semibold ml-2">${complaint.nama_kategori}</span>
                    </div>
                    <div>
                        <span class="text-gray-600">Tanggal:</span>
                        <span class="font-semibold ml-2">${formatDate(complaint.tgl_pengaduan)}</span>
                    </div>
                </div>
            </div>
            
            <!-- Pelapor Info -->
            <div class="bg-gray-50 p-4 rounded-lg">
                <h5 class="font-bold text-gray-800 mb-2">Informasi Pelapor</h5>
                <div class="grid md:grid-cols-2 gap-3 text-sm">
                    <div>
                        <span class="text-gray-600">Nama:</span>
                        <span class="font-semibold ml-2">${complaint.nama_lengkap}</span>
                    </div>
                    <div>
                        <span class="text-gray-600">NIK:</span>
                        <span class="font-semibold ml-2">${complaint.nik}</span>
                    </div>
                    <div>
                        <span class="text-gray-600">Email:</span>
                        <span class="font-semibold ml-2">${complaint.email}</span>
                    </div>
                    <div>
                        <span class="text-gray-600">Telepon:</span>
                        <span class="font-semibold ml-2">${complaint.telepon || '-'}</span>
                    </div>
                </div>
            </div>
            
            <!-- Lokasi -->
            ${complaint.lokasi ? `
                <div>
                    <h5 class="font-bold text-gray-800 mb-2">Lokasi Kejadian</h5>
                    <p class="text-gray-700 bg-blue-50 p-3 rounded-lg">
                        <svg class="w-4 h-4 inline text-red-500" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                            <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M17.657 16.657L13.414 20.9a1.998 1.998 0 01-2.827 0l-4.244-4.243a8 8 0 1111.314 0z"></path>
                            <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M15 11a3 3 0 11-6 0 3 3 0 016 0z"></path>
                        </svg>
                        ${complaint.lokasi}
                    </p>
                </div>
            ` : ''}
            
            <!-- Isi Laporan -->
            <div>
                <h5 class="font-bold text-gray-800 mb-2">Isi Laporan</h5>
                <div class="bg-gray-50 p-4 rounded-lg text-gray-700 leading-relaxed">
                    ${complaint.isi_laporan}
                </div>
            </div>
            
            <!-- Foto -->
            ${complaint.foto ? `
                <div>
                    <h5 class="font-bold text-gray-800 mb-2">Foto Bukti</h5>
                    <img src="uploads/${complaint.foto}" alt="Foto Bukti" class="w-full max-w-md rounded-lg shadow-md">
                </div>
            ` : ''}
            
            <!-- Tanggapan -->
            ${complaint.tanggapan ? `
                <div class="bg-green-50 border-l-4 border-green-500 p-4 rounded">
                    <h5 class="font-bold text-green-800 mb-2">Tanggapan Admin</h5>
                    <p class="text-gray-700 mb-2">${complaint.tanggapan}</p>
                    <p class="text-xs text-gray-500">Ditanggapi: ${formatDate(complaint.tgl_tanggapan)}</p>
                </div>
            ` : `
                <div class="bg-yellow-50 border-l-4 border-yellow-400 p-4 rounded">
                    <p class="text-yellow-800 font-semibold">⚠️ Belum ada tanggapan</p>
                </div>
            `}
            
            <!-- Action Buttons -->
            <div class="flex gap-3 pt-4 border-t">
                ${complaint.status !== 'selesai' && complaint.status !== 'ditolak' ? `
                    <button onclick="respondComplaint(${complaint.id_pengaduan})" 
                            class="flex-1 bg-green-600 hover:bg-green-700 text-white font-semibold py-3 rounded-lg transition">
                        Tanggapi Pengaduan
                    </button>
                ` : ''}
                <button onclick="closeDetailModal()" 
                        class="flex-1 bg-gray-300 hover:bg-gray-400 text-gray-700 font-semibold py-3 rounded-lg transition">
                    Tutup
                </button>
            </div>
        </div>
    `;
    
    document.getElementById('modalTanggapan').classList.remove('hidden');
}

// Close Detail Modal
function closeDetailModal() {
    document.getElementById('modalTanggapan').classList.add('hidden');
}

// Respond to Complaint
function respondComplaint(id) {
    closeDetailModal();
    
    const complaint = allComplaints.find(c => c.id_pengaduan == id);
    if (!complaint) return;
    
    const modalContent = document.getElementById('modalContent');
    modalContent.innerHTML = `
        <form id="formTanggapan" class="space-y-4">
            <div class="bg-blue-50 p-4 rounded-lg mb-4">
                <h5 class="font-bold text-blue-800 mb-1">Pengaduan: ${complaint.judul}</h5>
                <p class="text-sm text-blue-700">Pelapor: ${complaint.nama_lengkap}</p>
            </div>
            
            <div>
                <label class="block text-sm font-medium text-gray-700 mb-2">Status *</label>
                <select id="status" required class="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-red-500">
                    <option value="">Pilih Status</option>
                    <option value="proses">Sedang Diproses</option>
                    <option value="selesai">Selesai</option>
                    <option value="ditolak">Ditolak</option>
                </select>
            </div>
            
            <div>
                <label class="block text-sm font-medium text-gray-700 mb-2">Tanggapan *</label>
                <textarea id="tanggapan" required rows="6" 
                          class="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-red-500"
                          placeholder="Berikan tanggapan untuk pengaduan ini..."></textarea>
            </div>
            
            <div class="flex gap-3 pt-4">
                <button type="submit" 
                        class="flex-1 bg-red-600 hover:bg-red-700 text-white font-semibold py-3 rounded-lg transition">
                    Kirim Tanggapan
                </button>
                <button type="button" onclick="closeDetailModal()" 
                        class="flex-1 bg-gray-300 hover:bg-gray-400 text-gray-700 font-semibold py-3 rounded-lg transition">
                    Batal
                </button>
            </div>
        </form>
    `;
    
    document.getElementById('modalTanggapan').classList.remove('hidden');
    
    document.getElementById('formTanggapan').addEventListener('submit', async function(e) {
        e.preventDefault();
        
        const status = document.getElementById('status').value;
        const tanggapan = document.getElementById('tanggapan').value;
        
        if (!status || !tanggapan) {
            showAlert('Semua field harus diisi!', 'error');
            return;
        }
        
        try {
            const formData = new FormData();
            formData.append('action', 'updateComplaint');
            formData.append('id_pengaduan', id);
            formData.append('status', status);
            formData.append('tanggapan', tanggapan);
            
            const response = await fetch('php/controllers/PengaduanController.php', {
                method: 'POST',
                body: formData
            });
            
            const data = await response.json();
            
            if (data.success) {
                showAlert('Tanggapan berhasil dikirim!', 'success');
                closeDetailModal();
                loadAllComplaints();
                loadStats();
            } else {
                showAlert(data.message, 'error');
            }
        } catch (error) {
            console.error('Error:', error);
            showAlert('Terjadi kesalahan!', 'error');
        }
    });
}

// Delete Complaint
async function deleteComplaint(id) {
    if (!confirm('Yakin ingin menghapus pengaduan ini? Tindakan ini tidak dapat dibatalkan!')) {
        return;
    }
    
    try {
        const formData = new FormData();
        formData.append('action', 'deleteComplaint');
        formData.append('id', id);
        
        const response = await fetch('php/controllers/PengaduanController.php', {
            method: 'POST',
            body: formData
        });
        
        const data = await response.json();
        
        if (data.success) {
            showAlert('Pengaduan berhasil dihapus!', 'success');
            loadAllComplaints();
            loadStats();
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
    if (!dateString) return '-';
    const date = new Date(dateString);
    const options = { year: 'numeric', month: 'short', day: 'numeric', hour: '2-digit', minute: '2-digit' };
    return date.toLocaleDateString('id-ID', options);
}

// Show Table Error
function showTableError() {
    document.getElementById('complaintsTableBody').innerHTML = `
        <tr>
            <td colspan="7" class="px-6 py-8 text-center text-red-500">
                <svg class="w-12 h-12 mx-auto mb-2" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M12 8v4m0 4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z"></path>
                </svg>
                <p class="font-semibold">Gagal memuat data</p>
            </td>
        </tr>
    `;
}

// Logout
function logout() {
    if (confirm('Yakin ingin logout?')) {
        localStorage.removeItem('adminData');
        window.location.href = 'admin-login.html';
    }
}

// Show Alert
function showAlert(message, type) {
    const alertBox = document.getElementById('alertBox');
    
    const colors = {
        success: 'border-green-500 bg-green-50',
        error: 'border-red-500 bg-red-50',
        warning: 'border-yellow-500 bg-yellow-50',
        info: 'border-blue-500 bg-blue-50'
    };
    
    const icons = {
        success: '<svg class="w-6 h-6 text-green-500" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M5 13l4 4L19 7"></path></svg>',
        error: '<svg class="w-6 h-6 text-red-500" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M6 18L18 6M6 6l12 12"></path></svg>',
        warning: '<svg class="w-6 h-6 text-yellow-500" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M12 9v2m0 4h.01"></path></svg>',
        info: '<svg class="w-6 h-6 text-blue-500" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M13 16h-1v-4h-1m1-4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z"></path></svg>'
    };
    
    alertBox.className = `fixed top-4 right-4 max-w-sm ${colors[type]} border-l-4 shadow-lg rounded-lg p-4 z-50 flex items-start space-x-3`;
    alertBox.innerHTML = `
        <div class="flex-shrink-0">${icons[type]}</div>
        <div class="flex-1">
            <p class="font-semibold text-gray-800">${message}</p>
        </div>
        <button onclick="this.parentElement.classList.add('hidden')" class="text-gray-400 hover:text-gray-600">
            <svg class="w-5 h-5" fill="currentColor" viewBox="0 0 20 20"><path fill-rule="evenodd" d="M4.293 4.293a1 1 0 011.414 0L10 8.586l4.293-4.293a1 1 0 111.414 1.414L11.414 10l4.293 4.293a1 1 0 01-1.414 1.414L10 11.414l-4.293 4.293a1 1 0 01-1.414-1.414L8.586 10 4.293 5.707a1 1 0 010-1.414z" clip-rule="evenodd"></path></svg>
        </button>
    `;
    alertBox.classList.remove('hidden');
    
    setTimeout(() => {
        alertBox.classList.add('hidden');
    }, 5000);
}
