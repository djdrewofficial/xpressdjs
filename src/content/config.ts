import { defineCollection, z } from 'astro:content';

const postSchema = z.object({
  title: z.string(),
  description: z.string(),
  date: z.coerce.date(),
  updated: z.coerce.date().optional(),
  image: z.string().optional(),
  imageAlt: z.string().optional(),
  author: z.string().default('Xpress Entertainment'),
  tag: z.string().default('Wedding Tips'),
  faqs: z.array(z.object({
    q: z.string(),
    a: z.string(),
  })).optional(),
});

const blog = defineCollection({ type: 'content', schema: postSchema });
const blogEs = defineCollection({ type: 'content', schema: postSchema });

export const collections = { blog, blogEs };
