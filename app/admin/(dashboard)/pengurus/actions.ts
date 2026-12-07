"use server";

import { prisma } from "@/lib/prisma";
import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { deleteFileLocal } from "@/lib/uploadHelper";
import { ensurePengurusTable } from "@/lib/pengurus";

async function parseForm(formData: FormData) {
  const kelompok = (formData.get("pengurus_kelompok") as string) || "kementrian";
  const rawSiswaId = Number(formData.get("pengurus_siswa_id"));
  const pengurus_siswa_id = rawSiswaId > 0 ? rawSiswaId : null;

  let pengurus_nama = ((formData.get("pengurus_nama") as string) || "").trim();
  let pengurus_foto = ((formData.get("pengurus_foto") as string) || "").trim() || null;

  if (pengurus_siswa_id) {
    const anggota = await prisma.tbl_siswa.findUnique({
      where: { siswa_id: pengurus_siswa_id },
      select: { siswa_nama: true, siswa_photo: true },
    });
    if (anggota) {
      pengurus_nama = anggota.siswa_nama || pengurus_nama;
      pengurus_foto = anggota.siswa_photo || null;
    }
  }

  return {
    pengurus_nama,
    pengurus_jabatan: ((formData.get("pengurus_jabatan") as string) || "").trim(),
    pengurus_kelompok: kelompok,
    pengurus_divisi:
      kelompok === "kementrian" ? ((formData.get("pengurus_divisi") as string) || "").trim() || null : null,
    pengurus_is_ketua: kelompok === "kementrian" && formData.get("pengurus_is_ketua") === "1" ? 1 : 0,
    pengurus_foto,
    pengurus_urutan: Number(formData.get("pengurus_urutan")) || 0,
    pengurus_siswa_id,
  };
}

async function deleteUnusedPengurusPhoto(fileName: string | null | undefined, wasLinkedToAnggota: boolean) {
  if (!fileName || wasLinkedToAnggota) return;
  const stillUsedByAnggota = await prisma.tbl_siswa.count({
    where: { siswa_photo: fileName },
  });
  if (stillUsedByAnggota > 0) return;

  const stillUsedByPengurus = await prisma.tbl_pengurus.count({
    where: { pengurus_foto: fileName },
  });
  if (stillUsedByPengurus > 0) return;

  await deleteFileLocal(fileName, "images");
}

function revalidateAll() {
  revalidatePath("/admin/pengurus");
  revalidatePath("/struktur");
}

export async function addPengurus(formData: FormData) {
  await ensurePengurusTable();
  const data = await parseForm(formData);
  await prisma.tbl_pengurus.create({ data });
  revalidateAll();
  redirect("/admin/pengurus");
}

export async function editPengurus(id: number, formData: FormData) {
  await ensurePengurusTable();
  const data = await parseForm(formData);
  const old = await prisma.tbl_pengurus.findUnique({ where: { pengurus_id: id } });

  await prisma.tbl_pengurus.update({ where: { pengurus_id: id }, data });

  if (old?.pengurus_foto && old.pengurus_foto !== data.pengurus_foto) {
    await deleteUnusedPengurusPhoto(old.pengurus_foto, Boolean(old.pengurus_siswa_id));
  }

  revalidateAll();
  redirect("/admin/pengurus");
}

export async function deletePengurus(id: number) {
  await ensurePengurusTable();
  const old = await prisma.tbl_pengurus.findUnique({ where: { pengurus_id: id } });
  await prisma.tbl_pengurus.delete({ where: { pengurus_id: id } });
  if (old?.pengurus_foto) {
    await deleteUnusedPengurusPhoto(old.pengurus_foto, Boolean(old.pengurus_siswa_id));
  }
  revalidateAll();
}
