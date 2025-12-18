/**
 * Admin Login JavaScript
 * File: js/admin-login.js
 */

document.addEventListener('DOMContentLoaded', function() {
    const adminLoginForm = document.getElementById('adminLoginForm');
    
    adminLoginForm.addEventListener('submit', async function(e) {
        e.preventDefault();
        
        const email = document.getElementById('adminEmail').value;
        const password = document.getElementById('adminPassword').value;
        
        if (!email || !password) {
            showAlert('Email dan password harus diisi!', 'error');
            return;
        }
        
        const submitBtn = adminLoginForm.querySelector('button[type="submit"]');
        submitBtn.disabled = true;
        submitBtn.innerHTML = '<svg class="animate-spin h-5 w-5 mx-auto" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24"><circle class="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" stroke-width="4"></circle><path class="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path></svg>';
        
        try {
            const formData = new FormData();
            formData.append('action', 'login');
            formData.append('email', email);
            formData.append('password', password);
            formData.append('role', 'admin');
            
            const response = await fetch('php/controllers/AuthController.php', {
                method: 'POST',
                body: formData
            });
            
            const data = await response.json();
            
            if (data.success) {
                localStorage.setItem('adminData', JSON.stringify(data.user));
                
                showAlert('Login berhasil! Redirecting...', 'success');
                
                setTimeout(() => {
                    window.location.href = 'dashboard-admin.html';
                }, 1000);
            } else {
                showAlert(data.message, 'error');
                submitBtn.disabled = false;
                submitBtn.textContent = 'Masuk sebagai Admin';
            }
        } catch (error) {
            console.error('Error:', error);
            showAlert('Terjadi kesalahan koneksi!', 'error');
            submitBtn.disabled = false;
            submitBtn.textContent = 'Masuk sebagai Admin';
        }
    });
});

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
