import { handleShortLinkRedirect } from "@/lib/redirect";

export async function GET(
  request: Request,
  { params }: { params: Promise<{ code: string }> },
) {
  const { code } = await params;
  return handleShortLinkRedirect(request, code);
}
