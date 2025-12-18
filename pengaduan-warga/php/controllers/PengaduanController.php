<?php
/**
 * Pengaduan Controller - WITH 3 RELASI
 * File: php/controllers/PengaduanController.php
 */

error_reporting(E_ALL);
ini_set('display_errors', 1);

require_once __DIR__ . '/../config/Database.php';
require_once __DIR__ . '/../models/Pengaduan.php';
require_once __DIR__ . '/../models/User.php';
require_once __DIR__ . '/../models/Kategori.php';

header('Content-Type: application/json');

class PengaduanController {
    private $conn;
    private $pengaduanModel;
    private $userModel;
    private $kategoriModel;
    
    public function __construct() {
        $database = new Database();
        $this->conn = $database->connect();
        $this->pengaduanModel = new Pengaduan($this->conn);
        $this->userModel = new User($this->conn);
        $this->kategoriModel = new Kategori($this->conn);
    }
    
    public function handleRequest() {
        $action = $_REQUEST['action'] ?? '';
        
        switch($action) {
            case 'create':
                $this->createComplaint();
                break;
            case 'getMyComplaints':
                $this->getMyComplaints();
                break;
            case 'getAllComplaints':
                $this->getAllComplaints();
                break;
            case 'getComplaintById':
                $this->getComplaintById();
                break;
            case 'getStats':
                $this->getStats();
                break;
            case 'updateComplaint':
                $this->updateComplaint();
                break;
            case 'deleteComplaint':
                $this->deleteComplaint();
                break;
            case 'getKategori':
                $this->getKategori();
                break;
            default:
                $this->sendResponse(false, 'Invalid action');
        }
    }
    
    private function createComplaint() {
        $user_id = $_POST['user_id'] ?? null;
        $kategori_id = $_POST['kategori_id'] ?? null;
        $judul = $_POST['judul'] ?? null;
        $lokasi = $_POST['lokasi'] ?? '';
        $isi_laporan = $_POST['isi_laporan'] ?? null;
        
        if (!$user_id || !$kategori_id || !$judul || !$isi_laporan) {
            $this->sendResponse(false, 'Data tidak lengkap');
            return;
        }
        
        if (!$this->userModel->getById($user_id)) {
            $this->sendResponse(false, 'User tidak ditemukan');
            return;
        }
        
        if (!$this->kategoriModel->getById($kategori_id)) {
            $this->sendResponse(false, 'Kategori tidak valid');
            return;
        }
        
        $foto = null;
        if (isset($_FILES['foto']) && $_FILES['foto']['error'] === UPLOAD_ERR_OK) {
            $foto = $this->uploadPhoto($_FILES['foto']);
            if ($foto === false) {
                $this->sendResponse(false, 'Gagal upload foto');
                return;
            }
        }
        
        $this->pengaduanModel->user_id = $user_id;
        $this->pengaduanModel->kategori_id = $kategori_id;
        $this->pengaduanModel->judul = $judul;
        $this->pengaduanModel->lokasi = $lokasi;
        $this->pengaduanModel->isi_laporan = $isi_laporan;
        $this->pengaduanModel->foto = $foto;
        
        if ($this->pengaduanModel->create()) {
            $this->sendResponse(true, 'Pengaduan berhasil dibuat', [
                'id_pengaduan' => $this->pengaduanModel->id_pengaduan
            ]);
        } else {
            $this->sendResponse(false, 'Gagal menyimpan pengaduan');
        }
    }
    
    private function uploadPhoto($file) {
        $uploadDir = __DIR__ . '/../../uploads/';
        
        if (!file_exists($uploadDir)) {
            mkdir($uploadDir, 0777, true);
        }
        
        $allowedTypes = ['image/jpeg', 'image/jpg', 'image/png', 'image/gif'];
        $finfo = finfo_open(FILEINFO_MIME_TYPE);
        $mimeType = finfo_file($finfo, $file['tmp_name']);
        finfo_close($finfo);
        
        if (!in_array($mimeType, $allowedTypes)) {
            return false;
        }
        
        if ($file['size'] > 5 * 1024 * 1024) {
            return false;
        }
        
        $extension = pathinfo($file['name'], PATHINFO_EXTENSION);
        $filename = 'complaint_' . time() . '_' . uniqid() . '.' . strtolower($extension);
        $targetPath = $uploadDir . $filename;
        
        if (move_uploaded_file($file['tmp_name'], $targetPath)) {
            chmod($targetPath, 0644);
            return $filename;
        }
        
        return false;
    }
    
    private function getMyComplaints() {
        $user_id = $_GET['user_id'] ?? null;
        
        if (!$user_id || !is_numeric($user_id)) {
            $this->sendResponse(false, 'User ID tidak valid');
            return;
        }
        
        if (!$this->userModel->getById($user_id)) {
            $this->sendResponse(false, 'User tidak ditemukan');
            return;
        }
        
        $complaints = $this->pengaduanModel->getByUserId($user_id);
        
        $this->sendResponse(true, 'Data berhasil dimuat', [
            'complaints' => $complaints
        ]);
    }
    
    private function getAllComplaints() {
        $complaints = $this->pengaduanModel->getAll();
        
        $this->sendResponse(true, 'Data berhasil dimuat', [
            'complaints' => $complaints
        ]);
    }
    
    private function getComplaintById() {
        $id = $_GET['id'] ?? null;
        
        if (!$id || !is_numeric($id)) {
            $this->sendResponse(false, 'ID tidak valid');
            return;
        }
        
        $complaint = $this->pengaduanModel->getById($id);
        
        if ($complaint) {
            $this->sendResponse(true, 'Data berhasil dimuat', [
                'complaint' => $complaint
            ]);
        } else {
            $this->sendResponse(false, 'Pengaduan tidak ditemukan');
        }
    }
    
    private function getStats() {
        $stats = $this->pengaduanModel->getStats();
        
        $this->sendResponse(true, 'Stats berhasil dimuat', [
            'stats' => $stats
        ]);
    }
    
    private function updateComplaint() {
        $id_pengaduan = $_POST['id_pengaduan'] ?? null;
        $status = $_POST['status'] ?? null;
        $tanggapan = $_POST['tanggapan'] ?? null;
        
        if (!$id_pengaduan || !$status || !$tanggapan) {
            $this->sendResponse(false, 'Data tidak lengkap');
            return;
        }
        
        $validStatus = ['pending', 'proses', 'selesai', 'ditolak'];
        if (!in_array($status, $validStatus)) {
            $this->sendResponse(false, 'Status tidak valid');
            return;
        }
        
        if (!$this->pengaduanModel->getById($id_pengaduan)) {
            $this->sendResponse(false, 'Pengaduan tidak ditemukan');
            return;
        }
        
        $this->pengaduanModel->id_pengaduan = $id_pengaduan;
        $this->pengaduanModel->status = $status;
        $this->pengaduanModel->tanggapan = $tanggapan;
        
        if ($this->pengaduanModel->updateStatusTanggapan()) {
            $this->sendResponse(true, 'Pengaduan berhasil diupdate');
        } else {
            $this->sendResponse(false, 'Gagal mengupdate pengaduan');
        }
    }
    
    private function deleteComplaint() {
        $id = $_POST['id'] ?? null;
        
        if (!$id || !is_numeric($id)) {
            $this->sendResponse(false, 'ID tidak valid');
            return;
        }
        
        if (!$this->pengaduanModel->getById($id)) {
            $this->sendResponse(false, 'Pengaduan tidak ditemukan');
            return;
        }
        
        if ($this->pengaduanModel->delete($id)) {
            $this->sendResponse(true, 'Pengaduan berhasil dihapus');
        } else {
            $this->sendResponse(false, 'Gagal menghapus pengaduan');
        }
    }
    
    private function getKategori() {
        $kategoris = $this->kategoriModel->getAll();
        
        $this->sendResponse(true, 'Data kategori berhasil dimuat', [
            'kategoris' => $kategoris
        ]);
    }
    
    private function sendResponse($success, $message, $data = []) {
        echo json_encode(array_merge([
            'success' => $success,
            'message' => $message
        ], $data));
        exit;
    }
}

$controller = new PengaduanController();
$controller->handleRequest();
