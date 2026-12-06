import { db } from "../src/db";
import { ensureSeeded } from "../src/db/seed";
import { messages, posts, trends, users } from "../src/db/schema";
import { AMBIENT_POSTS, PERSONA_DMS, PERSONA_REPLIES } from "../src/lib/world";
import fs from "node:fs";

async function main() {
  await ensureSeeded();
  const u = await db.select().from(users);
  const p = await db.select().from(posts);
  const tr = await db.select().from(trends);
  const m = await db.select().from(messages);

  const strings: Record<string, string[]> = {};
  const add = (group: string, value: string | null | undefined) => {
    if (!value) return;
    const v = value.trim();
    if (!v) return;
    if (!strings[group]) strings[group] = [];
    if (!strings[group].includes(v)) strings[group].push(v);
  };

  u.forEach((row) => {
    add("bios", row.bio);
    add("locations", row.location);
  });
  p.forEach((row) => {
    add("posts", row.content);
    add("notes", row.contextNote);
    add("alts", row.mediaAlt);
    if (row.pollOptions) {
      try {
        const opts = JSON.parse(row.pollOptions) as { label: string }[];
        opts.forEach((o) => add("pollOptions", o.label));
      } catch {}
    }
  });
  tr.forEach((row) => {
    add("trendCategories", row.category);
    add("trendDescriptions", row.description);
  });
  m.forEach((row) => add("messages", row.content));
  AMBIENT_POSTS.forEach((a) => {
    add("worldAmbient", a.content);
    add("alts", a.alt);
  });
  Object.values(PERSONA_REPLIES).forEach((arr) => arr.forEach((x) => add("worldReplies", x)));
  Object.values(PERSONA_DMS).forEach((arr) => arr.forEach((x) => add("worldDms", x)));

  const counts = Object.fromEntries(Object.entries(strings).map(([k, v]) => [k, v.length]));
  const total = Object.values(counts).reduce((a, b) => a + b, 0);
  fs.writeFileSync(".i18n/content-en.json", JSON.stringify(strings, null, 1));
  console.log(JSON.stringify(counts, null, 1));
  console.log("TOTAL", total);
}

main().then(() => process.exit(0));
