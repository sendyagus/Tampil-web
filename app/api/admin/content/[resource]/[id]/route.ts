import type { NextRequest } from "next/server";
import {
  deleteResource,
  isAdminResource,
  jsonError,
  readJsonBody,
  requireAdmin,
  updateResource,
} from "../../_shared";

// PUT /api/admin/content/[resource]/[id]    -> ubah data
// DELETE /api/admin/content/[resource]/[id] -> hapus data
// resource: case-studies | units | lessons | materials

type RouteParams = { params: Promise<{ resource: string; id: string }> };

function unknownResource() {
  return jsonError(
    "Resource tidak dikenal. Gunakan salah satu dari: case-studies, units, lessons, materials.",
    404
  );
}

export async function PUT(req: NextRequest, { params }: RouteParams) {
  const { admin, response } = await requireAdmin();
  if (!admin) return response ?? jsonError("Sesi admin tidak ditemukan.", 401);

  const { resource, id } = await params;
  if (!isAdminResource(resource)) return unknownResource();
  if (!id) return jsonError("ID data wajib diisi.", 400);

  const body = await readJsonBody(req);
  if (!body) {
    return jsonError("Body permintaan harus berupa JSON yang valid.", 400);
  }

  return updateResource(resource, id, body);
}

export async function DELETE(_req: NextRequest, { params }: RouteParams) {
  const { admin, response } = await requireAdmin();
  if (!admin) return response ?? jsonError("Sesi admin tidak ditemukan.", 401);

  const { resource, id } = await params;
  if (!isAdminResource(resource)) return unknownResource();
  if (!id) return jsonError("ID data wajib diisi.", 400);

  return deleteResource(resource, id);
}
