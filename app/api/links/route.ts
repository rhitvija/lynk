import { getRequestUser } from "@/lib/api-auth";
import {
  CODE_PATTERN,
  MAX_URL_LENGTH,
  normalizeHttpUrl,
  type LinkField,
} from "@/lib/links";
import {
  LinkConflictError,
  createLinkForUser,
  deleteAllLinksForUser,
  listLinksForUser,
} from "@/lib/links-repository";

const NO_STORE_HEADERS = { "Cache-Control": "no-store" };

function jsonError(message: string, status: number, field?: LinkField) {
  return Response.json(
    field ? { error: message, field } : { error: message },
    { status, headers: NO_STORE_HEADERS },
  );
}

export async function GET(request: Request) {
  try {
    const user = await getRequestUser(request);

    if (!user) {
      return jsonError("Sign in to manage your links.", 401);
    }

    const links = await listLinksForUser(user.id);

    return Response.json({ links }, { headers: NO_STORE_HEADERS });
  } catch (error) {
    console.error("Failed to load links:", error);
    return jsonError("Couldn't load your links. Please try again.", 500);
  }
}

export async function POST(request: Request) {
  try {
    const user = await getRequestUser(request);

    if (!user) {
      return jsonError("Sign in to create links.", 401);
    }

    let body: unknown;

    try {
      body = await request.json();
    } catch {
      return jsonError("Invalid request body.", 400);
    }

    if (!body || typeof body !== "object") {
      return jsonError("Invalid request body.", 400);
    }

    const { url, customCode } = body as {
      url?: unknown;
      customCode?: unknown;
    };

    if (typeof url !== "string" || !url.trim()) {
      return jsonError("Please enter a valid URL.", 400, "url");
    }

    if (url.trim().length > MAX_URL_LENGTH) {
      return jsonError(
        "That URL is too long. Keep it under 4,096 characters.",
        400,
        "url",
      );
    }

    const originalUrl = normalizeHttpUrl(url);

    if (!originalUrl) {
      return jsonError("Please enter a valid URL.", 400, "url");
    }

    let requestedCode: string | undefined;

    if (customCode !== undefined && customCode !== null) {
      if (typeof customCode !== "string") {
        return jsonError(
          "Use only letters, numbers, hyphens and underscores.",
          400,
          "customCode",
        );
      }

      const trimmedCode = customCode.trim();

      if (trimmedCode) {
        if (!CODE_PATTERN.test(trimmedCode)) {
          return jsonError(
            "Use only letters, numbers, hyphens and underscores.",
            400,
            "customCode",
          );
        }

        requestedCode = trimmedCode;
      }
    }

    try {
      const link = await createLinkForUser(
        user.id,
        originalUrl,
        requestedCode,
      );

      return Response.json(
        { link },
        { status: 201, headers: NO_STORE_HEADERS },
      );
    } catch (error) {
      if (error instanceof LinkConflictError) {
        return jsonError(error.message, 409, "customCode");
      }

      throw error;
    }
  } catch (error) {
    console.error("Failed to create link:", error);
    return jsonError("Couldn't create your link. Please try again.", 500);
  }
}

export async function DELETE(request: Request) {
  try {
    const user = await getRequestUser(request);

    if (!user) {
      return jsonError("Sign in to manage your links.", 401);
    }

    const deleted = await deleteAllLinksForUser(user.id);

    return Response.json({ deleted }, { headers: NO_STORE_HEADERS });
  } catch (error) {
    console.error("Failed to clear links:", error);
    return jsonError("Couldn't clear your links. Please try again.", 500);
  }
}
