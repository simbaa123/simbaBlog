import "dotenv/config";
import { PrismaClient } from "@prisma/client";
import bcrypt from "bcryptjs";
import { posts } from "../src/app/data/posts";
import { albums, categories, tags } from "../src/app/data/store";

function slugify(input: string) {
  return input
    .trim()
    .toLowerCase()
    .replace(/[\s/]+/g, "-")
    .replace(/[^\w-]+/g, "")
    .replace(/-+/g, "-")
    .replace(/^-|-$/g, "");
}

async function main() {
  const prisma = new PrismaClient();
  const adminEmail = process.env.ADMIN_EMAIL ?? "admin@example.com";
  const adminPassword = process.env.ADMIN_PASSWORD ?? "admin123456";

  const jwtSecret = process.env.JWT_SECRET ?? "dev-secret-change-me";
  if (!jwtSecret) throw new Error("JWT_SECRET is required");

  const passwordHash = await bcrypt.hash(adminPassword, 10);

  await prisma.user.upsert({
    where: { email: adminEmail },
    update: { passwordHash, role: "admin" },
    create: { email: adminEmail, passwordHash, role: "admin" },
  });

  const existingTags = await prisma.tag.findMany({ select: { id: true, slug: true } });
  const tagBySlug = new Map(existingTags.map((t) => [t.slug, t.id]));

  const existingCategories = await prisma.category.findMany({ select: { id: true, slug: true } });
  const categoryBySlug = new Map(existingCategories.map((c) => [c.slug, c.id]));

  for (const c of categories) {
    const slug = slugify(c.name) || c.id;
    if (categoryBySlug.has(slug)) continue;
    const created = await prisma.category.create({ data: { name: c.name, slug } });
    categoryBySlug.set(slug, created.id);
  }

  for (const t of tags) {
    const slug = slugify(t.name) || t.id;
    if (tagBySlug.has(slug)) continue;
    const created = await prisma.tag.create({ data: { name: t.name, slug } });
    tagBySlug.set(slug, created.id);
  }

  const categoryIdFrontend = categoryBySlug.get("c1") ?? null;
  const categoryIdDesign = categoryBySlug.get("c2") ?? null;
  const categoryIdLife = categoryBySlug.get("c3") ?? null;

  for (const post of posts) {
    const categoryId =
      post.tags.includes("Design") || post.tags.includes("Tailwind")
        ? categoryIdDesign
        : post.tags.includes("Life") || post.tags.includes("Productivity")
          ? categoryIdLife
          : categoryIdFrontend;

    const created = await prisma.post.upsert({
      where: { slug: post.id },
      update: {
        title: post.title,
        excerpt: post.excerpt,
        contentMd: post.content,
        coverUrl: post.imageUrl,
        categoryId,
        status: "PUBLISHED",
        publishedAt: post.date ? new Date(post.date) : null,
      },
      create: {
        slug: post.id,
        title: post.title,
        excerpt: post.excerpt,
        contentMd: post.content,
        coverUrl: post.imageUrl,
        categoryId,
        status: "PUBLISHED",
        publishedAt: post.date ? new Date(post.date) : null,
      },
      select: { id: true },
    });

    for (const tagName of post.tags) {
      const slug = slugify(tagName);
      let tagId = tagBySlug.get(slug);
      if (!tagId) {
        const createdTag = await prisma.tag.create({ data: { name: tagName, slug } });
        tagId = createdTag.id;
        tagBySlug.set(slug, tagId);
      }
      await prisma.postTag.upsert({
        where: { postId_tagId: { postId: created.id, tagId } },
        update: {},
        create: { postId: created.id, tagId },
      });
    }
  }

  for (const album of albums) {
    await prisma.album.upsert({
      where: { id: album.id },
      update: {
        title: album.title,
        description: album.description,
        coverUrl: album.cover,
        date: album.date ? new Date(album.date) : null,
        status: "published",
      },
      create: {
        id: album.id,
        title: album.title,
        description: album.description,
        coverUrl: album.cover,
        date: album.date ? new Date(album.date) : null,
        status: "published",
      },
    });
  }

  await prisma.$disconnect();
}

main().catch((e) => {
  console.error(e);
  process.exit(1);
});
