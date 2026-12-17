import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { getCurrentUser, logAdmin } from "@/lib/auth";
import { VOLUNTEER_STATUS_LABEL } from "@/lib/utils";

export const dynamic = "force-dynamic";

function csvCell(value: unknown) {
  let s = value === null || value === undefined ? "" : String(value);
  if (/^[=+\-@\t\r]/.test(s)) s = `'${s}`;
  return `"${s.replace(/"/g, '""')}"`;
}

export async function GET(request: NextRequest) {
  const user = await getCurrentUser();
  if (!user) {
    return NextResponse.json({ error: "Tidak terautentikasi" }, { status: 401 });
  }

  const sp = request.nextUrl.searchParams;
  const q = sp.get("q")?.trim() ?? "";
  const status = sp.get("status")?.trim() ?? "";
  const validStatus = ["PENDING", "REVIEWING", "ACCEPTED", "REJECTED"].includes(status)
    ? (status as "PENDING" | "REVIEWING" | "ACCEPTED" | "REJECTED")
    : undefined;

  const where = {
    ...(validStatus ? { status: validStatus } : {}),
    ...(q
      ? {
          OR: [
            { fullName: { contains: q, mode: "insensitive" as const } },
            { email: { contains: q, mode: "insensitive" as const } },
            { whatsapp: { contains: q, mode: "insensitive" as const } },
          ],
        }
      : {}),
  };

  const rows = await prisma.volunteer.findMany({ where, orderBy: { createdAt: "desc" } });
  const header = [
    "Nama Lengkap",
    "Email",
    "WhatsApp",
    "Tanggal Lahir",
    "Alamat",
    "Pekerjaan",
    "Institusi",
    "Keahlian",
    "Minat",
    "Ketersediaan",
    "Motivasi",
    "Status",
    "Catatan Internal",
    "Tanggal Daftar",
  ];
  const lines = [header.map(csvCell).join(",")];
  for (const r of rows) {
    lines.push(
      [
        r.fullName,
        r.email,
        r.whatsapp,
        r.birthDate.toISOString().slice(0, 10),
        r.address,
        r.occupation,
        r.institution ?? "",
        r.skills,
        r.interests,
        r.availability,
        r.motivation,
        VOLUNTEER_STATUS_LABEL[r.status] ?? r.status,
        r.adminNotes ?? "",
        r.createdAt.toISOString(),
      ]
        .map(csvCell)
        .join(","),
    );
  }

  await logAdmin(user.id, "EXPORT", "Volunteer", null, { count: rows.length });
  const date = new Date().toISOString().slice(0, 10);
  // BOM agar karakter Indonesia terbaca benar di Excel
  const body = `\uFEFF${lines.join("\r\n")}`;

  return new NextResponse(body, {
    status: 200,
    headers: {
      "Content-Type": "text/csv; charset=utf-8",
      "Content-Disposition": `attachment; filename="relawan-${date}.csv"`,
      "Cache-Control": "no-store",
    },
  });
}
