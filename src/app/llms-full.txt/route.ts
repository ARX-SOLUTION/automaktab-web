import { buildLlmsFullTxt } from "@/lib/llms";
import { getPlans } from "@/lib/plans";

export const dynamic = "force-static";

export async function GET() {
  return new Response(buildLlmsFullTxt(await getPlans()), {
    headers: { "Content-Type": "text/plain; charset=utf-8" },
  });
}
