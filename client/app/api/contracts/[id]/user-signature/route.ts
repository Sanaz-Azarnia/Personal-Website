import { NextRequest, NextResponse } from "next/server";
import { getAccessToken } from "@/lib/auth";

export async function GET(req: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const token = await getAccessToken();
  
  const res = await fetch(`${process.env.BACKEND_URL}/api/contracts/${id}/user-signature`, {
    headers: {
      ...(token && { Authorization: `Bearer ${token}` }),
    },
  });

  if (!res.ok) {
    const errorMessage = await res.text().catch(() => "File not found");
    return NextResponse.json({ error: errorMessage }, { status: res.status });
  }

  const buffer = await res.arrayBuffer();
  const contentType = res.headers.get("content-type") || "image/png";
  const extension = contentType.includes("jpeg") || contentType.includes("jpg") ? "jpg" : 
                    contentType.includes("webp") ? "webp" : "png";
  
  return new NextResponse(buffer, {
    headers: {
      "Content-Type": contentType,
      "Content-Disposition": `attachment; filename="user-signature_${id}.${extension}"`,
    },
  });
}