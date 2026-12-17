CREATE DATABASE IF NOT EXISTS sirhumas
  CHARACTER SET utf8mb4
  COLLATE utf8mb4_unicode_ci;

USE sirhumas;

CREATE TABLE IF NOT EXISTS kategori_berita (
  id SMALLINT UNSIGNED NOT NULL PRIMARY KEY,
  nama_kategori VARCHAR(100) NOT NULL,
  deskripsi VARCHAR(255) NOT NULL
) ENGINE=InnoDB;

INSERT INTO kategori_berita (id, nama_kategori, deskripsi) VALUES
  (1, 'CSR Action', 'Berita mengenai kegiatan CSR perusahaan'),
  (2, 'Corporate Issue', 'Berita mengenai isu perusahaan'),
  (3, 'Corporate Action', 'Berita mengenai aksi perusahaan'),
  (4, 'Corporate Social', 'Berita mengenai kegiatan sosial perusahaan')
ON DUPLICATE KEY UPDATE
  nama_kategori = VALUES(nama_kategori),
  deskripsi = VALUES(deskripsi);

CREATE TABLE IF NOT EXISTS berita (
  id INT UNSIGNED NOT NULL AUTO_INCREMENT PRIMARY KEY,
  tanggal DATE NOT NULL,
  judul VARCHAR(255) NOT NULL,
  kategori_id SMALLINT UNSIGNED NULL,
  link TEXT NULL,
  status ENUM('Published', 'Draft') NOT NULL DEFAULT 'Published',
  isi LONGTEXT NULL,
  foto LONGTEXT NULL,
  word_file_name VARCHAR(255) NULL,
  created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  CONSTRAINT fk_berita_kategori
    FOREIGN KEY (kategori_id) REFERENCES kategori_berita(id)
    ON UPDATE CASCADE,
  INDEX idx_berita_tanggal (tanggal),
  INDEX idx_berita_status (status)
) ENGINE=InnoDB;

CREATE TABLE IF NOT EXISTS berita_word_files (
  berita_id INT UNSIGNED NOT NULL PRIMARY KEY,
  file_name VARCHAR(255) NOT NULL,
  mime_type VARCHAR(127) NOT NULL,
  content LONGBLOB NOT NULL,
  created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
  CONSTRAINT fk_berita_word_file
    FOREIGN KEY (berita_id) REFERENCES berita(id)
    ON DELETE CASCADE
) ENGINE=InnoDB;

CREATE TABLE IF NOT EXISTS kegiatan (
  id INT UNSIGNED NOT NULL AUTO_INCREMENT PRIMARY KEY,
  nama VARCHAR(255) NOT NULL,
  tanggal DATE NOT NULL,
  lokasi VARCHAR(255) NOT NULL,
  dokumentasi JSON NULL,
  created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  INDEX idx_kegiatan_tanggal (tanggal)
) ENGINE=InnoDB;

CREATE TABLE IF NOT EXISTS publikasi (
  id INT UNSIGNED NOT NULL AUTO_INCREMENT PRIMARY KEY,
  judul VARCHAR(255) NOT NULL,
  tanggal DATE NOT NULL,
  media VARCHAR(255) NOT NULL,
  kategori VARCHAR(100) NOT NULL,
  link TEXT NULL,
  deskripsi LONGTEXT NOT NULL,
  status VARCHAR(32) NOT NULL DEFAULT 'Published',
  created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  INDEX idx_publikasi_tanggal (tanggal),
  INDEX idx_publikasi_status (status)
) ENGINE=InnoDB;
