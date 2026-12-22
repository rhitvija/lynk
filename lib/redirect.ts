import { NextResponse } from "next/server";
import { CODE_PATTERN } from "@/lib/links";
import { resolveAndTrackLink } from "@/lib/links-repository";

function redirectResponse(location: string, requestUrl: string): NextResponse {
  const response = NextResponse.redirect(new URL(location, requestUrl), 302);
  response.headers.set("Cache-Control", "no-store");
  return response;
}

export async function handleShortLinkRedirect(
  request: Request,
  code: string,
): Promise<NextResponse> {
  if (!CODE_PATTERN.test(code)) {
    return redirectResponse("/?link=missing", request.url);
  }

  try {
    const originalUrl = await resolveAndTrackLink(code);

    if (!originalUrl) {
      return redirectResponse("/?link=missing", request.url);
    }

    const response = NextResponse.redirect(originalUrl, 302);
    response.headers.set("Cache-Control", "no-store");
    return response;
  } catch (error) {
    console.error("Failed to resolve short link:", error);
    return redirectResponse("/?link=error", request.url);
  }
}
