/**
 * Register JavaScript
 * File: js/register.js
 */

document.addEventListener('DOMContentLoaded', function() {
    const registerForm = document.getElementById('registerForm');
    
    // NIK validation
    document.getElementById('nik').addEventListener('input', function(e) {
        this.value = this.value.replace(/\D/g, '').substring(0, 16);
    });
    
    registerForm.addEventListener('submit', async function(e) {
        e.preventDefault();
        
        const nik = document.getElementById('nik').value;
        const nama_lengkap = document.getElementById('nama_lengkap').value;
        const email = document.getElementById('email').value;
        const telepon = document.getElementById('telepon').value;
        const alamat = document.getElementById('alamat').value;
        const password = document.getElementById('password').value;
        const confirmPassword = document.getElementById('confirmPassword').value;
        
        // Validasi
        if (nik.length !== 16) {
            showAlert('NIK harus 16 digit!', 'error');
            return;
        }
        
        if (password.length < 6) {
            showAlert('Password minimal 6 karakter!', 'error');
            return;
        }
        
        if (password !== confirmPassword) {
            showAlert('Password tidak cocok!', 'error');
            return;
        }
        
        const submitBtn = registerForm.querySelector('button[type="submit"]');
        submitBtn.disabled = true;
        submitBtn.innerHTML = '<svg class="animate-spin h-5 w-5 mx-auto" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24"><circle class="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" stroke-width="4"></circle><path class="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path></svg>';
        
        try {
            const formData = new FormData();
            formData.append('action', 'register');
            formData.append('nik', nik);
            formData.append('nama_lengkap', nama_lengkap);
            formData.append('email', email);
            formData.append('telepon', telepon);
            formData.append('alamat', alamat);
            formData.append('password', password);
            
            const response = await fetch('php/controllers/AuthController.php', {
                method: 'POST',
                body: formData
            });
            
            const data = await response.json();
            
            if (data.success) {
                showAlert('Registrasi berhasil! Redirecting to login...', 'success');
                
                setTimeout(() => {
                    window.location.href = 'index.html';
                }, 2000);
            } else {
                showAlert(data.message, 'error');
                submitBtn.disabled = false;
                submitBtn.textContent = 'Daftar Sekarang';
            }
        } catch (error) {
            console.error('Error:', error);
            showAlert('Terjadi kesalahan koneksi!', 'error');
            submitBtn.disabled = false;
            submitBtn.textContent = 'Daftar Sekarang';
        }
    });
});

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
        <div class="flex-1">
            <p class="font-semibold text-gray-800">${message}</p>
        </div>
    `;
    alertBox.classList.remove('hidden');
    
    setTimeout(() => {
        alertBox.classList.add('hidden');
    }, 5000);
}
