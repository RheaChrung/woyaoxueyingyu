// @vitest-environment node
import { mkdtemp, rm } from "node:fs/promises";
import { tmpdir } from "node:os";
import path from "node:path";
import { expect, it } from "vitest";
import { AVATARS } from "@/lib/avatarCatalog";
import { GET, POST, PUT } from "@/app/api/social/route";

it("finds duplicate nicknames by stable ID and ranks mutual followers", async () => {
  const directory = await mkdtemp(path.join(tmpdir(), "crypto-social-"));
  const previous = process.env.PROGRESS_DIR;
  process.env.PROGRESS_DIR = directory;
  const request = (token: string, method = "GET", value?: object) => new Request("http://localhost/api/social", {
    method,
    headers: { "x-profile-token": token },
    body: value ? JSON.stringify(value) : undefined,
  });
  const a = "a".repeat(36);
  const b = "b".repeat(36);
  try {
    const first = await PUT(request(a, "PUT", { name: "绿鸟", avatar: 19, xp: 31 }));
    const second = await PUT(request(b, "PUT", { name: "小猫", avatar: 4, xp: 57 }));
    expect(first.status).toBe(200);
    expect(second.status).toBe(200);
    const { me } = await second.json();
    const self = (await first.json()).me;
    const third = "c".repeat(36);
    await PUT(request(third, "PUT", { name: "小猫", avatar: 3, xp: 4 }));
    const search = (q: string) => GET(new Request("http://localhost/api/social?q=" + encodeURIComponent(q), { headers: { "x-profile-token": a } })).then(response => response.json());
    expect((await search("小猫")).results).toHaveLength(2);
    expect((await search(me.code.toLowerCase())).results).toEqual([me]);
    expect((await PUT(request(b, "PUT", { name: "紫猫", avatar: 7, xp: 57 })).then(response => response.json())).me.code).toBe(me.code);
    expect((await GET(request(a)).then(response => response.json())).friends).toEqual([]);
    const connected = await POST(request(a, "POST", { code: me.code }));
    const pending = await connected.json();
    expect(pending.friends).toEqual([]);
    expect(pending.following).toEqual([me.code]);
    expect((await GET(request(b)).then(response => response.json())).followers).toEqual([self]);
    await POST(request(b, "POST", { code: self.code }));
    expect((await GET(request(a)).then(response => response.json())).friends).toMatchObject([{ code: me.code, name: "紫猫" }]);
    expect((await GET(request(b)).then(response => response.json())).friends)
      .toMatchObject([{ name: "绿鸟", avatar: 19, xp: 31 }]);
    expect((await PUT(request(a, "PUT", { name: "绿鸟", avatar: AVATARS.length, xp: 0 }))).status).toBe(400);
    expect((await POST(request(a, "POST", { code: me.code, action: "like" }))).status).toBe(200);
    await POST(request(a, "POST", { code: me.code, action: "like" }));
    await POST(request(a, "POST", { code: me.code, action: "cheer" }));
    await POST(request(a, "POST", { code: me.code, action: "team" }));
    await POST(request(b, "POST", { code: self.code, action: "team" }));
    const events = (await GET(request(b)).then(response => response.json())).interactions;
    expect(events.map((event: { kind: string }) => event.kind).sort()).toEqual(["cheer", "like", "team", "team"]);
    expect((await POST(request(third, "POST", { code: me.code, action: "cheer" }))).status).toBe(403);
  } finally {
    if (previous === undefined) delete process.env.PROGRESS_DIR;
    else process.env.PROGRESS_DIR = previous;
    await rm(directory, { recursive: true, force: true });
  }
});
