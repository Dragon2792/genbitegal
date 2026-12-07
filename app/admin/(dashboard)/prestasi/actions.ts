"use server";

import { prisma } from "@/lib/prisma";
import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { deleteFileLocal } from "@/lib/uploadHelper";
import { ensurePrestasiTable } from "@/lib/prestasi";

function parseForm(formData: FormData) {
  return {
    prestasi_judul: ((formData.get("prestasi_judul") as string) || "").trim(),
    prestasi_peraih: ((formData.get("prestasi_peraih") as string) || "").trim() || null,
    prestasi_tingkat: ((formData.get("prestasi_tingkat") as string) || "").trim() || null,
    prestasi_tahun: ((formData.get("prestasi_tahun") as string) || "").trim() || null,
    prestasi_deskripsi: ((formData.get("prestasi_deskripsi") as string) || "").trim() || null,
    prestasi_foto: ((formData.get("prestasi_foto") as string) || "").trim() || null,
  };
}

function revalidateAll() {
  revalidatePath("/admin/prestasi");
  revalidatePath("/admin/dashboard");
  revalidatePath("/");
}

export async function addPrestasi(formData: FormData) {
  await ensurePrestasiTable();
  await prisma.tbl_prestasi.create({
    data: {
      ...parseForm(formData),
      prestasi_tanggal: new Date(),
    },
  });
  revalidateAll();
  redirect("/admin/prestasi");
}

export async function editPrestasi(id: number, formData: FormData) {
  await ensurePrestasiTable();
  const data = parseForm(formData);
  const old = await prisma.tbl_prestasi.findUnique({ where: { prestasi_id: id } });

  await prisma.tbl_prestasi.update({
    where: { prestasi_id: id },
    data,
  });

  if (old?.prestasi_foto && old.prestasi_foto !== data.prestasi_foto) {
    await deleteFileLocal(old.prestasi_foto, "images");
  }

  revalidateAll();
  redirect("/admin/prestasi");
}

export async function deletePrestasi(id: number) {
  await ensurePrestasiTable();
  const old = await prisma.tbl_prestasi.findUnique({ where: { prestasi_id: id } });
  await prisma.tbl_prestasi.delete({ where: { prestasi_id: id } });

  if (old?.prestasi_foto) {
    await deleteFileLocal(old.prestasi_foto, "images");
  }

  revalidateAll();
}
