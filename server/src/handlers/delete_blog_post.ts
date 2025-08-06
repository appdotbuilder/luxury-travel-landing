
import { db } from '../db';
import { blogPostsTable } from '../db/schema';
import { eq } from 'drizzle-orm';

export async function deleteBlogPost(id: number): Promise<{ success: boolean }> {
  try {
    const result = await db.delete(blogPostsTable)
      .where(eq(blogPostsTable.id, id))
      .execute();

    return { success: true };
  } catch (error) {
    console.error('Blog post deletion failed:', error);
    throw error;
  }
}
