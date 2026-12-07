import Link from "next/link";
import { redirect } from "next/navigation";
import { ChevronRight } from "lucide-react";
import { prisma } from "@/lib/prisma";
import { ensurePrestasiTable, type Prestasi } from "@/lib/prestasi";
import { editPrestasi } from "../../actions";
import PrestasiForm from "../../PrestasiForm";

export default async function EditPrestasiPage({ params }: { params: Promise<{ id: string }> }) {
  await ensurePrestasiTable();
  const { id: idStr } = await params;
  const id = parseInt(idStr);
  if (isNaN(id)) redirect("/admin/prestasi");

  const prestasi = (await prisma.tbl_prestasi.findUnique({
    where: { prestasi_id: id },
  })) as Prestasi | null;

  if (!prestasi) redirect("/admin/prestasi");

  return (
    <div className="max-w-3xl">
      <div className="mb-6">
        <h1 className="text-xl font-bold text-gray-800">Manajemen Prestasi</h1>
        <div className="flex items-center gap-2 mt-2 text-sm">
          <Link href="/admin/prestasi" className="hover:text-blue-600">Prestasi</Link>
          <ChevronRight size={14} className="text-gray-400" />
          <span className="text-gray-700">Edit</span>
        </div>
      </div>

      <div className="bg-white rounded-xl shadow-sm border border-gray-100">
        <div className="px-6 py-5 border-b border-gray-100">
          <h2 className="text-lg font-bold text-gray-800">Edit Data Prestasi</h2>
        </div>
        <PrestasiForm
          action={editPrestasi.bind(null, id)}
          initial={prestasi}
        />
      </div>
    </div>
  );
}
