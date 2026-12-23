import { createClient } from "@/lib/supabase/server";
import { NextRequest, NextResponse } from "next/server";

const BACKEND_URL = process.env.NEXT_PUBLIC_CHAT_API_URL || "http://localhost:8000";

export const maxDuration = 300;

export async function POST(request: NextRequest) {
  try {
    const supabase = await createClient();
    const {
      data: { session },
    } = await supabase.auth.getSession();
    if (!session) {
      return NextResponse.json(
        { error: "Authentication required" },
        { status: 401 },
      );
    }

    // Re-stream the multipart body to FastAPI so the file never lands on disk.
    const form = await request.formData();

    const response = await fetch(`${BACKEND_URL}/api/cxr/analyze`, {
      method: "POST",
      headers: {
        Authorization: `Bearer ${session.access_token}`,
      },
      body: form,
    });

    if (!response.ok) {
      const error = await response
        .json()
        .catch(() => ({ detail: "Backend request failed" }));
      return NextResponse.json(
        { error: error.detail || error.message || "Chest X-ray analysis failed" },
        { status: response.status },
      );
    }
    const data = await response.json();
    return NextResponse.json(data);
  } catch (error) {
    console.error("CXR analyze proxy error:", error);
    return NextResponse.json(
      { error: error instanceof Error ? error.message : "Internal server error" },
      { status: 500 },
    );
  }
}
