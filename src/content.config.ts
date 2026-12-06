import { defineCollection, z } from 'astro:content';
import { glob } from 'astro/loaders';

const writing = defineCollection({
  loader: glob({ pattern: '**/*.{md,mdx}', base: './src/content/writing' }),
  schema: z.object({
    title: z.string(),
    date: z.coerce.date(),
    description: z.string().optional(),
    tags: z.array(z.string()).optional(),
    draft: z.boolean().default(false),
  }),
});

const talks = defineCollection({
  loader: glob({ pattern: '**/*.{md,mdx}', base: './src/content/talks' }),
  schema: z.object({
    title: z.string(),
    date: z.coerce.date(),
    event: z.string(),
    slides_url: z.string().optional(),
    video_url: z.string().optional(),
    description: z.string().optional(),
  }),
});

const library = defineCollection({
  loader: glob({ pattern: '**/*.{md,mdx}', base: './src/content/library' }),
  schema: z.object({
    title: z.string(),
    type: z.enum(['book', 'article', 'video', 'conference', 'other']),
    date: z.coerce.date(),
    author: z.string().optional(),
    url: z.string().url().optional(),
    rating: z.number().min(1).max(5).optional(),
    take: z.string(),
  }),
});

const now = defineCollection({
  loader: glob({ pattern: 'now.md', base: './src/content' }),
  schema: z.object({
    summary: z.string().optional(),
  }),
});

export const collections = { writing, talks, library, now };
