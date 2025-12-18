<?php
/**
 * Database Configuration Class
 * File: php/config/Database.php
 */

class Database {
    private $host = 'localhost';
    private $username = 'root';
    private $password = '';
    private $database = 'pengaduan_warga';
    private $conn = null;
    
    public function connect() {
        if ($this->conn !== null) {
            return $this->conn;
        }
        
        try {
            $this->conn = new mysqli(
                $this->host,
                $this->username,
                $this->password,
                $this->database
            );
            
            if ($this->conn->connect_error) {
                throw new Exception("Connection failed: " . $this->conn->connect_error);
            }
            
            $this->conn->set_charset("utf8mb4");
            $this->conn->query("SET time_zone = '+08:00'");
            
            return $this->conn;
            
        } catch (Exception $e) {
            error_log("Database Error: " . $e->getMessage());
            die(json_encode([
                'success' => false,
                'message' => 'Database connection error'
            ]));
        }
    }
    
    public function disconnect() {
        if ($this->conn !== null) {
            $this->conn->close();
            $this->conn = null;
        }
    }
}
