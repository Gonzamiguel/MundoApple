import { NextResponse } from "next/server";

import { readAdminSession } from "@/server/session";

export const runtime = "nodejs";

function cellText(cell: unknown) {
  if (cell == null) return "";
  if (typeof cell === "string" || typeof cell === "number" || typeof cell === "boolean") return String(cell);
  if (typeof cell === "object" && cell && "text" in cell && cell.text) return String(cell.text);
  if (typeof cell === "object" && cell && "result" in cell && cell.result != null) return String(cell.result);
  return "";
}

export async function POST(request: Request) {
  const session = await readAdminSession();
  if (!session) return NextResponse.json({ message: "No autorizado." }, { status: 401 });

  const form = await request.formData();
  const file = form.get("file");
  if (!(file instanceof File)) return NextResponse.json({ message: "Elegí un archivo." }, { status: 400 });
  if (file.size > 5 * 1024 * 1024) return NextResponse.json({ message: "El archivo supera 5 MB." }, { status: 400 });

  const ExcelJS = await import("exceljs");
  const workbook = new ExcelJS.Workbook();
  const buffer = Buffer.from(await file.arrayBuffer());
  await workbook.xlsx.load(buffer as never);
  const sheet = workbook.worksheets[0];
  if (!sheet) return NextResponse.json({ message: "El Excel no tiene una hoja." }, { status: 400 });

  const lines: string[] = [];
  sheet.eachRow((row) => {
    const values = Array.isArray(row.values) ? row.values.slice(1) : [];
    lines.push(values.map((cell) => cellText(cell).replaceAll(";", ",")).join(";"));
  });

  return NextResponse.json({ csv: lines.join("\n") });
}
