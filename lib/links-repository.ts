import { randomInt } from "node:crypto";
import { and, desc, eq, sql } from "drizzle-orm";
import { links, type LinkRow } from "@/db/schema";
import { getDb } from "@/lib/db";
import { CODE_PATTERN, type ShortLink } from "@/lib/links";

const CODE_CHARACTERS = "abcdefghjkmnpqrstuvwxyz23456789";
const AUTO_CODE_LENGTH = 7;
const MAX_AUTO_CODE_ATTEMPTS = 8;

export class LinkConflictError extends Error {
  constructor() {
    super("This custom ending is already taken.");
    this.name = "LinkConflictError";
  }
}

function generateCode(): string {
  let code = "";

  for (let index = 0; index < AUTO_CODE_LENGTH; index++) {
    code += CODE_CHARACTERS[randomInt(CODE_CHARACTERS.length)];
  }

  return code;
}

function mapLinkRow(row: LinkRow): ShortLink {
  return {
    id: row.id,
    code: row.shortCode,
    original: row.originalUrl,
    clicks: row.clicks,
    createdAt: row.createdAt.toISOString(),
    lastClicked: row.lastClicked ? row.lastClicked.toISOString() : null,
  };
}

export async function listLinksForUser(userId: string): Promise<ShortLink[]> {
  const rows = await getDb()
    .select()
    .from(links)
    .where(eq(links.userId, userId))
    .orderBy(desc(links.createdAt), links.shortCode);

  return rows.map(mapLinkRow);
}

export async function getLinkForUser(
  userId: string,
  code: string,
): Promise<ShortLink | null> {
  if (!CODE_PATTERN.test(code)) return null;

  const normalizedCode = code.toLowerCase();

  const rows = await getDb()
    .select()
    .from(links)
    .where(
      and(
        eq(links.userId, userId),
        sql`lower(${links.shortCode}) = ${normalizedCode}`,
      ),
    )
    .limit(1);

  const row = rows[0];
  return row ? mapLinkRow(row) : null;
}

export async function createLinkForUser(
  userId: string,
  originalUrl: string,
  requestedCode?: string,
): Promise<ShortLink> {
  if (requestedCode !== undefined) {
    if (!CODE_PATTERN.test(requestedCode)) {
      throw new Error("Invalid custom code.");
    }

    const inserted = await getDb()
      .insert(links)
      .values({ shortCode: requestedCode, originalUrl, userId })
      .onConflictDoNothing()
      .returning();

    const row = inserted[0];

    if (!row) {
      throw new LinkConflictError();
    }

    return mapLinkRow(row);
  }

  for (let attempt = 0; attempt < MAX_AUTO_CODE_ATTEMPTS; attempt++) {
    const inserted = await getDb()
      .insert(links)
      .values({ shortCode: generateCode(), originalUrl, userId })
      .onConflictDoNothing()
      .returning();

    const row = inserted[0];

    if (row) {
      return mapLinkRow(row);
    }
  }

  throw new Error("Could not generate a unique short code.");
}

export async function deleteLinkForUser(
  userId: string,
  code: string,
): Promise<boolean> {
  const normalizedCode = code.toLowerCase();

  const deleted = await getDb()
    .delete(links)
    .where(
      and(
        eq(links.userId, userId),
        sql`lower(${links.shortCode}) = ${normalizedCode}`,
      ),
    )
    .returning({ id: links.id });

  return deleted.length > 0;
}

export async function deleteAllLinksForUser(userId: string): Promise<number> {
  const deleted = await getDb()
    .delete(links)
    .where(eq(links.userId, userId))
    .returning({ id: links.id });

  return deleted.length;
}

export async function resolveAndTrackLink(
  code: string,
): Promise<string | null> {
  if (!CODE_PATTERN.test(code)) return null;

  const normalizedCode = code.toLowerCase();

  const updated = await getDb()
    .update(links)
    .set({
      clicks: sql`${links.clicks} + 1`,
      lastClicked: sql`now()`,
    })
    .where(sql`lower(${links.shortCode}) = ${normalizedCode}`)
    .returning({ originalUrl: links.originalUrl });

  return updated[0]?.originalUrl ?? null;
}
