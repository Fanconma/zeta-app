import { NextResponse } from "next/server";
import fs from "fs/promises";
import path from "path";

const UPLOAD_DIR = "/tmp/zeta-uploads";
const SAFE_NAME_RE = /^[0-9]+-[a-f0-9]{16}\.(png|jpg|webp|gif)$/;

const EXT_TO_MIME: Record<string, string> = {
  png: "image/png",
  jpg: "image/jpeg",
  webp: "image/webp",
  gif: "image/gif",
};

export async function GET(
  _request: Request,
  context: { params: Promise<{ name: string }> }
) {
  try {
    const { name } = await context.params;
    if (!SAFE_NAME_RE.test(name)) {
      return NextResponse.json({ error: "Invalid filename" }, { status: 400 });
    }

    const fullPath = path.join(UPLOAD_DIR, name);
    const data = await fs.readFile(fullPath);
    const ext = name.split(".").pop() || "png";

    return new NextResponse(data, {
      status: 200,
      headers: {
        "Content-Type": EXT_TO_MIME[ext] || "application/octet-stream",
        "Cache-Control": "public, max-age=31536000, immutable",
      },
    });
  } catch {
    return NextResponse.json({ error: "Image not found" }, { status: 404 });
  }
}
