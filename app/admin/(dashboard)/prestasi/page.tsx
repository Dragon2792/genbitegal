import { prisma } from "@/lib/prisma";
import type { Prisma } from "@prisma/client";
import Link from "next/link";
import { deletePrestasi } from "./actions";
import { Award, Edit2, PlusCircle, Search, Trophy } from "lucide-react";
import DeleteButton from "@/components/DeleteButton";
import { ensurePrestasiTable, TINGKAT_OPTIONS, type Prestasi } from "@/lib/prestasi";
import { getStorageUrl } from "@/lib/storageUrl";

export default async function PrestasiPage({
  searchParams,
}: {
  searchParams: Promise<{ q?: string; tingkat?: string; page?: string }>;
}) {
  await ensurePrestasiTable();
  const params = await searchParams;
  const q = params.q?.trim() || "";
  const tingkat = params.tingkat?.trim() || "";
  const page = Math.max(1, parseInt(params.page || "1") || 1);
  const perPage = 10;

  const where: Prisma.tbl_prestasiWhereInput = {};
  if (q) {
    where.OR = [
      { prestasi_judul: { contains: q } },
      { prestasi_peraih: { contains: q } },
      { prestasi_tahun: { contains: q } },
    ];
  }
  if (tingkat) {
    where.prestasi_tingkat = tingkat;
  }

  const [prestasiList, totalFiltered, totalAll] = await Promise.all([
    prisma.tbl_prestasi.findMany({
      where,
      orderBy: [{ prestasi_tahun: "desc" }, { prestasi_id: "desc" }],
      skip: (page - 1) * perPage,
      take: perPage,
    }) as Promise<Prestasi[]>,
    prisma.tbl_prestasi.count({ where }),
    prisma.tbl_prestasi.count(),
  ]);

  const totalPages = Math.ceil(totalFiltered / perPage);

  const buildQuery = (overrides: Record<string, string | number | undefined>) => {
    const merged: Record<string, string> = {};
    if (q) merged.q = q;
    if (tingkat) merged.tingkat = tingkat;
    for (const [k, v] of Object.entries(overrides)) {
      if (v === undefined || v === "") delete merged[k];
      else merged[k] = String(v);
    }
    const qs = new URLSearchParams(merged).toString();
    return `/admin/prestasi${qs ? `?${qs}` : ""}`;
  };

  return (
    <div className="bg-white rounded-xl shadow-sm border border-gray-100">
      <div className="px-6 py-5 border-b border-gray-100 flex flex-col sm:flex-row gap-4 justify-between items-start sm:items-center">
        <div>
          <h1 className="text-xl font-bold text-gray-800 flex items-center gap-2">
            <Trophy size={22} className="text-amber-500" />
            Manajemen Prestasi
          </h1>
          <p className="text-sm text-gray-500 mt-0.5">
            Total prestasi tercatat: <span className="font-semibold text-blue-600">{totalAll}</span> — jumlah ini otomatis ditampilkan pada statistik <b>Prestasi</b> di beranda utama.
          </p>
        </div>
        <Link
          href="/admin/prestasi/tambah"
          className="flex items-center gap-2 bg-blue-600 hover:bg-blue-700 text-white px-4 py-2 rounded-lg transition-colors text-sm font-semibold"
        >
          <PlusCircle size={16} />
          Tambah Prestasi
        </Link>
      </div>

      {/* Filter & Search */}
      <div className="px-6 py-4 border-b border-gray-50">
        <form method="GET" className="flex flex-wrap gap-2 items-center">
          <div className="relative flex-1 min-w-[220px] max-w-md">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" size={18} />
            <input
              type="text"
              name="q"
              defaultValue={q}
              placeholder="Cari judul prestasi, peraih, tahun..."
              className="w-full pl-10 pr-4 py-2 rounded-lg border border-gray-200 focus:outline-none focus:ring-2 focus:ring-blue-100 focus:border-blue-400 transition-all text-sm"
            />
          </div>
          <select
            name="tingkat"
            defaultValue={tingkat}
            className="px-3 py-2 rounded-lg border border-gray-200 focus:outline-none focus:ring-2 focus:ring-blue-100 focus:border-blue-400 text-sm bg-white"
          >
            <option value="">Semua Tingkat</option>
            {TINGKAT_OPTIONS.map((t) => (
              <option key={t} value={t}>{t}</option>
            ))}
          </select>
          <button
            type="submit"
            className="px-4 py-2 bg-gray-800 hover:bg-gray-900 text-white rounded-lg text-sm font-medium transition-colors"
          >
            Filter
          </button>
          {(q || tingkat) && (
            <Link
              href="/admin/prestasi"
              className="px-4 py-2 bg-gray-100 hover:bg-gray-200 text-gray-600 rounded-lg text-sm font-medium transition-colors"
            >
              Reset
            </Link>
          )}
        </form>
      </div>

      {/* Table */}
      <div className="overflow-x-auto">
        <table className="w-full text-sm text-left">
          <thead className="bg-gray-50 text-gray-600 font-semibold border-b border-gray-100">
            <tr>
              <th className="px-6 py-4 w-12">No</th>
              <th className="px-6 py-4 w-16">Foto</th>
              <th className="px-6 py-4">Judul Prestasi</th>
              <th className="px-6 py-4">Peraih / Tim</th>
              <th className="px-6 py-4">Tingkat</th>
              <th className="px-6 py-4">Tahun</th>
              <th className="px-6 py-4 text-center">Aksi</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-gray-100">
            {prestasiList.map((item, idx) => (
              <tr key={item.prestasi_id} className="hover:bg-gray-50 transition-colors">
                <td className="px-6 py-4 text-gray-500">{(page - 1) * perPage + idx + 1}</td>
                <td className="px-6 py-4">
                  <div className="w-11 h-11 rounded-lg overflow-hidden bg-amber-50 border border-amber-100 flex items-center justify-center">
                    {item.prestasi_foto ? (
                      // eslint-disable-next-line @next/next/no-img-element
                      <img
                        src={getStorageUrl(item.prestasi_foto)}
                        alt={item.prestasi_judul || "Prestasi"}
                        className="w-full h-full object-cover"
                      />
                    ) : (
                      <Award size={18} className="text-amber-500" />
                    )}
                  </div>
                </td>
                <td className="px-6 py-4">
                  <div className="font-medium text-gray-800">{item.prestasi_judul}</div>
                  {item.prestasi_deskripsi && (
                    <div className="text-xs text-gray-500 mt-0.5 line-clamp-1">{item.prestasi_deskripsi}</div>
                  )}
                </td>
                <td className="px-6 py-4 text-gray-600">{item.prestasi_peraih || "-"}</td>
                <td className="px-6 py-4">
                  <span className="inline-block px-2.5 py-1 rounded-full text-xs font-semibold bg-amber-50 text-amber-700 border border-amber-200">
                    {item.prestasi_tingkat || "-"}
                  </span>
                </td>
                <td className="px-6 py-4 text-gray-600 font-medium">{item.prestasi_tahun || "-"}</td>
                <td className="px-6 py-4">
                  <div className="flex justify-center gap-2">
                    <Link
                      href={`/admin/prestasi/edit/${item.prestasi_id}`}
                      className="p-1.5 text-blue-600 bg-blue-50 hover:bg-blue-100 rounded-md transition-colors"
                      title="Edit"
                    >
                      <Edit2 size={16} />
                    </Link>
                    <DeleteButton action={async () => {
                      "use server";
                      await deletePrestasi(item.prestasi_id);
                    }} />
                  </div>
                </td>
              </tr>
            ))}

            {prestasiList.length === 0 && (
              <tr>
                <td colSpan={7} className="px-6 py-12 text-center">
                  <div className="inline-flex items-center justify-center w-12 h-12 rounded-full bg-amber-50 mb-3">
                    <Trophy className="text-amber-400" size={24} />
                  </div>
                  <p className="text-gray-500 font-medium">
                    {q || tingkat
                      ? "Tidak ada prestasi yang sesuai filter."
                      : "Belum ada data prestasi. Klik '+ Tambah Prestasi' untuk mulai menambahkan."}
                  </p>
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </div>

      {totalPages > 1 && (
        <div className="px-6 py-4 border-t border-gray-100 flex items-center justify-between flex-wrap gap-2">
          <p className="text-sm text-gray-500">
            Menampilkan {(page - 1) * perPage + 1}–{Math.min(page * perPage, totalFiltered)} dari {totalFiltered} prestasi
          </p>
          <div className="flex gap-1">
            {page > 1 && (
              <Link
                href={buildQuery({ page: page - 1 })}
                className="px-3 py-1 border border-gray-200 rounded text-sm hover:bg-gray-50 text-gray-600"
              >
                Prev
              </Link>
            )}
            {Array.from({ length: totalPages }, (_, i) => i + 1).map((p) => (
              <Link
                key={p}
                href={buildQuery({ page: p })}
                className={`px-3 py-1 border rounded text-sm ${
                  p === page
                    ? "bg-blue-600 border-blue-600 text-white"
                    : "border-gray-200 hover:bg-gray-50 text-gray-600"
                }`}
              >
                {p}
              </Link>
            ))}
            {page < totalPages && (
              <Link
                href={buildQuery({ page: page + 1 })}
                className="px-3 py-1 border border-gray-200 rounded text-sm hover:bg-gray-50 text-gray-600"
              >
                Next
              </Link>
            )}
          </div>
        </div>
      )}
    </div>
  );
}
