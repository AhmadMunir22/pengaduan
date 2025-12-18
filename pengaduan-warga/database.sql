-- Database: pengaduan_warga
CREATE DATABASE IF NOT EXISTS pengaduan_warga;
USE pengaduan_warga;

-- Table 1: users
CREATE TABLE users (
  id_user INT PRIMARY KEY AUTO_INCREMENT,
  nik VARCHAR(16) UNIQUE NOT NULL,
  nama_lengkap VARCHAR(100) NOT NULL,
  email VARCHAR(100) UNIQUE NOT NULL,
  telepon VARCHAR(15),
  alamat TEXT,
  password VARCHAR(255) NOT NULL,
  role ENUM('user', 'admin') DEFAULT 'user',
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;

-- Table 2: kategori
CREATE TABLE kategori (
  id_kategori INT PRIMARY KEY AUTO_INCREMENT,
  nama_kategori VARCHAR(50) NOT NULL,
  deskripsi TEXT,
  icon VARCHAR(50),
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;

-- Table 3: pengaduan (RELASI 1:N dengan users dan kategori)
CREATE TABLE pengaduan (
  id_pengaduan INT PRIMARY KEY AUTO_INCREMENT,
  user_id INT NOT NULL,
  kategori_id INT NOT NULL,
  judul VARCHAR(200) NOT NULL,
  lokasi VARCHAR(200),
  isi_laporan TEXT NOT NULL,
  foto VARCHAR(255),
  status ENUM('pending', 'proses', 'selesai', 'ditolak') DEFAULT 'pending',
  tanggapan TEXT,
  tgl_pengaduan TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  tgl_tanggapan TIMESTAMP NULL,
  FOREIGN KEY (user_id) REFERENCES users(id_user) ON DELETE CASCADE,
  FOREIGN KEY (kategori_id) REFERENCES kategori(id_kategori) ON DELETE RESTRICT
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;

-- Insert Admin
INSERT INTO users (nik, nama_lengkap, email, password, role) VALUES
('1234567890123456', 'Administrator', 'admin@admin.com', MD5('admin123'), 'admin');

-- Insert Sample User
INSERT INTO users (nik, nama_lengkap, email, telepon, alamat, password, role) VALUES
('6543210987654321', 'Budi Santoso', 'budi@gmail.com', '081234567890', 'Jl. Merdeka No. 10', MD5('user123'), 'user');

-- Insert Kategori
INSERT INTO kategori (nama_kategori, deskripsi, icon) VALUES
('Infrastruktur', 'Kerusakan jalan, jembatan, dll', 'fa-road'),
('Kebersihan', 'Sampah, drainase, dll', 'fa-trash'),
('Keamanan', 'Pencurian, keributan, dll', 'fa-shield-alt'),
('Layanan Publik', 'Administrasi, pelayanan, dll', 'fa-building'),
('Lainnya', 'Pengaduan lainnya', 'fa-ellipsis-h');

-- Insert Sample Pengaduan
INSERT INTO pengaduan (user_id, kategori_id, judul, lokasi, isi_laporan, status) VALUES
(2, 1, 'Jalan Berlubang', 'Jl. Merdeka No. 5', 'Jalan berlubang besar, sangat berbahaya untuk pengendara', 'pending'),
(2, 2, 'Sampah Menumpuk', 'Jl. Kenanga RT 02/RW 05', 'Sampah tidak diangkut sudah 1 minggu', 'proses');
