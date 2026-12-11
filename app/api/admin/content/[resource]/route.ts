import type { NextRequest } from "next/server";
import {
  createResource,
  isAdminResource,
  jsonError,
  readJsonBody,
  requireAdmin,
} from "../_shared";

// POST /api/admin/content/[resource]
// resource: case-studies | units | lessons | materials
export async function POST(
  req: NextRequest,
  { params }: { params: Promise<{ resource: string }> }
) {
  const { admin, response } = await requireAdmin();
  if (!admin) return response ?? jsonError("Sesi admin tidak ditemukan.", 401);

  const { resource } = await params;
  if (!isAdminResource(resource)) {
    return jsonError(
      "Resource tidak dikenal. Gunakan salah satu dari: case-studies, units, lessons, materials.",
      404
    );
  }

  const body = await readJsonBody(req);
  if (!body) {
    return jsonError("Body permintaan harus berupa JSON yang valid.", 400);
  }

  return createResource(resource, body, admin.id);
}
