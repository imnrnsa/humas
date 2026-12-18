import express from "express";
import multer from "multer";
import { resolve } from "node:path";
import { fileURLToPath } from "node:url";
import pool from "./db.js";

const app = express();
const port = Number(process.env.PORT || 3001);
const upload = multer({
  storage: multer.memoryStorage(),
  limits: { fileSize: 20 * 1024 * 1024 },
  fileFilter: (_request, file, callback) => {
    if (!/\.(doc|docx)$/i.test(file.originalname)) {
      callback(Object.assign(new Error("Pilih dokumen Microsoft Word .doc atau .docx."), { status: 400 }));
      return;
    }
    callback(null, true);
  },
});

app.use(express.json({ limit: "50mb" }));

function httpError(status, message) {
  return Object.assign(new Error(message), { status });
}

function getId(value) {
  const id = Number(value);
  if (!Number.isSafeInteger(id) || id < 1) {
    throw httpError(400, "ID data tidak valid.");
  }
  return id;
}

function requiredText(value, label, maxLength = 255) {
  if (typeof value !== "string" || !value.trim()) {
    throw httpError(400, `${label} wajib diisi.`);
  }
  const text = value.trim();
  if (text.length > maxLength) {
    throw httpError(400, `${label} maksimal ${maxLength} karakter.`);
  }
  return text;
}

function requiredDate(value) {
  if (typeof value !== "string" || !/^\d{4}-\d{2}-\d{2}$/.test(value)) {
    throw httpError(400, "Tanggal harus menggunakan format YYYY-MM-DD.");
  }
  return value;
}

function optionalText(value) {
  if (value === undefined || value === null || value === "") return null;
  if (typeof value !== "string") {
    throw httpError(400, "Nilai teks tidak valid.");
  }
  return value.trim() || null;
}

function parsePayload(request) {
  if (typeof request.body?.payload !== "string") return request.body || {};
  try {
    return JSON.parse(request.body.payload);
  } catch {
    throw httpError(400, "Data berita tidak dapat dibaca.");
  }
}

function validateNews(payload, existing, file) {
  const merged = { ...existing, ...payload };
  const kategoriId = merged.kategori_id === "" || merged.kategori_id === null || merged.kategori_id === undefined
    ? null
    : Number(merged.kategori_id);
  if (kategoriId !== null && (!Number.isInteger(kategoriId) || kategoriId < 1)) {
    throw httpError(400, "Kategori berita tidak valid.");
  }
  const status = merged.status || "Published";
  if (!["Published", "Draft"].includes(status)) {
    throw httpError(400, "Status berita tidak valid.");
  }

  return {
    judul: requiredText(merged.judul, "Judul berita"),
    tanggal: requiredDate(merged.tanggal),
    kategori_id: kategoriId,
    link: optionalText(merged.link),
    status,
    isi: optionalText(merged.isi),
    foto: optionalText(merged.foto),
    word_file_name: file
      ? file.originalname
      : optionalText(merged.wordFileName),
  };
}

function validateActivity(payload, existing) {
  const merged = { ...existing, ...payload };
  const documentation = merged.dokumentasi ?? [];
  if (
    !Array.isArray(documentation) ||
    documentation.length > 5 ||
    documentation.some((image) => typeof image !== "string" || !image.startsWith("data:image/"))
  ) {
    throw httpError(400, "Dokumentasi kegiatan harus berisi maksimal 5 foto yang valid.");
  }

  return {
    nama: requiredText(merged.nama, "Nama kegiatan"),
    tanggal: requiredDate(merged.tanggal),
    lokasi: requiredText(merged.lokasi, "Lokasi kegiatan"),
    dokumentasi: documentation,
  };
}

function validatePublication(payload, existing) {
  const merged = { ...existing, ...payload };
  const status = merged.status || "Published";
  if (!["Published", "Draft", "Archived"].includes(status)) {
    throw httpError(400, "Status publikasi tidak valid.");
  }

  return {
    judul: requiredText(merged.judul, "Judul publikasi"),
    tanggal: requiredDate(merged.tanggal),
    media: requiredText(merged.media, "Media"),
    kategori: requiredText(merged.kategori, "Kategori", 100),
    link: optionalText(merged.link),
    deskripsi: requiredText(merged.deskripsi, "Deskripsi", 10000),
    status,
  };
}

async function findNews(connection, id) {
  const [rows] = await connection.execute(
    `SELECT id, DATE_FORMAT(tanggal, '%Y-%m-%d') AS tanggal, judul,
            kategori_id, link, status, isi, foto,
            word_file_name AS wordFileName
     FROM berita WHERE id = ?`,
    [id]
  );
  return rows[0] || null;
}

async function saveNewsFile(connection, id, file) {
  if (!file) return;
  await connection.execute(
    `INSERT INTO berita_word_files (berita_id, file_name, mime_type, content)
     VALUES (?, ?, ?, ?)
     ON DUPLICATE KEY UPDATE
       file_name = VALUES(file_name),
       mime_type = VALUES(mime_type),
       content = VALUES(content)`,
    [id, file.originalname, file.mimetype, file.buffer]
  );
}

app.get("/api/health", async (_request, response) => {
  await pool.query("SELECT 1");
  response.json({ status: "ok", database: process.env.DB_NAME || "sirhumas" });
});

app.get("/api/kategori", async (_request, response) => {
  const [rows] = await pool.query(
    "SELECT id, nama_kategori, deskripsi FROM kategori_berita ORDER BY id"
  );
  response.json(rows);
});

app.get("/api/berita", async (_request, response) => {
  const [rows] = await pool.query(
    `SELECT id, DATE_FORMAT(tanggal, '%Y-%m-%d') AS tanggal, judul,
            kategori_id, link, status, isi, foto,
            word_file_name AS wordFileName
     FROM berita FORCE INDEX (idx_berita_tanggal)
     ORDER BY berita.tanggal DESC, berita.id DESC`
  );
  response.json(rows);
});

app.post("/api/berita", upload.single("wordFile"), async (request, response) => {
  const payload = parsePayload(request);
  const values = validateNews(payload, null, request.file);
  const connection = await pool.getConnection();
  try {
    await connection.beginTransaction();
    const [result] = await connection.execute(
      `INSERT INTO berita
        (judul, tanggal, kategori_id, link, status, isi, foto, word_file_name)
       VALUES (?, ?, ?, ?, ?, ?, ?, ?)`,
      [
        values.judul,
        values.tanggal,
        values.kategori_id,
        values.link,
        values.status,
        values.isi,
        values.foto,
        values.word_file_name,
      ]
    );
    await saveNewsFile(connection, result.insertId, request.file);
    const saved = await findNews(connection, result.insertId);
    await connection.commit();
    response.status(201).json(saved);
  } catch (error) {
    await connection.rollback();
    throw error;
  } finally {
    connection.release();
  }
});

app.put("/api/berita/:id", upload.single("wordFile"), async (request, response) => {
  const id = getId(request.params.id);
  const payload = parsePayload(request);
  const connection = await pool.getConnection();
  try {
    await connection.beginTransaction();
    const existing = await findNews(connection, id);
    if (!existing) throw httpError(404, "Berita tidak ditemukan.");
    const values = validateNews(payload, existing, request.file);
    await connection.execute(
      `UPDATE berita
       SET judul = ?, tanggal = ?, kategori_id = ?, link = ?, status = ?,
           isi = ?, foto = ?, word_file_name = ?
       WHERE id = ?`,
      [
        values.judul,
        values.tanggal,
        values.kategori_id,
        values.link,
        values.status,
        values.isi,
        values.foto,
        values.word_file_name,
        id,
      ]
    );
    await saveNewsFile(connection, id, request.file);
    const saved = await findNews(connection, id);
    await connection.commit();
    response.json(saved);
  } catch (error) {
    await connection.rollback();
    throw error;
  } finally {
    connection.release();
  }
});

app.get("/api/berita/:id/word-file", async (request, response) => {
  const id = getId(request.params.id);
  const [rows] = await pool.execute(
    "SELECT file_name, mime_type, content FROM berita_word_files WHERE berita_id = ?",
    [id]
  );
  const file = rows[0];
  if (!file) throw httpError(404, "File Word tidak ditemukan di database.");
  response.setHeader("Content-Type", file.mime_type);
  response.setHeader(
    "Content-Disposition",
    `attachment; filename*=UTF-8''${encodeURIComponent(file.file_name)}`
  );
  response.send(file.content);
});

app.delete("/api/berita/:id", async (request, response) => {
  const id = getId(request.params.id);
  const [result] = await pool.execute("DELETE FROM berita WHERE id = ?", [id]);
  if (result.affectedRows === 0) throw httpError(404, "Berita tidak ditemukan.");
  response.status(204).end();
});

app.get("/api/kegiatan", async (_request, response) => {
  const [rows] = await pool.query(
    `SELECT id, nama, DATE_FORMAT(tanggal, '%Y-%m-%d') AS tanggal,
            lokasi, dokumentasi
     FROM kegiatan FORCE INDEX (idx_kegiatan_tanggal)
     ORDER BY kegiatan.tanggal DESC, kegiatan.id DESC`
  );
  response.json(rows.map((row) => ({
    ...row,
    dokumentasi: Array.isArray(row.dokumentasi)
      ? row.dokumentasi
      : row.dokumentasi
        ? JSON.parse(row.dokumentasi)
        : [],
  })));
});

app.post("/api/kegiatan", async (request, response) => {
  const values = validateActivity(request.body, null);
  const [result] = await pool.execute(
    "INSERT INTO kegiatan (nama, tanggal, lokasi, dokumentasi) VALUES (?, ?, ?, ?)",
    [values.nama, values.tanggal, values.lokasi, JSON.stringify(values.dokumentasi)]
  );
  response.status(201).json({ id: result.insertId, ...values });
});

app.put("/api/kegiatan/:id", async (request, response) => {
  const id = getId(request.params.id);
  const [rows] = await pool.execute(
    `SELECT id, nama, DATE_FORMAT(tanggal, '%Y-%m-%d') AS tanggal,
            lokasi, dokumentasi
     FROM kegiatan WHERE id = ?`,
    [id]
  );
  if (!rows[0]) throw httpError(404, "Kegiatan tidak ditemukan.");
  const existing = {
    ...rows[0],
    dokumentasi: Array.isArray(rows[0].dokumentasi)
      ? rows[0].dokumentasi
      : rows[0].dokumentasi
        ? JSON.parse(rows[0].dokumentasi)
        : [],
  };
  const values = validateActivity(request.body, existing);
  await pool.execute(
    "UPDATE kegiatan SET nama = ?, tanggal = ?, lokasi = ?, dokumentasi = ? WHERE id = ?",
    [values.nama, values.tanggal, values.lokasi, JSON.stringify(values.dokumentasi), id]
  );
  response.json({ id, ...values });
});

app.delete("/api/kegiatan/:id", async (request, response) => {
  const id = getId(request.params.id);
  const [result] = await pool.execute("DELETE FROM kegiatan WHERE id = ?", [id]);
  if (result.affectedRows === 0) throw httpError(404, "Kegiatan tidak ditemukan.");
  response.status(204).end();
});

app.get("/api/publikasi", async (_request, response) => {
  const [rows] = await pool.query(
    `SELECT id, judul, DATE_FORMAT(tanggal, '%Y-%m-%d') AS tanggal,
            media, kategori, link, deskripsi, status
     FROM publikasi FORCE INDEX (idx_publikasi_tanggal)
     ORDER BY publikasi.tanggal DESC, publikasi.id DESC`
  );
  response.json(rows);
});

app.post("/api/publikasi", async (request, response) => {
  const values = validatePublication(request.body, null);
  const [result] = await pool.execute(
    `INSERT INTO publikasi
      (judul, tanggal, media, kategori, link, deskripsi, status)
     VALUES (?, ?, ?, ?, ?, ?, ?)`,
    [
      values.judul,
      values.tanggal,
      values.media,
      values.kategori,
      values.link,
      values.deskripsi,
      values.status,
    ]
  );
  response.status(201).json({ id: result.insertId, ...values });
});

app.put("/api/publikasi/:id", async (request, response) => {
  const id = getId(request.params.id);
  const [rows] = await pool.execute(
    `SELECT id, judul, DATE_FORMAT(tanggal, '%Y-%m-%d') AS tanggal,
            media, kategori, link, deskripsi, status
     FROM publikasi WHERE id = ?`,
    [id]
  );
  if (!rows[0]) throw httpError(404, "Publikasi tidak ditemukan.");
  const values = validatePublication(request.body, rows[0]);
  await pool.execute(
    `UPDATE publikasi
     SET judul = ?, tanggal = ?, media = ?, kategori = ?, link = ?,
         deskripsi = ?, status = ?
     WHERE id = ?`,
    [
      values.judul,
      values.tanggal,
      values.media,
      values.kategori,
      values.link,
      values.deskripsi,
      values.status,
      id,
    ]
  );
  response.json({ id, ...values });
});

app.delete("/api/publikasi/:id", async (request, response) => {
  const id = getId(request.params.id);
  const [result] = await pool.execute("DELETE FROM publikasi WHERE id = ?", [id]);
  if (result.affectedRows === 0) throw httpError(404, "Publikasi tidak ditemukan.");
  response.status(204).end();
});

app.use("/api", (_request, response) => {
  response.status(404).json({ message: "Endpoint API tidak ditemukan." });
});

app.use((error, _request, response, _next) => {
  console.error("API error:", error);
  const status = error.status || (error.code === "LIMIT_FILE_SIZE" ? 413 : 500);
  const message = status >= 500
    ? "Terjadi kesalahan server/database. Pastikan konfigurasi database benar dan skema sudah diimpor."
    : error.message;
  response.status(status).json({ message });
});

export default app;

if (process.argv[1] && resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  app.listen(port, "127.0.0.1", () => {
    console.log(`SIRHUMAS API berjalan di http://127.0.0.1:${port}`);
  });
}
