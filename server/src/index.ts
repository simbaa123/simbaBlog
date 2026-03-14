import "dotenv/config";
import express from "express";
import cors from "cors";
import cookieParser from "cookie-parser";
import bcrypt from "bcryptjs";
import { z } from "zod";
import { prisma } from "./db";
import { getEnv } from "./env";
import { clearSession, requireAuth, setSessionCookie, signSession } from "./auth";

function slugify(input: string) {
  return input
    .trim()
    .toLowerCase()
    .replace(/[\s/]+/g, "-")
    .replace(/[^\w-]+/g, "")
    .replace(/-+/g, "-")
    .replace(/^-|-$/g, "");
}

function readTimeFromMarkdown(contentMd: string) {
  const words = contentMd.trim().split(/\s+/).filter(Boolean).length;
  const minutes = Math.max(1, Math.round(words / 200));
  return `${minutes} min read`;
}

const app = express();
const env = getEnv();
process.env.DATABASE_URL = process.env.DATABASE_URL ?? env.DATABASE_URL;

app.use(cookieParser());
app.use(express.json({ limit: "1mb" }));
app.use(
  cors({
    origin: (origin, cb) => {
      if (!origin) return cb(null, true);
      if (origin.startsWith("http://localhost:")) return cb(null, true);
      return cb(new Error("Not allowed by CORS"));
    },
    credentials: true,
  }),
);

app.get("/api/health", (_req, res) => {
  res.json({ ok: true });
});

app.get("/api/posts", async (req, res) => {
  const querySchema = z.object({
    page: z.coerce.number().int().positive().default(1),
    pageSize: z.coerce.number().int().positive().max(50).default(12),
    q: z.string().optional(),
    tag: z.string().optional(),
    category: z.string().optional(),
  });
  const parsed = querySchema.safeParse(req.query);
  if (!parsed.success) {
    res.status(400).json({ error: "BAD_REQUEST" });
    return;
  }
  const { page, pageSize, q, tag, category } = parsed.data;

  const where = {
    status: "PUBLISHED" as const,
    ...(q
      ? {
          OR: [
            { title: { contains: q } },
            { excerpt: { contains: q } },
            { contentMd: { contains: q } },
          ],
        }
      : {}),
    ...(category
      ? {
          category: { slug: category },
        }
      : {}),
    ...(tag
      ? {
          tags: {
            some: {
              tag: { slug: tag },
            },
          },
        }
      : {}),
  };

  const [total, items] = await Promise.all([
    prisma.post.count({ where }),
    prisma.post.findMany({
      where,
      orderBy: { publishedAt: "desc" },
      skip: (page - 1) * pageSize,
      take: pageSize,
      include: {
        tags: { include: { tag: true } },
      },
    }),
  ]);

  res.json({
    page,
    pageSize,
    total,
    items: items.map((p) => ({
      id: p.id,
      slug: p.slug,
      title: p.title,
      excerpt: p.excerpt,
      content: undefined,
      date: p.publishedAt?.toISOString().slice(0, 10) ?? null,
      readTime: readTimeFromMarkdown(p.contentMd),
      imageUrl: p.coverUrl ?? "",
      tags: p.tags.map((t) => t.tag.name),
    })),
  });
});

app.get("/api/posts/:slug", async (req, res) => {
  const slug = req.params.slug;
  const post = await prisma.post.findUnique({
    where: { slug },
    include: { tags: { include: { tag: true } } },
  });
  if (!post || post.status !== "PUBLISHED") {
    res.status(404).json({ error: "NOT_FOUND" });
    return;
  }

  await prisma.post.update({
    where: { id: post.id },
    data: { viewCount: { increment: 1 } },
  });

  res.json({
    id: post.id,
    slug: post.slug,
    title: post.title,
    excerpt: post.excerpt,
    content: post.contentMd,
    date: post.publishedAt?.toISOString().slice(0, 10) ?? null,
    readTime: readTimeFromMarkdown(post.contentMd),
    imageUrl: post.coverUrl ?? "",
    tags: post.tags.map((t) => t.tag.name),
    viewCount: post.viewCount + 1,
    likeCount: post.likeCount,
  });
});

app.get("/api/posts/:slug/comments", async (req, res) => {
  const slug = req.params.slug;
  const post = await prisma.post.findUnique({ where: { slug }, select: { id: true } });
  if (!post) {
    res.status(404).json({ error: "NOT_FOUND" });
    return;
  }

  const comments = await prisma.comment.findMany({
    where: { postId: post.id, status: "APPROVED" },
    orderBy: { createdAt: "desc" },
  });

  res.json(
    comments.map((c) => ({
      id: c.id,
      postId: slug,
      author: c.authorName,
      content: c.content,
      date: c.createdAt.toISOString().slice(0, 16).replace("T", " "),
      status: "approved",
    })),
  );
});

app.post("/api/posts/:slug/comments", async (req, res) => {
  const slug = req.params.slug;
  const bodySchema = z.object({
    authorName: z.string().min(1).max(50),
    authorEmail: z.string().email().optional(),
    content: z.string().min(1).max(1000),
  });
  const parsed = bodySchema.safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({ error: "BAD_REQUEST" });
    return;
  }
  const post = await prisma.post.findUnique({ where: { slug }, select: { id: true } });
  if (!post) {
    res.status(404).json({ error: "NOT_FOUND" });
    return;
  }

  const created = await prisma.comment.create({
    data: {
      postId: post.id,
      authorName: parsed.data.authorName,
      authorEmail: parsed.data.authorEmail ?? null,
      content: parsed.data.content,
      status: "PENDING",
    },
  });

  res.status(201).json({ id: created.id, status: "pending" });
});

app.get("/api/albums", async (_req, res) => {
  const items = await prisma.album.findMany({
    where: { status: "published" },
    orderBy: { createdAt: "desc" },
    include: { photos: { select: { id: true } } },
  });

  res.json(
    items.map((a) => ({
      id: a.id,
      title: a.title,
      cover: a.coverUrl ?? "",
      photoCount: a.photos.length,
      date: a.date ? a.date.toISOString().slice(0, 10) : null,
      description: a.description,
    })),
  );
});

app.get("/api/albums/:id", async (req, res) => {
  const id = req.params.id;
  const album = await prisma.album.findUnique({
    where: { id },
    include: { photos: true },
  });
  if (!album) {
    res.status(404).json({ error: "NOT_FOUND" });
    return;
  }
  res.json({
    id: album.id,
    title: album.title,
    description: album.description,
    cover: album.coverUrl ?? "",
    date: album.date ? album.date.toISOString().slice(0, 10) : null,
    photos: album.photos.map((p) => ({ id: p.id, url: p.url, width: p.width, height: p.height })),
  });
});

app.post("/api/messages", async (req, res) => {
  const bodySchema = z.object({
    senderName: z.string().min(1).max(50),
    email: z.string().email().optional(),
    content: z.string().min(1).max(2000),
  });
  const parsed = bodySchema.safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({ error: "BAD_REQUEST" });
    return;
  }

  const created = await prisma.message.create({
    data: {
      senderName: parsed.data.senderName,
      email: parsed.data.email ?? null,
      content: parsed.data.content,
    },
  });

  res.status(201).json({ id: created.id });
});

app.post("/api/auth/login", async (req, res) => {
  const bodySchema = z.object({
    email: z.string().email(),
    password: z.string().min(1),
  });
  const parsed = bodySchema.safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({ error: "BAD_REQUEST" });
    return;
  }

  const user = await prisma.user.findUnique({ where: { email: parsed.data.email } });
  if (!user) {
    res.status(401).json({ error: "INVALID_CREDENTIALS" });
    return;
  }

  const ok = await bcrypt.compare(parsed.data.password, user.passwordHash);
  if (!ok) {
    res.status(401).json({ error: "INVALID_CREDENTIALS" });
    return;
  }

  await prisma.user.update({ where: { id: user.id }, data: { lastLoginAt: new Date() } });

  const token = signSession({ id: user.id, email: user.email, role: user.role });
  setSessionCookie(res, token);
  res.json({ ok: true });
});

app.post("/api/auth/logout", (_req, res) => {
  clearSession(res);
  res.json({ ok: true });
});

app.get("/api/auth/me", requireAuth, (req, res) => {
  const user = (req as express.Request & { user: { id: string; email: string; role: string } }).user;
  res.json({ id: user.id, email: user.email, role: user.role });
});

app.get("/api/admin/stats", requireAuth, async (_req, res) => {
  const [totalPosts, totalViews, pendingComments, unreadMessages] = await Promise.all([
    prisma.post.count({ where: { status: "PUBLISHED" } }),
    prisma.post.aggregate({ where: { status: "PUBLISHED" }, _sum: { viewCount: true } }),
    prisma.comment.count({ where: { status: "PENDING" } }),
    prisma.message.count({ where: { isRead: false } }),
  ]);

  res.json({
    totalPosts,
    totalViews: totalViews._sum.viewCount ?? 0,
    pendingComments,
    unreadMessages,
  });
});

app.get("/api/admin/posts", requireAuth, async (req, res) => {
  const querySchema = z.object({
    page: z.coerce.number().int().positive().default(1),
    pageSize: z.coerce.number().int().positive().max(50).default(20),
    q: z.string().optional(),
    status: z.enum(["DRAFT", "PUBLISHED"]).optional(),
  });
  const parsed = querySchema.safeParse(req.query);
  if (!parsed.success) {
    res.status(400).json({ error: "BAD_REQUEST" });
    return;
  }
  const { page, pageSize, q, status } = parsed.data;

  const where = {
    ...(status ? { status } : {}),
    ...(q
      ? {
          OR: [
            { title: { contains: q } },
            { excerpt: { contains: q } },
            { contentMd: { contains: q } },
          ],
        }
      : {}),
  };

  const [total, items] = await Promise.all([
    prisma.post.count({ where }),
    prisma.post.findMany({
      where,
      orderBy: [{ updatedAt: "desc" }],
      skip: (page - 1) * pageSize,
      take: pageSize,
      include: {
        category: true,
        tags: { include: { tag: true } },
      },
    }),
  ]);

  res.json({
    page,
    pageSize,
    total,
    items: items.map((p) => ({
      id: p.id,
      slug: p.slug,
      title: p.title,
      excerpt: p.excerpt,
      contentMd: p.contentMd,
      coverUrl: p.coverUrl,
      status: p.status,
      publishedAt: p.publishedAt?.toISOString() ?? null,
      updatedAt: p.updatedAt.toISOString(),
      categoryId: p.categoryId,
      categoryName: p.category?.name ?? null,
      tags: p.tags.map((t) => ({ id: t.tag.id, name: t.tag.name, slug: t.tag.slug })),
    })),
  });
});

app.post("/api/admin/posts", requireAuth, async (req, res) => {
  const bodySchema = z.object({
    slug: z.string().min(1).max(100).optional(),
    title: z.string().min(1).max(200),
    excerpt: z.string().min(1).max(500),
    contentMd: z.string().min(1),
    coverUrl: z.string().url().optional(),
    status: z.enum(["DRAFT", "PUBLISHED"]).default("DRAFT"),
    publishedAt: z.string().optional(),
    categoryId: z.string().optional(),
    tags: z.array(z.string().min(1).max(50)).default([]),
  });
  const parsed = bodySchema.safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({ error: "BAD_REQUEST" });
    return;
  }

  const baseSlug = parsed.data.slug ?? slugify(parsed.data.title);
  let slug = baseSlug || `post-${Date.now()}`;
  for (let i = 0; i < 5; i++) {
    const exists = await prisma.post.findUnique({ where: { slug }, select: { id: true } });
    if (!exists) break;
    slug = `${baseSlug || "post"}-${Date.now().toString(36)}${i}`;
  }

  const publishedAt =
    parsed.data.status === "PUBLISHED"
      ? parsed.data.publishedAt
        ? new Date(parsed.data.publishedAt)
        : new Date()
      : null;

  const created = await prisma.$transaction(async (tx) => {
    const post = await tx.post.create({
      data: {
        slug,
        title: parsed.data.title,
        excerpt: parsed.data.excerpt,
        contentMd: parsed.data.contentMd,
        coverUrl: parsed.data.coverUrl ?? null,
        status: parsed.data.status,
        publishedAt,
        categoryId: parsed.data.categoryId ?? null,
      },
      select: { id: true, slug: true },
    });

    for (const name of parsed.data.tags) {
      const tagSlug = slugify(name) || name.toLowerCase();
      const tag = await tx.tag.upsert({
        where: { slug: tagSlug },
        update: { name },
        create: { slug: tagSlug, name },
        select: { id: true },
      });
      await tx.postTag.upsert({
        where: { postId_tagId: { postId: post.id, tagId: tag.id } },
        update: {},
        create: { postId: post.id, tagId: tag.id },
      });
    }

    return post;
  });

  res.status(201).json(created);
});

app.patch("/api/admin/posts/:id", requireAuth, async (req, res) => {
  const id = req.params.id;
  const bodySchema = z.object({
    title: z.string().min(1).max(200).optional(),
    excerpt: z.string().min(1).max(500).optional(),
    contentMd: z.string().min(1).optional(),
    coverUrl: z.string().url().nullable().optional(),
    status: z.enum(["DRAFT", "PUBLISHED"]).optional(),
    publishedAt: z.string().nullable().optional(),
    categoryId: z.string().nullable().optional(),
    tags: z.array(z.string().min(1).max(50)).optional(),
  });
  const parsed = bodySchema.safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({ error: "BAD_REQUEST" });
    return;
  }

  const updated = await prisma.$transaction(async (tx) => {
    const post = await tx.post.update({
      where: { id },
      data: {
        title: parsed.data.title,
        excerpt: parsed.data.excerpt,
        contentMd: parsed.data.contentMd,
        coverUrl: parsed.data.coverUrl === undefined ? undefined : parsed.data.coverUrl,
        status: parsed.data.status,
        publishedAt:
          parsed.data.publishedAt === undefined
            ? undefined
            : parsed.data.publishedAt
              ? new Date(parsed.data.publishedAt)
              : null,
        categoryId: parsed.data.categoryId === undefined ? undefined : parsed.data.categoryId,
      },
      select: { id: true, slug: true },
    });

    if (parsed.data.tags) {
      await tx.postTag.deleteMany({ where: { postId: id } });
      for (const name of parsed.data.tags) {
        const tagSlug = slugify(name) || name.toLowerCase();
        const tag = await tx.tag.upsert({
          where: { slug: tagSlug },
          update: { name },
          create: { slug: tagSlug, name },
          select: { id: true },
        });
        await tx.postTag.create({ data: { postId: id, tagId: tag.id } });
      }
    }

    return post;
  });

  res.json(updated);
});

app.delete("/api/admin/posts/:id", requireAuth, async (req, res) => {
  const id = req.params.id;
  await prisma.post.delete({ where: { id } });
  res.json({ ok: true });
});

app.post("/api/admin/posts/:id/publish", requireAuth, async (req, res) => {
  const id = req.params.id;
  const updated = await prisma.post.update({
    where: { id },
    data: { status: "PUBLISHED", publishedAt: new Date() },
    select: { id: true, status: true, publishedAt: true },
  });
  res.json(updated);
});

app.post("/api/admin/posts/:id/unpublish", requireAuth, async (req, res) => {
  const id = req.params.id;
  const updated = await prisma.post.update({
    where: { id },
    data: { status: "DRAFT", publishedAt: null },
    select: { id: true, status: true, publishedAt: true },
  });
  res.json(updated);
});

app.get("/api/admin/categories", requireAuth, async (_req, res) => {
  const items = await prisma.category.findMany({ orderBy: { name: "asc" } });
  res.json(items);
});

app.post("/api/admin/categories", requireAuth, async (req, res) => {
  const bodySchema = z.object({ name: z.string().min(1).max(50), slug: z.string().min(1).max(50).optional() });
  const parsed = bodySchema.safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({ error: "BAD_REQUEST" });
    return;
  }
  const slug = parsed.data.slug ?? (slugify(parsed.data.name) || parsed.data.name.toLowerCase());
  const created = await prisma.category.create({ data: { name: parsed.data.name, slug } });
  res.status(201).json(created);
});

app.patch("/api/admin/categories/:id", requireAuth, async (req, res) => {
  const id = req.params.id;
  const bodySchema = z.object({ name: z.string().min(1).max(50).optional(), slug: z.string().min(1).max(50).optional() });
  const parsed = bodySchema.safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({ error: "BAD_REQUEST" });
    return;
  }
  const updated = await prisma.category.update({ where: { id }, data: parsed.data });
  res.json(updated);
});

app.delete("/api/admin/categories/:id", requireAuth, async (req, res) => {
  const id = req.params.id;
  await prisma.category.delete({ where: { id } });
  res.json({ ok: true });
});

app.get("/api/admin/tags", requireAuth, async (_req, res) => {
  const items = await prisma.tag.findMany({ orderBy: { name: "asc" } });
  res.json(items);
});

app.post("/api/admin/tags", requireAuth, async (req, res) => {
  const bodySchema = z.object({ name: z.string().min(1).max(50), slug: z.string().min(1).max(50).optional() });
  const parsed = bodySchema.safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({ error: "BAD_REQUEST" });
    return;
  }
  const slug = parsed.data.slug ?? (slugify(parsed.data.name) || parsed.data.name.toLowerCase());
  const created = await prisma.tag.create({ data: { name: parsed.data.name, slug } });
  res.status(201).json(created);
});

app.patch("/api/admin/tags/:id", requireAuth, async (req, res) => {
  const id = req.params.id;
  const bodySchema = z.object({ name: z.string().min(1).max(50).optional(), slug: z.string().min(1).max(50).optional() });
  const parsed = bodySchema.safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({ error: "BAD_REQUEST" });
    return;
  }
  const updated = await prisma.tag.update({ where: { id }, data: parsed.data });
  res.json(updated);
});

app.delete("/api/admin/tags/:id", requireAuth, async (req, res) => {
  const id = req.params.id;
  await prisma.tag.delete({ where: { id } });
  res.json({ ok: true });
});

app.get("/api/admin/albums", requireAuth, async (_req, res) => {
  const items = await prisma.album.findMany({ orderBy: { createdAt: "desc" }, include: { photos: { select: { id: true } } } });
  res.json(
    items.map((a) => ({
      id: a.id,
      title: a.title,
      description: a.description,
      coverUrl: a.coverUrl,
      date: a.date?.toISOString().slice(0, 10) ?? null,
      status: a.status,
      photoCount: a.photos.length,
    })),
  );
});

app.post("/api/admin/albums", requireAuth, async (req, res) => {
  const bodySchema = z.object({
    title: z.string().min(1).max(100),
    description: z.string().min(1).max(500),
    coverUrl: z.string().url().optional(),
    date: z.string().optional(),
    status: z.string().default("published"),
  });
  const parsed = bodySchema.safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({ error: "BAD_REQUEST" });
    return;
  }
  const created = await prisma.album.create({
    data: {
      title: parsed.data.title,
      description: parsed.data.description,
      coverUrl: parsed.data.coverUrl ?? null,
      date: parsed.data.date ? new Date(parsed.data.date) : null,
      status: parsed.data.status,
    },
  });
  res.status(201).json(created);
});

app.patch("/api/admin/albums/:id", requireAuth, async (req, res) => {
  const id = req.params.id;
  const bodySchema = z.object({
    title: z.string().min(1).max(100).optional(),
    description: z.string().min(1).max(500).optional(),
    coverUrl: z.string().url().nullable().optional(),
    date: z.string().nullable().optional(),
    status: z.string().optional(),
  });
  const parsed = bodySchema.safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({ error: "BAD_REQUEST" });
    return;
  }
  const updated = await prisma.album.update({
    where: { id },
    data: {
      title: parsed.data.title,
      description: parsed.data.description,
      coverUrl: parsed.data.coverUrl === undefined ? undefined : parsed.data.coverUrl,
      date:
        parsed.data.date === undefined
          ? undefined
          : parsed.data.date
            ? new Date(parsed.data.date)
            : null,
      status: parsed.data.status,
    },
  });
  res.json(updated);
});

app.delete("/api/admin/albums/:id", requireAuth, async (req, res) => {
  const id = req.params.id;
  await prisma.album.delete({ where: { id } });
  res.json({ ok: true });
});

app.get("/api/admin/comments", requireAuth, async (req, res) => {
  const querySchema = z.object({ status: z.enum(["PENDING", "APPROVED", "REJECTED"]).optional() });
  const parsed = querySchema.safeParse(req.query);
  if (!parsed.success) {
    res.status(400).json({ error: "BAD_REQUEST" });
    return;
  }
  const items = await prisma.comment.findMany({
    where: parsed.data.status ? { status: parsed.data.status } : undefined,
    orderBy: { createdAt: "desc" },
    include: { post: { select: { slug: true, title: true } } },
  });
  res.json(
    items.map((c) => ({
      id: c.id,
      postSlug: c.post.slug,
      postTitle: c.post.title,
      authorName: c.authorName,
      authorEmail: c.authorEmail,
      content: c.content,
      status: c.status,
      createdAt: c.createdAt.toISOString(),
    })),
  );
});

app.get("/api/admin/messages", requireAuth, async (req, res) => {
  const querySchema = z.object({ isRead: z.coerce.boolean().optional() });
  const parsed = querySchema.safeParse(req.query);
  if (!parsed.success) {
    res.status(400).json({ error: "BAD_REQUEST" });
    return;
  }
  const items = await prisma.message.findMany({
    where: parsed.data.isRead === undefined ? undefined : { isRead: parsed.data.isRead },
    orderBy: { createdAt: "desc" },
  });
  res.json(
    items.map((m) => ({
      id: m.id,
      senderName: m.senderName,
      email: m.email,
      content: m.content,
      isRead: m.isRead,
      createdAt: m.createdAt.toISOString(),
    })),
  );
});

app.patch("/api/admin/comments/:id", requireAuth, async (req, res) => {
  const id = req.params.id;
  const bodySchema = z.object({ status: z.enum(["APPROVED", "REJECTED"]) });
  const parsed = bodySchema.safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({ error: "BAD_REQUEST" });
    return;
  }

  const updated = await prisma.comment.update({
    where: { id },
    data: { status: parsed.data.status },
  });

  res.json({ id: updated.id, status: updated.status });
});

app.patch("/api/admin/messages/:id/read", requireAuth, async (req, res) => {
  const id = req.params.id;
  const updated = await prisma.message.update({
    where: { id },
    data: { isRead: true },
  });
  res.json({ id: updated.id, isRead: updated.isRead });
});

const server = app.listen(env.PORT, () => {
  console.log(`API listening on http://localhost:${env.PORT}`);
});

server.on("error", (err: unknown) => {
  const e = err as { code?: string };
  if (e.code === "EADDRINUSE") {
    console.error(`Port ${env.PORT} is in use. Change PORT in .env or free the port.`);
    process.exit(1);
  }
  throw err;
});
