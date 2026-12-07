import { prisma } from "@/lib/prisma";

export const TINGKAT_OPTIONS = [
  "Internasional",
  "Nasional",
  "Regional / Provinsi",
  "Lokal / Kabupaten / Kota",
  "Kampus / Komisariat",
] as const;

export type Prestasi = {
  prestasi_id: number;
  prestasi_judul: string | null;
  prestasi_peraih: string | null;
  prestasi_tingkat: string | null;
  prestasi_tahun: string | null;
  prestasi_deskripsi: string | null;
  prestasi_foto: string | null;
  prestasi_tanggal: Date | null;
};

let ensured = false;

/**
 * Membuat tabel tbl_prestasi jika belum ada sehingga tidak perlu migrasi manual di lokal maupun VPS.
 */
export async function ensurePrestasiTable() {
  if (ensured) return;
  await prisma.$executeRawUnsafe(`
    CREATE TABLE IF NOT EXISTS tbl_prestasi (
      prestasi_id INT NOT NULL AUTO_INCREMENT PRIMARY KEY,
      prestasi_judul VARCHAR(200) NULL,
      prestasi_peraih VARCHAR(120) NULL,
      prestasi_tingkat VARCHAR(50) NULL,
      prestasi_tahun VARCHAR(10) NULL,
      prestasi_deskripsi TEXT NULL,
      prestasi_foto TEXT NULL,
      prestasi_tanggal TIMESTAMP NULL DEFAULT CURRENT_TIMESTAMP
    ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4
  `);
  ensured = true;
}

export async function getPrestasiCount(): Promise<number> {
  await ensurePrestasiTable();
  return prisma.tbl_prestasi.count();
}
