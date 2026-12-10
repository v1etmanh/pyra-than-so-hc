import index from '@/data/blog-posts.json';

export interface BlogEntry {
  slug: string;
  title: string;
  metaDescription: string;
  excerpt: string;
  category: string;
  categoryLabel: string;
  pillarPath: string;
  secondaryPillarPath?: string;
  readingTimeMinutes: number;
  publishedAt: string;
  updatedAt: string;
}

export interface BlogPost extends BlogEntry {
  quickAnswer: string;
  keyTakeaways: string[];
  sections: { id: string; heading: string; html: string }[];
  faqs: { question: string; answer: string }[];
  calculatorWidget: string;
  cta: { heading: string; body: string; buttonText: string };
}

export const blogPosts: readonly BlogEntry[] = index;
