<?php
/**
 * Authentication Controller
 * File: php/controllers/AuthController.php
 */

error_reporting(E_ALL);
ini_set('display_errors', 1);

require_once __DIR__ . '/../config/Database.php';
require_once __DIR__ . '/../models/User.php';

header('Content-Type: application/json');

class AuthController {
    private $conn;
    private $userModel;
    
    public function __construct() {
        $database = new Database();
        $this->conn = $database->connect();
        $this->userModel = new User($this->conn);
    }
    
    public function handleRequest() {
        $action = $_POST['action'] ?? '';
        
        switch($action) {
            case 'login':
                $this->login();
                break;
            case 'register':
                $this->register();
                break;
            default:
                $this->sendResponse(false, 'Invalid action');
        }
    }
    
    private function login() {
        $email = $_POST['email'] ?? '';
        $password = $_POST['password'] ?? '';
        $role = $_POST['role'] ?? 'user';
        
        if (empty($email) || empty($password)) {
            $this->sendResponse(false, 'Email dan password harus diisi');
            return;
        }
        
        if (!filter_var($email, FILTER_VALIDATE_EMAIL)) {
            $this->sendResponse(false, 'Format email tidak valid');
            return;
        }
        
        $user = $this->userModel->login($email, $password, $role);
        
        if ($user) {
            $this->sendResponse(true, 'Login berhasil', ['user' => $user]);
        } else {
            $this->sendResponse(false, 'Email atau password salah');
        }
    }
    
    private function register() {
        $nik = $_POST['nik'] ?? '';
        $nama_lengkap = $_POST['nama_lengkap'] ?? '';
        $email = $_POST['email'] ?? '';
        $telepon = $_POST['telepon'] ?? '';
        $alamat = $_POST['alamat'] ?? '';
        $password = $_POST['password'] ?? '';
        
        if (empty($nik) || empty($nama_lengkap) || empty($email) || empty($password)) {
            $this->sendResponse(false, 'NIK, Nama, Email, dan Password wajib diisi');
            return;
        }
        
        if (strlen($nik) !== 16 || !ctype_digit($nik)) {
            $this->sendResponse(false, 'NIK harus 16 digit angka');
            return;
        }
        
        if (!filter_var($email, FILTER_VALIDATE_EMAIL)) {
            $this->sendResponse(false, 'Format email tidak valid');
            return;
        }
        
        if (strlen($password) < 6) {
            $this->sendResponse(false, 'Password minimal 6 karakter');
            return;
        }
        
        if ($this->userModel->emailExists($email)) {
            $this->sendResponse(false, 'Email sudah terdaftar');
            return;
        }
        
        if ($this->userModel->nikExists($nik)) {
            $this->sendResponse(false, 'NIK sudah terdaftar');
            return;
        }
        
        $this->userModel->nik = $nik;
        $this->userModel->nama_lengkap = $nama_lengkap;
        $this->userModel->email = $email;
        $this->userModel->telepon = $telepon;
        $this->userModel->alamat = $alamat;
        $this->userModel->password = $password;
        $this->userModel->role = 'user';
        
        if ($this->userModel->create()) {
            $this->sendResponse(true, 'Registrasi berhasil! Silakan login.');
        } else {
            $this->sendResponse(false, 'Gagal mendaftar');
        }
    }
    
    private function sendResponse($success, $message, $data = []) {
        echo json_encode(array_merge([
            'success' => $success,
            'message' => $message
        ], $data));
        exit;
    }
}

$controller = new AuthController();
$controller->handleRequest();
