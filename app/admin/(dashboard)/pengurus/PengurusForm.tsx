"use client";

import { useMemo, useState } from "react";
import Link from "next/link";
import { Camera, CheckCircle2, Link2, Loader2, Search, Trash2, Unlink, User, Users } from "lucide-react";
import SubmitButton from "@/components/SubmitButton";
import { compressImage } from "@/lib/imageCompression";
import { getStorageUrl } from "@/lib/storageUrl";
import type { AnggotaOption } from "@/lib/pengurus";

type Props = {
  action: (formData: FormData) => void | Promise<void>;
  kelompokOptions: readonly { value: string; label: string }[];
  divisiOptions: string[];
  anggotaOptions: AnggotaOption[];
  initial?: {
    pengurus_nama?: string | null;
    pengurus_jabatan?: string | null;
    pengurus_kelompok?: string | null;
    pengurus_divisi?: string | null;
    pengurus_is_ketua?: number;
    pengurus_foto?: string | null;
    pengurus_urutan?: number;
    pengurus_siswa_id?: number | null;
  };
};

const inputCls =
  "w-full px-4 py-2.5 rounded-lg border border-gray-200 focus:outline-none focus:ring-2 focus:ring-blue-100 focus:border-blue-400 transition-all";

export default function PengurusForm({
  action,
  kelompokOptions,
  divisiOptions,
  anggotaOptions,
  initial = {},
}: Props) {
  const isEditing = Boolean(initial.pengurus_nama || initial.pengurus_jabatan);
  const initialSiswaId = initial.pengurus_siswa_id || null;

  const [mode, setMode] = useState<"anggota" | "manual">(
    initialSiswaId ? "anggota" : isEditing ? "manual" : "anggota"
  );
  const [siswaId, setSiswaId] = useState<number | null>(initialSiswaId);
  const [pickerOpen, setPickerOpen] = useState<boolean>(!initialSiswaId);
  const [searchQuery, setSearchQuery] = useState("");
  const [kelompok, setKelompok] = useState(initial.pengurus_kelompok || "kementrian");
  const [manualNama, setManualNama] = useState(initial.pengurus_nama || "");
  const [manualFoto, setManualFoto] = useState(initial.pengurus_foto || "");
  const [uploading, setUploading] = useState(false);
  const [error, setError] = useState("");

  const selectedAnggota = useMemo(
    () => (siswaId ? anggotaOptions.find((a) => a.siswa_id === siswaId) || null : null),
    [siswaId, anggotaOptions]
  );

  const filteredAnggota = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    if (!q) return anggotaOptions.slice(0, 40);
    return anggotaOptions
      .filter((a) => {
        const nama = (a.siswa_nama || "").toLowerCase();
        const nis = (a.siswa_nis || "").toLowerCase();
        const kelas = (a.kelas_nama || "").toLowerCase();
        return nama.includes(q) || nis.includes(q) || kelas.includes(q);
      })
      .slice(0, 50);
  }, [searchQuery, anggotaOptions]);

  function handleSelectAnggota(anggota: AnggotaOption) {
    setSiswaId(anggota.siswa_id);
    setManualNama(anggota.siswa_nama || "");
    setManualFoto(anggota.siswa_photo || "");
    setPickerOpen(false);
    setError("");
  }

  function handleSwitchMode(nextMode: "anggota" | "manual") {
    setMode(nextMode);
    setError("");
    if (nextMode === "manual") {
      setSiswaId(null);
    } else {
      if (!siswaId) {
        setPickerOpen(true);
      }
    }
  }

  async function handleFile(e: React.ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0];
    if (!file) return;
    if (!file.type.startsWith("image/")) {
      setError("File harus berupa gambar.");
      return;
    }
    setError("");
    setUploading(true);
    try {
      const compressed = await compressImage(file);
      const fd = new FormData();
      fd.append("file", new File([compressed], file.name, { type: compressed.type || file.type }));
      fd.append("type", "images");
      const res = await fetch("/api/upload", { method: "POST", body: fd });
      const json = await res.json();
      if (!res.ok) throw new Error(json.error || "Upload gagal");
      setManualFoto(json.fileName);
    } catch (err: unknown) {
      setError(err instanceof Error ? err.message : "Upload gagal");
    } finally {
      setUploading(false);
      e.target.value = "";
    }
  }

  const effectiveNama = mode === "anggota" ? selectedAnggota?.siswa_nama || "" : manualNama;
  const effectiveFoto = mode === "anggota" ? selectedAnggota?.siswa_photo || "" : manualFoto;
  const cannotSubmitAnggota = mode === "anggota" && !selectedAnggota;

  return (
    <form action={action} className="space-y-6 p-6">
      <input type="hidden" name="pengurus_siswa_id" value={mode === "anggota" && siswaId ? String(siswaId) : ""} />
      <input type="hidden" name="pengurus_foto" value={effectiveFoto} />
      {mode === "anggota" && <input type="hidden" name="pengurus_nama" value={effectiveNama} />}

      {/* Sumber Data Pengurus */}
      <div className="rounded-xl border border-blue-100 bg-blue-50/40 p-4 space-y-4">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div>
            <p className="text-sm font-bold text-gray-800 flex items-center gap-2">
              <Users size={16} className="text-blue-600" />
              Sumber Data &amp; Foto Pengurus
            </p>
            <p className="text-xs text-gray-500 mt-0.5">
              Pilih dari Data Anggota agar nama dan foto tersinkron otomatis, atau input manual.
            </p>
          </div>
          <div className="inline-flex rounded-lg bg-white p-1 border border-gray-200 self-start">
            <button
              type="button"
              onClick={() => handleSwitchMode("anggota")}
              className={`px-3 py-1.5 rounded-md text-xs font-semibold transition-colors flex items-center gap-1.5 ${
                mode === "anggota" ? "bg-blue-600 text-white" : "text-gray-600 hover:bg-gray-50"
              }`}
            >
              <Link2 size={14} /> Pilih Anggota
            </button>
            <button
              type="button"
              onClick={() => handleSwitchMode("manual")}
              className={`px-3 py-1.5 rounded-md text-xs font-semibold transition-colors flex items-center gap-1.5 ${
                mode === "manual" ? "bg-blue-600 text-white" : "text-gray-600 hover:bg-gray-50"
              }`}
            >
              <Unlink size={14} /> Input Manual
            </button>
          </div>
        </div>

        {mode === "anggota" ? (
          <div className="space-y-3">
            {selectedAnggota && (
              <div className="bg-white rounded-xl border border-emerald-200 p-4 flex flex-col sm:flex-row items-center gap-4">
                <div className="w-20 h-20 rounded-full overflow-hidden bg-gray-100 border-2 border-emerald-100 shadow-sm flex items-center justify-center flex-shrink-0">
                  {selectedAnggota.siswa_photo ? (
                    // eslint-disable-next-line @next/next/no-img-element
                    <img
                      src={getStorageUrl(selectedAnggota.siswa_photo)}
                      alt={selectedAnggota.siswa_nama || ""}
                      className="w-full h-full object-cover"
                    />
                  ) : (
                    <User size={30} className="text-gray-400" />
                  )}
                </div>
                <div className="flex-1 text-center sm:text-left min-w-0">
                  <div className="inline-flex items-center gap-1 text-[11px] font-semibold text-emerald-700 bg-emerald-50 border border-emerald-200 px-2 py-0.5 rounded-full mb-1">
                    <CheckCircle2 size={12} /> Terhubung ke Data Anggota (Sinkron Otomatis)
                  </div>
                  <p className="font-bold text-gray-800 truncate">{selectedAnggota.siswa_nama}</p>
                  <p className="text-xs text-gray-500 mt-0.5">
                    {selectedAnggota.kelas_nama || "Tanpa Komisariat"}
                    {selectedAnggota.siswa_nis ? ` · ${selectedAnggota.siswa_nis}` : ""}
                  </p>
                  {!selectedAnggota.siswa_photo && (
                    <p className="text-[11px] text-amber-600 mt-1">
                      Anggota ini belum punya foto. Anda bisa menambahkan fotonya di menu Data Anggota.
                    </p>
                  )}
                </div>
                <button
                  type="button"
                  onClick={() => setPickerOpen(!pickerOpen)}
                  className="px-3.5 py-2 rounded-lg bg-blue-50 hover:bg-blue-100 text-blue-700 text-xs font-semibold transition-colors flex-shrink-0"
                >
                  {pickerOpen ? "Tutup Pencarian" : "Ganti Anggota"}
                </button>
              </div>
            )}

            {pickerOpen && (
              <div className="bg-white rounded-xl border border-gray-200 p-3 space-y-3">
                <div className="relative">
                  <Search size={16} className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" />
                  <input
                    type="text"
                    value={searchQuery}
                    onChange={(e) => setSearchQuery(e.target.value)}
                    placeholder="Cari nama, NIM/NPM, atau komisariat anggota..."
                    className="w-full pl-9 pr-4 py-2 rounded-lg border border-gray-200 text-sm focus:outline-none focus:ring-2 focus:ring-blue-100 focus:border-blue-400"
                  />
                </div>

                <div className="max-h-64 overflow-y-auto divide-y divide-gray-100 border border-gray-100 rounded-lg">
                  {filteredAnggota.map((anggota) => {
                    const isSelected = anggota.siswa_id === siswaId;
                    return (
                      <button
                        key={anggota.siswa_id}
                        type="button"
                        onClick={() => handleSelectAnggota(anggota)}
                        className={`w-full flex items-center gap-3 px-3 py-2.5 text-left transition-colors ${
                          isSelected ? "bg-blue-50" : "hover:bg-gray-50"
                        }`}
                      >
                        <div className="w-10 h-10 rounded-full overflow-hidden bg-gray-100 border border-gray-200 flex items-center justify-center flex-shrink-0">
                          {anggota.siswa_photo ? (
                            // eslint-disable-next-line @next/next/no-img-element
                            <img
                              src={getStorageUrl(anggota.siswa_photo)}
                              alt={anggota.siswa_nama || ""}
                              className="w-full h-full object-cover"
                            />
                          ) : (
                            <User size={16} className="text-gray-400" />
                          )}
                        </div>
                        <div className="flex-1 min-w-0">
                          <p className="text-sm font-semibold text-gray-800 truncate">{anggota.siswa_nama}</p>
                          <p className="text-xs text-gray-500 truncate">
                            {anggota.kelas_nama || "Tanpa Komisariat"}
                            {anggota.siswa_nis ? ` · ${anggota.siswa_nis}` : ""}
                          </p>
                        </div>
                        <span
                          className={`text-xs font-semibold px-2.5 py-1 rounded-md flex-shrink-0 ${
                            isSelected ? "bg-blue-600 text-white" : "bg-gray-100 text-gray-600"
                          }`}
                        >
                          {isSelected ? "Dipilih" : "Pilih"}
                        </span>
                      </button>
                    );
                  })}

                  {filteredAnggota.length === 0 && (
                    <div className="p-6 text-center text-sm text-gray-500">
                      {anggotaOptions.length === 0
                        ? "Belum ada Data Anggota. Gunakan tab Input Manual atau tambahkan anggota dulu."
                        : `Tidak ada anggota dengan kata kunci "${searchQuery}".`}
                    </div>
                  )}
                </div>

                {anggotaOptions.length > 40 && !searchQuery.trim() && (
                  <p className="text-[11px] text-gray-400">
                    Menampilkan 40 anggota pertama dari {anggotaOptions.length}. Ketik nama/komisariat untuk mencari anggota lain.
                  </p>
                )}
              </div>
            )}
          </div>
        ) : (
          /* Foto Manual */
          <div className="bg-white rounded-xl border border-gray-200 p-4 flex flex-col sm:flex-row items-center gap-6">
            <div className="w-24 h-24 rounded-full overflow-hidden bg-gray-100 border-4 border-white shadow-md flex items-center justify-center flex-shrink-0 relative">
              {manualFoto ? (
                // eslint-disable-next-line @next/next/no-img-element
                <img src={getStorageUrl(manualFoto)} alt="Foto pengurus" className="w-full h-full object-cover" />
              ) : (
                <User size={36} className="text-gray-400" />
              )}
              {uploading && (
                <div className="absolute inset-0 bg-black/40 flex items-center justify-center">
                  <Loader2 className="animate-spin text-white" size={26} />
                </div>
              )}
            </div>
            <div className="space-y-2 text-center sm:text-left">
              <div className="flex gap-2 justify-center sm:justify-start">
                <label className="inline-flex items-center gap-2 px-4 py-2 bg-blue-50 text-blue-700 hover:bg-blue-100 rounded-lg text-sm font-semibold cursor-pointer transition-colors">
                  <Camera size={16} />
                  {manualFoto ? "Ganti Foto" : "Upload Foto"}
                  <input type="file" accept="image/*" className="hidden" onChange={handleFile} disabled={uploading} />
                </label>
                {manualFoto && (
                  <button
                    type="button"
                    onClick={() => setManualFoto("")}
                    className="inline-flex items-center gap-2 px-4 py-2 bg-red-50 text-red-600 hover:bg-red-100 rounded-lg text-sm font-semibold transition-colors"
                  >
                    <Trash2 size={16} /> Hapus
                  </button>
                )}
              </div>
              <p className="text-xs text-gray-500">Mode manual: foto tidak terhubung dengan Data Anggota.</p>
              {error && <p className="text-xs text-red-600">{error}</p>}
            </div>
          </div>
        )}
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        {mode === "manual" && (
          <div className="space-y-2">
            <label className="text-sm font-medium text-gray-700">Nama Lengkap</label>
            <input
              type="text"
              name="pengurus_nama"
              required
              value={manualNama}
              onChange={(e) => setManualNama(e.target.value)}
              className={inputCls}
            />
          </div>
        )}

        <div className="space-y-2">
          <label className="text-sm font-medium text-gray-700">Kelompok</label>
          <select name="pengurus_kelompok" value={kelompok} onChange={(e) => setKelompok(e.target.value)} className={inputCls}>
            {kelompokOptions.map((o) => (
              <option key={o.value} value={o.value}>{o.label}</option>
            ))}
          </select>
        </div>

        {kelompok === "kementrian" && (
          <>
            <div className="space-y-2">
              <label className="text-sm font-medium text-gray-700">Kementrian</label>
              <input
                type="text"
                name="pengurus_divisi"
                list="divisi-list"
                required
                defaultValue={initial.pengurus_divisi || divisiOptions[0]}
                className={inputCls}
              />
              <datalist id="divisi-list">
                {divisiOptions.map((d) => <option key={d} value={d} />)}
              </datalist>
              <p className="text-xs text-gray-500">Pilih yang ada atau ketik nama kementrian baru.</p>
            </div>
            <div className="space-y-2">
              <label className="text-sm font-medium text-gray-700">Posisi</label>
              <label className="flex items-center gap-3 px-4 py-2.5 rounded-lg border border-gray-200 cursor-pointer">
                <input type="checkbox" name="pengurus_is_ketua" value="1" defaultChecked={initial.pengurus_is_ketua === 1} className="w-4 h-4" />
                <span className="text-sm text-gray-700">Jadikan <b>Mentri</b> (kepala kementrian)</span>
              </label>
            </div>
          </>
        )}

        <div className="space-y-2">
          <label className="text-sm font-medium text-gray-700">
            {kelompok === "komisariat" ? "Nama Komisariat" : "Jabatan"}
          </label>
          <input
            type="text"
            name="pengurus_jabatan"
            required
            placeholder={
              kelompok === "komisariat" ? "cth: Komisariat UPS" : kelompok === "kementrian" ? "cth: S.A Website" : kelompok === "dewan" ? "Dewan Pengawas" : "Presiden GenBI Tegal"
            }
            defaultValue={initial.pengurus_jabatan || ""}
            className={inputCls}
          />
        </div>

        <div className="space-y-2">
          <label className="text-sm font-medium text-gray-700">Urutan Tampil</label>
          <input type="number" name="pengurus_urutan" defaultValue={initial.pengurus_urutan ?? 0} className={inputCls} />
        </div>
      </div>

      <div className="pt-4 border-t border-gray-100 flex justify-end gap-3">
        <Link href="/admin/pengurus" className="px-6 py-2.5 border border-gray-200 rounded-lg text-gray-600 font-medium hover:bg-gray-50 transition-colors">
          Batal
        </Link>
        {uploading ? (
          <button type="button" disabled className="bg-blue-600 text-white font-bold py-2.5 px-8 rounded-lg opacity-70">Mengupload foto...</button>
        ) : cannotSubmitAnggota ? (
          <button type="button" disabled className="bg-gray-300 text-gray-500 font-bold py-2.5 px-8 rounded-lg cursor-not-allowed">
            Pilih Anggota Terlebih Dahulu
          </button>
        ) : (
          <SubmitButton text="Simpan" loadingText="Menyimpan..." />
        )}
      </div>
    </form>
  );
}
