<?php
/**
 * User Model
 * File: php/models/User.php
 */

class User {
    private $conn;
    private $table = 'users';
    
    public $id_user;
    public $nik;
    public $nama_lengkap;
    public $email;
    public $telepon;
    public $alamat;
    public $password;
    public $role;
    public $created_at;
    
    public function __construct($db) {
        $this->conn = $db;
    }
    
    // CREATE - Register user baru
    public function create() {
        $query = "INSERT INTO " . $this->table . " 
                  (nik, nama_lengkap, email, telepon, alamat, password, role) 
                  VALUES (?, ?, ?, ?, ?, ?, ?)";
        
        $stmt = $this->conn->prepare($query);
        
        if (!$stmt) {
            error_log("Prepare failed: " . $this->conn->error);
            return false;
        }
        
        $hashedPassword = md5($this->password);
        
        $stmt->bind_param("sssssss", 
            $this->nik,
            $this->nama_lengkap,
            $this->email,
            $this->telepon,
            $this->alamat,
            $hashedPassword,
            $this->role
        );
        
        if ($stmt->execute()) {
            $this->id_user = $this->conn->insert_id;
            return true;
        }
        
        error_log("Execute failed: " . $stmt->error);
        return false;
    }
    
    // READ - Login
    public function login($email, $password, $role) {
        $query = "SELECT id_user, nik, nama_lengkap, email, telepon, alamat, role, created_at 
                  FROM " . $this->table . " 
                  WHERE email = ? AND password = ? AND role = ?";
        
        $stmt = $this->conn->prepare($query);
        
        if (!$stmt) {
            error_log("Prepare failed: " . $this->conn->error);
            return false;
        }
        
        $hashedPassword = md5($password);
        
        $stmt->bind_param("sss", $email, $hashedPassword, $role);
        $stmt->execute();
        
        $result = $stmt->get_result();
        
        if ($result->num_rows === 1) {
            return $result->fetch_assoc();
        }
        
        return false;
    }
    
    // READ - Get by ID
    public function getById($id) {
        $query = "SELECT * FROM " . $this->table . " WHERE id_user = ?";
        
        $stmt = $this->conn->prepare($query);
        $stmt->bind_param("i", $id);
        $stmt->execute();
        
        $result = $stmt->get_result();
        
        if ($result->num_rows === 1) {
            return $result->fetch_assoc();
        }
        
        return false;
    }
    
    // READ - Cek email exists
    public function emailExists($email) {
        $query = "SELECT id_user FROM " . $this->table . " WHERE email = ?";
        
        $stmt = $this->conn->prepare($query);
        $stmt->bind_param("s", $email);
        $stmt->execute();
        
        $result = $stmt->get_result();
        
        return $result->num_rows > 0;
    }
    
    // READ - Cek NIK exists
    public function nikExists($nik) {
        $query = "SELECT id_user FROM " . $this->table . " WHERE nik = ?";
        
        $stmt = $this->conn->prepare($query);
        $stmt->bind_param("s", $nik);
        $stmt->execute();
        
        $result = $stmt->get_result();
        
        return $result->num_rows > 0;
    }
}
