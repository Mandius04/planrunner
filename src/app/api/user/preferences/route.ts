import { NextResponse } from "next/server";
import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";
import { getAiContext, upsertAiContext } from "@/lib/ai-context";

export async function GET() {
  const session = await getServerSession(authOptions);
  if (!session?.user?.id) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  const ctx = await getAiContext(session.user.id);
  let propFirmId: string | null = null;
  if (ctx?.preferences) {
    try {
      const p = JSON.parse(ctx.preferences) as { propFirmId?: string };
      propFirmId = p.propFirmId || null;
    } catch {}
  }
  return NextResponse.json({ propFirmId });
}

export async function PATCH(req: Request) {
  const session = await getServerSession(authOptions);
  if (!session?.user?.id) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  const body = await req.json().catch(() => ({}));
  const { propFirmId } = body;

  try {
    const ctx = await getAiContext(session.user.id);
    let prefs: Record<string, unknown> = {};
    if (ctx?.preferences) {
      try {
        prefs = JSON.parse(ctx.preferences) as Record<string, unknown>;
      } catch {}
    }
    prefs.propFirmId = propFirmId != null && propFirmId !== "" ? String(propFirmId) : undefined;
    if (!prefs.propFirmId) delete prefs.propFirmId;
    await upsertAiContext(session.user.id, { preferences: JSON.stringify(prefs) });
    return NextResponse.json({ propFirmId: prefs.propFirmId || null });
  } catch {
    return NextResponse.json({ error: "Failed to save" }, { status: 500 });
  }
}
