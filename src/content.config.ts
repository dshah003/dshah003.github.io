import { defineCollection } from 'astro:content';
import { glob } from 'astro/loaders';
import { z } from 'astro/zod';

const projects = defineCollection({
  loader: glob({ base: './src/content/projects', pattern: '*.mdx' }),
  schema: z.object({
    description: z.string().min(1),
    italicLead: z.boolean().optional(),
  }),
});

export const collections = { projects };
