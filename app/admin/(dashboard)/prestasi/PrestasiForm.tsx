"use client";

import { useState } from "react";
import Link from "next/link";
import { Award, Camera, Loader2, Trash2 } from "lucide-react";
import SubmitButton from "@/components/SubmitButton";
import { compressImage } from "@/lib/imageCompression";
import { getStorageUrl } from "@/lib/storageUrl";
import { TINGKAT_OPTIONS } from "@/lib/prestasi";

type Props = {
  action: (formData: FormData) => void | Promise<void>;
  initial?: {
    prestasi_judul?: string | null;
    prestasi_peraih?: string | null;
    prestasi_tingkat?: string | null;
    prestasi_tahun?: string | null;
    prestasi_deskripsi?: string | null;
    prestasi_foto?: string | null;
  };
};

const inputCls =
  "w-full px-4 py-2.5 rounded-lg border border-gray-200 focus:outline-none focus:ring-2 focus:ring-blue-100 focus:border-blue-400 transition-all";

export default function PrestasiForm({ action, initial = {} }: Props) {
  const [foto, setFoto] = useState(initial.prestasi_foto || "");
  const [uploading, setUploading] = useState(false);
  const [error, setError] = useState("");
  const currentYear = new Date().getFullYear().toString();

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
      setFoto(json.fileName);
    } catch (err: unknown) {
      setError(err instanceof Error ? err.message : "Upload gagal");
    } finally {
      setUploading(false);
      e.target.value = "";
    }
  }

  return (
    <form action={action} className="space-y-6 p-6">
      <input type="hidden" name="prestasi_foto" value={foto} />

      {/* Foto / Sertifikat (opsional) */}
      <div className="flex flex-col sm:flex-row items-center gap-6">
        <div className="w-28 h-28 rounded-xl overflow-hidden bg-amber-50 border-2 border-amber-100 shadow-sm flex items-center justify-center flex-shrink-0 relative">
          {foto ? (
            // eslint-disable-next-line @next/next/no-img-element
            <img src={getStorageUrl(foto)} alt="Foto prestasi" className="w-full h-full object-cover" />
          ) : (
            <Award size={40} className="text-amber-500" />
          )}
          {uploading && (
            <div className="absolute inset-0 bg-black/40 flex items-center justify-center">
              <Loader2 className="animate-spin text-white" size={28} />
            </div>
          )}
        </div>
        <div className="space-y-2 text-center sm:text-left">
          <div className="flex gap-2 justify-center sm:justify-start">
            <label className="inline-flex items-center gap-2 px-4 py-2 bg-blue-50 text-blue-700 hover:bg-blue-100 rounded-lg text-sm font-semibold cursor-pointer transition-colors">
              <Camera size={16} />
              {foto ? "Ganti Foto / Sertifikat" : "Upload Foto / Sertifikat (Opsional)"}
              <input type="file" accept="image/*" className="hidden" onChange={handleFile} disabled={uploading} />
            </label>
            {foto && (
              <button
                type="button"
                onClick={() => setFoto("")}
                className="inline-flex items-center gap-2 px-4 py-2 bg-red-50 text-red-600 hover:bg-red-100 rounded-lg text-sm font-semibold transition-colors"
              >
                <Trash2 size={16} /> Hapus
              </button>
            )}
          </div>
          <p className="text-xs text-gray-500">Opsional: foto dokumentasi piala/sertifikat. Otomatis dikompres sebelum diunggah.</p>
          {error && <p className="text-xs text-red-600">{error}</p>}
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        <div className="space-y-2 md:col-span-2">
          <label className="text-sm font-medium text-gray-700">Judul Prestasi / Penghargaan</label>
          <input
            type="text"
            name="prestasi_judul"
            required
            placeholder="cth: Juara 1 Lomba Karya Tulis Ilmiah Nasional"
            defaultValue={initial.prestasi_judul || ""}
            className={inputCls}
          />
        </div>

        <div className="space-y-2">
          <label className="text-sm font-medium text-gray-700">Nama Peraih / Tim / Komisariat</label>
          <input
            type="text"
            name="prestasi_peraih"
            placeholder="cth: Ahmad Fauzi / Tim GenBI UPS"
            defaultValue={initial.prestasi_peraih || ""}
            className={inputCls}
          />
        </div>

        <div className="grid grid-cols-2 gap-4">
          <div className="space-y-2">
            <label className="text-sm font-medium text-gray-700">Tingkat</label>
            <select
              name="prestasi_tingkat"
              defaultValue={initial.prestasi_tingkat || "Nasional"}
              className={inputCls}
            >
              {TINGKAT_OPTIONS.map((t) => (
                <option key={t} value={t}>{t}</option>
              ))}
            </select>
          </div>

          <div className="space-y-2">
            <label className="text-sm font-medium text-gray-700">Tahun</label>
            <input
              type="text"
              name="prestasi_tahun"
              maxLength={10}
              placeholder={currentYear}
              defaultValue={initial.prestasi_tahun || currentYear}
              className={inputCls}
            />
          </div>
        </div>

        <div className="space-y-2 md:col-span-2">
          <label className="text-sm font-medium text-gray-700">Deskripsi / Keterangan (Opsional)</label>
          <textarea
            name="prestasi_deskripsi"
            rows={3}
            placeholder="Penyelenggara, lokasi, atau keterangan singkat prestasi..."
            defaultValue={initial.prestasi_deskripsi || ""}
            className={inputCls}
          />
        </div>
      </div>

      <div className="pt-4 border-t border-gray-100 flex justify-end gap-3">
        <Link href="/admin/prestasi" className="px-6 py-2.5 border border-gray-200 rounded-lg text-gray-600 font-medium hover:bg-gray-50 transition-colors">
          Batal
        </Link>
        {uploading ? (
          <button type="button" disabled className="bg-blue-600 text-white font-bold py-2.5 px-8 rounded-lg opacity-70">Mengupload foto...</button>
        ) : (
          <SubmitButton text="Simpan Prestasi" loadingText="Menyimpan..." />
        )}
      </div>
    </form>
  );
}
