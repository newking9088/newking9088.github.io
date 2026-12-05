import { defineCollection } from "astro:content";
import { glob } from "astro/loaders";
import { z } from "astro/zod";

const work = defineCollection({
  loader: glob({ pattern: "**/*.mdx", base: "./src/content/work" }),
  schema: z.object({
    title: z.string(),
    summary: z.string(),
    order: z.number(),
    role: z.string(),
    stack: z.array(z.string()),
    outcomes: z.array(z.object({ value: z.string(), label: z.string() })).default([]),
    repo: z.string().url().optional(),
    featured: z.boolean().default(false),
    tier: z.enum(["selected", "hands-on"]).default("selected"),
    cta: z.string().optional(),
  }),
});

const writing = defineCollection({
  loader: glob({ pattern: "**/*.mdx", base: "./src/content/writing" }),
  schema: z.object({
    title: z.string(),
    summary: z.string(),
    date: z.coerce.date(),
    tags: z.array(z.string()),
  }),
});

export const collections = { work, writing };
