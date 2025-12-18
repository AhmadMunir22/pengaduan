<?php
/**
 * Kategori Model
 * File: php/models/Kategori.php
 */

class Kategori {
    private $conn;
    private $table = 'kategori';
    
    public $id_kategori;
    public $nama_kategori;
    public $deskripsi;
    public $icon;
    public $created_at;
    
    public function __construct($db) {
        $this->conn = $db;
    }
    
    // READ - Get all kategori
    public function getAll() {
        $query = "SELECT * FROM " . $this->table . " ORDER BY nama_kategori ASC";
        
        $result = $this->conn->query($query);
        
        $kategoris = [];
        while ($row = $result->fetch_assoc()) {
            $kategoris[] = $row;
        }
        
        return $kategoris;
    }
    
    // READ - Get by ID
    public function getById($id) {
        $query = "SELECT * FROM " . $this->table . " WHERE id_kategori = ?";
        
        $stmt = $this->conn->prepare($query);
        $stmt->bind_param("i", $id);
        $stmt->execute();
        
        $result = $stmt->get_result();
        
        if ($result->num_rows === 1) {
            return $result->fetch_assoc();
        }
        
        return false;
    }
}
