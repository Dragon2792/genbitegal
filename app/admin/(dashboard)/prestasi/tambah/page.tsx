import Link from "next/link";
import { ChevronRight } from "lucide-react";
import { addPrestasi } from "../actions";
import PrestasiForm from "../PrestasiForm";

export default function TambahPrestasiPage() {
  return (
    <div className="max-w-3xl">
      <div className="mb-6">
        <h1 className="text-xl font-bold text-gray-800">Manajemen Prestasi</h1>
        <div className="flex items-center gap-2 mt-2 text-sm">
          <Link href="/admin/prestasi" className="hover:text-blue-600">Prestasi</Link>
          <ChevronRight size={14} className="text-gray-400" />
          <span className="text-gray-700">Tambah</span>
        </div>
      </div>

      <div className="bg-white rounded-xl shadow-sm border border-gray-100">
        <div className="px-6 py-5 border-b border-gray-100">
          <h2 className="text-lg font-bold text-gray-800">Tambah Data Prestasi</h2>
        </div>
        <PrestasiForm action={addPrestasi} />
      </div>
    </div>
  );
}
