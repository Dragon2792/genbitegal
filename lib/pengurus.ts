import { prisma } from "@/lib/prisma";

export const KELOMPOK_OPTIONS = [
  { value: "presiden", label: "Presiden" },
  { value: "dewan", label: "Dewan Pengawas" },
  { value: "kementrian", label: "Kementrian (Mentri & Staf Ahli)" },
  { value: "komisariat", label: "Ketua Komisariat" },
] as const;

export const DIVISI_OPTIONS = ["Mentri Komunikasi", "Mentri Keuangan", "Mentri SDM"];

export type Pengurus = {
  pengurus_id: number;
  pengurus_nama: string | null;
  pengurus_jabatan: string | null;
  pengurus_kelompok: string | null;
  pengurus_divisi: string | null;
  pengurus_is_ketua: number;
  pengurus_foto: string | null;
  pengurus_urutan: number;
  pengurus_siswa_id: number | null;
};

export type AnggotaOption = {
  siswa_id: number;
  siswa_nis: string | null;
  siswa_nama: string | null;
  siswa_photo: string | null;
  kelas_nama: string | null;
};

let ensured = false;

// Data awal (sebelumnya hardcode di halaman /struktur)
const SEED: Omit<Pengurus, "pengurus_id" | "pengurus_foto" | "pengurus_siswa_id">[] = [
  { pengurus_nama: "Kristono", pengurus_jabatan: "Presiden GenBI Tegal", pengurus_kelompok: "presiden", pengurus_divisi: null, pengurus_is_ketua: 0, pengurus_urutan: 1 },
  { pengurus_nama: "Riema Ainun Nissa", pengurus_jabatan: "Dewan Pengawas", pengurus_kelompok: "dewan", pengurus_divisi: null, pengurus_is_ketua: 0, pengurus_urutan: 1 },
  { pengurus_nama: "M. Rifqi Al Khadziq", pengurus_jabatan: "Dewan Pengawas", pengurus_kelompok: "dewan", pengurus_divisi: null, pengurus_is_ketua: 0, pengurus_urutan: 2 },
  { pengurus_nama: "Navis Mughni V.", pengurus_jabatan: "Dewan Pengawas", pengurus_kelompok: "dewan", pengurus_divisi: null, pengurus_is_ketua: 0, pengurus_urutan: 3 },

  { pengurus_nama: "Irgi Akhmad Farrery", pengurus_jabatan: "Mentri", pengurus_kelompok: "kementrian", pengurus_divisi: "Mentri Komunikasi", pengurus_is_ketua: 1, pengurus_urutan: 1 },
  { pengurus_nama: "Nur Muhammad Arya N", pengurus_jabatan: "S.A Website", pengurus_kelompok: "kementrian", pengurus_divisi: "Mentri Komunikasi", pengurus_is_ketua: 0, pengurus_urutan: 2 },
  { pengurus_nama: "Wulan Lailatur R.", pengurus_jabatan: "S.A Media Sosial & Podcast", pengurus_kelompok: "kementrian", pengurus_divisi: "Mentri Komunikasi", pengurus_is_ketua: 0, pengurus_urutan: 3 },
  { pengurus_nama: "Slamet Arofah", pengurus_jabatan: "S.A Media Sosial & Podcast", pengurus_kelompok: "kementrian", pengurus_divisi: "Mentri Komunikasi", pengurus_is_ketua: 0, pengurus_urutan: 4 },

  { pengurus_nama: "Riska Putri Yuniar", pengurus_jabatan: "Mentri", pengurus_kelompok: "kementrian", pengurus_divisi: "Mentri Keuangan", pengurus_is_ketua: 1, pengurus_urutan: 1 },
  { pengurus_nama: "Dewi Nurul Alfianah", pengurus_jabatan: "S.A Kebendaharan", pengurus_kelompok: "kementrian", pengurus_divisi: "Mentri Keuangan", pengurus_is_ketua: 0, pengurus_urutan: 2 },
  { pengurus_nama: "Amelia Nur Sajidah", pengurus_jabatan: "S.A Kesekretariatan", pengurus_kelompok: "kementrian", pengurus_divisi: "Mentri Keuangan", pengurus_is_ketua: 0, pengurus_urutan: 3 },
  { pengurus_nama: "Ainun Ana Nabilah", pengurus_jabatan: "S.A Kesekretariatan", pengurus_kelompok: "kementrian", pengurus_divisi: "Mentri Keuangan", pengurus_is_ketua: 0, pengurus_urutan: 4 },

  { pengurus_nama: "Prahesta Pramudya Jaya Wardhana", pengurus_jabatan: "Mentri", pengurus_kelompok: "kementrian", pengurus_divisi: "Mentri SDM", pengurus_is_ketua: 1, pengurus_urutan: 1 },
  { pengurus_nama: "Riska Dwi Arini", pengurus_jabatan: "S.A Seni dan Olahraga", pengurus_kelompok: "kementrian", pengurus_divisi: "Mentri SDM", pengurus_is_ketua: 0, pengurus_urutan: 2 },
  { pengurus_nama: "Bayu Nabilatul A.", pengurus_jabatan: "S.A Seni dan Olahraga", pengurus_kelompok: "kementrian", pengurus_divisi: "Mentri SDM", pengurus_is_ketua: 0, pengurus_urutan: 3 },
  { pengurus_nama: "Aulia Binta Emira", pengurus_jabatan: "S.A Kepenulisan", pengurus_kelompok: "kementrian", pengurus_divisi: "Mentri SDM", pengurus_is_ketua: 0, pengurus_urutan: 4 },

  { pengurus_nama: "Erna Sundari", pengurus_jabatan: "Komisariat UPS", pengurus_kelompok: "komisariat", pengurus_divisi: null, pengurus_is_ketua: 0, pengurus_urutan: 1 },
  { pengurus_nama: "Fadila Arifatu Khasanah", pengurus_jabatan: "Komisariat UIN GUSDUR", pengurus_kelompok: "komisariat", pengurus_divisi: null, pengurus_is_ketua: 0, pengurus_urutan: 2 },
  { pengurus_nama: "Retno Dwitasari", pengurus_jabatan: "Komisariat UNIKAL", pengurus_kelompok: "komisariat", pengurus_divisi: null, pengurus_is_ketua: 0, pengurus_urutan: 3 },
  { pengurus_nama: "Rizky Dwi Baybakti", pengurus_jabatan: "Komisariat UIBN", pengurus_kelompok: "komisariat", pengurus_divisi: null, pengurus_is_ketua: 0, pengurus_urutan: 4 },
];

/**
 * Membuat tabel tbl_pengurus jika belum ada, memastikan kolom pengurus_siswa_id tersedia,
 * lalu mengisi data awal jika kosong.
 */
export async function ensurePengurusTable() {
  if (ensured) return;
  await prisma.$executeRawUnsafe(`
    CREATE TABLE IF NOT EXISTS tbl_pengurus (
      pengurus_id INT NOT NULL AUTO_INCREMENT PRIMARY KEY,
      pengurus_nama VARCHAR(100) NULL,
      pengurus_jabatan VARCHAR(100) NULL,
      pengurus_kelompok VARCHAR(20) NULL,
      pengurus_divisi VARCHAR(100) NULL,
      pengurus_is_ketua INT NOT NULL DEFAULT 0,
      pengurus_foto TEXT NULL,
      pengurus_urutan INT NOT NULL DEFAULT 0,
      pengurus_siswa_id INT NULL,
      INDEX idx_pengurus_siswa_id (pengurus_siswa_id)
    ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4
  `);

  const cols = await prisma.$queryRawUnsafe<{ Field: string }[]>(
    `SHOW COLUMNS FROM tbl_pengurus LIKE 'pengurus_siswa_id'`
  );
  if (cols.length === 0) {
    await prisma.$executeRawUnsafe(
      `ALTER TABLE tbl_pengurus ADD COLUMN pengurus_siswa_id INT NULL, ADD INDEX idx_pengurus_siswa_id (pengurus_siswa_id)`
    );
  }

  const count = await prisma.tbl_pengurus.count();
  if (count === 0) {
    await prisma.tbl_pengurus.createMany({ data: SEED });
  }
  ensured = true;
}

export async function getAllPengurus(): Promise<Pengurus[]> {
  await ensurePengurusTable();
  const rows = await prisma.tbl_pengurus.findMany({
    orderBy: [
      { pengurus_kelompok: "asc" },
      { pengurus_divisi: "asc" },
      { pengurus_is_ketua: "desc" },
      { pengurus_urutan: "asc" },
    ],
  });

  const linkedIds = Array.from(
    new Set(rows.map((r) => r.pengurus_siswa_id).filter((id): id is number => typeof id === "number" && id > 0))
  );

  if (linkedIds.length === 0) return rows;

  const anggotaList = await prisma.tbl_siswa.findMany({
    where: { siswa_id: { in: linkedIds } },
    select: { siswa_id: true, siswa_nama: true, siswa_photo: true },
  });
  const anggotaMap = new Map(anggotaList.map((a) => [a.siswa_id, a]));

  return rows.map((r) => {
    if (!r.pengurus_siswa_id) return r;
    const anggota = anggotaMap.get(r.pengurus_siswa_id);
    if (!anggota) return r;
    return {
      ...r,
      pengurus_nama: anggota.siswa_nama || r.pengurus_nama,
      pengurus_foto: anggota.siswa_photo || null,
    };
  });
}

export async function getAnggotaOptions(): Promise<AnggotaOption[]> {
  const [anggotaList, kelasList] = await Promise.all([
    prisma.tbl_siswa.findMany({
      select: {
        siswa_id: true,
        siswa_nis: true,
        siswa_nama: true,
        siswa_photo: true,
        siswa_kelas_id: true,
      },
      orderBy: { siswa_nama: "asc" },
    }),
    prisma.tbl_kelas.findMany({
      select: { kelas_id: true, kelas_nama: true },
    }),
  ]);

  const kelasMap = new Map(kelasList.map((k) => [k.kelas_id, k.kelas_nama]));

  return anggotaList.map((a) => ({
    siswa_id: a.siswa_id,
    siswa_nis: a.siswa_nis,
    siswa_nama: a.siswa_nama,
    siswa_photo: a.siswa_photo,
    kelas_nama: a.siswa_kelas_id ? kelasMap.get(a.siswa_kelas_id) || null : null,
  }));
}
