
import { db } from '../db';
import { blogPostsTable } from '../db/schema';
import { type BlogPost } from '../schema';
import { eq, desc } from 'drizzle-orm';

export async function getRecentBlogPosts(limit: number = 3): Promise<BlogPost[]> {
  try {
    const results = await db.select()
      .from(blogPostsTable)
      .where(eq(blogPostsTable.published, true))
      .orderBy(desc(blogPostsTable.created_at))
      .limit(limit)
      .execute();

    return results;
  } catch (error) {
    console.error('Failed to fetch recent blog posts:', error);
    throw error;
  }
}
