import { getRequestUser } from "@/lib/api-auth";
import { CODE_PATTERN } from "@/lib/links";
import { deleteLinkForUser, getLinkForUser } from "@/lib/links-repository";

const NO_STORE_HEADERS = { "Cache-Control": "no-store" };

function jsonError(message: string, status: number) {
  return Response.json(
    { error: message },
    { status, headers: NO_STORE_HEADERS },
  );
}

type RouteContext = {
  params: Promise<{ code: string }>;
};

export async function GET(request: Request, { params }: RouteContext) {
  try {
    const user = await getRequestUser(request);

    if (!user) {
      return jsonError("Sign in to view link analytics.", 401);
    }

    const { code } = await params;

    if (!CODE_PATTERN.test(code)) {
      return jsonError("Link not found.", 404);
    }

    const link = await getLinkForUser(user.id, code);

    if (!link) {
      return jsonError("Link not found.", 404);
    }

    return Response.json({ link }, { headers: NO_STORE_HEADERS });
  } catch (error) {
    console.error("Failed to load link analytics:", error);
    return jsonError("Couldn't load that link. Please try again.", 500);
  }
}

export async function DELETE(request: Request, { params }: RouteContext) {
  try {
    const user = await getRequestUser(request);

    if (!user) {
      return jsonError("Sign in to manage your links.", 401);
    }

    const { code } = await params;

    if (!CODE_PATTERN.test(code)) {
      return jsonError("Link not found.", 404);
    }

    const deleted = await deleteLinkForUser(user.id, code);

    if (!deleted) {
      return jsonError("Link not found.", 404);
    }

    return Response.json({ deleted: true }, { headers: NO_STORE_HEADERS });
  } catch (error) {
    console.error("Failed to delete link:", error);
    return jsonError("Couldn't delete that link. Please try again.", 500);
  }
}
