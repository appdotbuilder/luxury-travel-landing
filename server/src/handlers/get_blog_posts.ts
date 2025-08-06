
import { db } from '../db';
import { blogPostsTable } from '../db/schema';
import { type BlogPost } from '../schema';
import { eq, desc } from 'drizzle-orm';

export async function getBlogPosts(): Promise<BlogPost[]> {
  try {
    const results = await db.select()
      .from(blogPostsTable)
      .where(eq(blogPostsTable.published, true))
      .orderBy(desc(blogPostsTable.created_at))
      .execute();

    // No numeric conversions needed for blog posts - all fields are text, integer, or boolean
    return results;
  } catch (error) {
    console.error('Failed to fetch blog posts:', error);
    throw error;
  }
}
