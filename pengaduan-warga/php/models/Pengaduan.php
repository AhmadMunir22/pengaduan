<?php
/**
 * Pengaduan Model - 3 RELASI (JOIN)
 * File: php/models/Pengaduan.php
 */

class Pengaduan {
    private $conn;
    private $table = 'pengaduan';
    
    public $id_pengaduan;
    public $user_id;
    public $kategori_id;
    public $judul;
    public $lokasi;
    public $isi_laporan;
    public $foto;
    public $status;
    public $tanggapan;
    public $tgl_pengaduan;
    public $tgl_tanggapan;
    
    public function __construct($db) {
        $this->conn = $db;
    }
    
    // CREATE
    public function create() {
        $query = "INSERT INTO " . $this->table . " 
                  (user_id, kategori_id, judul, lokasi, isi_laporan, foto, status, tgl_pengaduan) 
                  VALUES (?, ?, ?, ?, ?, ?, 'pending', NOW())";
        
        $stmt = $this->conn->prepare($query);
        
        if (!$stmt) {
            error_log("Prepare failed: " . $this->conn->error);
            return false;
        }
        
        $stmt->bind_param("iissss", 
            $this->user_id,
            $this->kategori_id,
            $this->judul,
            $this->lokasi,
            $this->isi_laporan,
            $this->foto
        );
        
        if ($stmt->execute()) {
            $this->id_pengaduan = $this->conn->insert_id;
            return true;
        }
        
        error_log("Execute failed: " . $stmt->error);
        return false;
    }
    
    // READ - Get all dengan JOIN 3 TABEL
    public function getAll() {
        $query = "SELECT 
                    p.*,
                    k.nama_kategori,
                    k.icon as kategori_icon,
                    u.nama_lengkap,
                    u.email,
                    u.telepon,
                    u.nik
                  FROM " . $this->table . " p
                  INNER JOIN kategori k ON p.kategori_id = k.id_kategori
                  INNER JOIN users u ON p.user_id = u.id_user
                  ORDER BY p.tgl_pengaduan DESC";
        
        $result = $this->conn->query($query);
        
        $pengaduans = [];
        while ($row = $result->fetch_assoc()) {
            $pengaduans[] = $row;
        }
        
        return $pengaduans;
    }
    
    // READ - Get by User ID (untuk dashboard user)
    public function getByUserId($userId) {
        $query = "SELECT 
                    p.*,
                    k.nama_kategori,
                    k.icon as kategori_icon,
                    u.nama_lengkap,
                    u.email
                  FROM " . $this->table . " p
                  INNER JOIN kategori k ON p.kategori_id = k.id_kategori
                  INNER JOIN users u ON p.user_id = u.id_user
                  WHERE p.user_id = ?
                  ORDER BY p.tgl_pengaduan DESC";
        
        $stmt = $this->conn->prepare($query);
        $stmt->bind_param("i", $userId);
        $stmt->execute();
        
        $result = $stmt->get_result();
        
        $pengaduans = [];
        while ($row = $result->fetch_assoc()) {
            $pengaduans[] = $row;
        }
        
        return $pengaduans;
    }
    
    // READ - Get by ID
    public function getById($id) {
        $query = "SELECT 
                    p.*,
                    k.nama_kategori,
                    k.icon as kategori_icon,
                    u.nama_lengkap,
                    u.email,
                    u.telepon,
                    u.nik
                  FROM " . $this->table . " p
                  INNER JOIN kategori k ON p.kategori_id = k.id_kategori
                  INNER JOIN users u ON p.user_id = u.id_user
                  WHERE p.id_pengaduan = ?";
        
        $stmt = $this->conn->prepare($query);
        $stmt->bind_param("i", $id);
        $stmt->execute();
        
        $result = $stmt->get_result();
        
        if ($result->num_rows === 1) {
            return $result->fetch_assoc();
        }
        
        return false;
    }
    
    // READ - Get statistics
    public function getStats() {
        $query = "SELECT 
                    SUM(CASE WHEN status = 'pending' THEN 1 ELSE 0 END) as pending,
                    SUM(CASE WHEN status = 'proses' THEN 1 ELSE 0 END) as proses,
                    SUM(CASE WHEN status = 'selesai' THEN 1 ELSE 0 END) as selesai,
                    SUM(CASE WHEN status = 'ditolak' THEN 1 ELSE 0 END) as ditolak,
                    COUNT(*) as total
                  FROM " . $this->table;
        
        $result = $this->conn->query($query);
        
        return $result->fetch_assoc();
    }
    
    // UPDATE - Status dan Tanggapan
    public function updateStatusTanggapan() {
        $query = "UPDATE " . $this->table . " 
                  SET status = ?, tanggapan = ?, tgl_tanggapan = NOW() 
                  WHERE id_pengaduan = ?";
        
        $stmt = $this->conn->prepare($query);
        
        $stmt->bind_param("ssi", 
            $this->status,
            $this->tanggapan,
            $this->id_pengaduan
        );
        
        return $stmt->execute();
    }
    
    // DELETE
    public function delete($id) {
        // Get foto filename
        $query = "SELECT foto FROM " . $this->table . " WHERE id_pengaduan = ?";
        $stmt = $this->conn->prepare($query);
        $stmt->bind_param("i", $id);
        $stmt->execute();
        
        $result = $stmt->get_result();
        if ($result->num_rows === 1) {
            $row = $result->fetch_assoc();
            $foto = $row['foto'];
            
            // Delete foto file
            if ($foto && file_exists(__DIR__ . "/../../uploads/" . $foto)) {
                unlink(__DIR__ . "/../../uploads/" . $foto);
            }
        }
        
        // Delete from database
        $query = "DELETE FROM " . $this->table . " WHERE id_pengaduan = ?";
        
        $stmt = $this->conn->prepare($query);
        $stmt->bind_param("i", $id);
        
        return $stmt->execute();
    }
}
