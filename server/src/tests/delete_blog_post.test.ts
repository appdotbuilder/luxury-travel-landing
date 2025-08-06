
import { afterEach, beforeEach, describe, expect, it } from 'bun:test';
import { resetDB, createDB } from '../helpers';
import { db } from '../db';
import { blogPostsTable } from '../db/schema';
import { type CreateBlogPostInput } from '../schema';
import { deleteBlogPost } from '../handlers/delete_blog_post';
import { eq } from 'drizzle-orm';

// Test blog post data
const testBlogPost: CreateBlogPostInput = {
  title: 'Test Blog Post',
  excerpt: 'This is a test excerpt for the blog post',
  content: 'This is the full content of the test blog post with enough text to meet minimum requirements',
  thumbnail_url: 'https://example.com/thumbnail.jpg',
  slug: 'test-blog-post',
  author: 'Test Author',
  published: true
};

describe('deleteBlogPost', () => {
  beforeEach(createDB);
  afterEach(resetDB);

  it('should delete an existing blog post', async () => {
    // Create a blog post first
    const createResult = await db.insert(blogPostsTable)
      .values(testBlogPost)
      .returning()
      .execute();

    const createdPost = createResult[0];

    // Delete the blog post
    const result = await deleteBlogPost(createdPost.id);

    expect(result.success).toBe(true);

    // Verify the blog post is deleted
    const posts = await db.select()
      .from(blogPostsTable)
      .where(eq(blogPostsTable.id, createdPost.id))
      .execute();

    expect(posts).toHaveLength(0);
  });

  it('should return success even if blog post does not exist', async () => {
    const nonExistentId = 99999;

    const result = await deleteBlogPost(nonExistentId);

    expect(result.success).toBe(true);
  });

  it('should not affect other blog posts when deleting one', async () => {
    // Create multiple blog posts
    const post1 = await db.insert(blogPostsTable)
      .values({ ...testBlogPost, slug: 'post-1' })
      .returning()
      .execute();

    const post2 = await db.insert(blogPostsTable)
      .values({ ...testBlogPost, slug: 'post-2' })
      .returning()
      .execute();

    // Delete only the first blog post
    await deleteBlogPost(post1[0].id);

    // Verify first post is deleted
    const deletedPosts = await db.select()
      .from(blogPostsTable)
      .where(eq(blogPostsTable.id, post1[0].id))
      .execute();

    expect(deletedPosts).toHaveLength(0);

    // Verify second post still exists
    const remainingPosts = await db.select()
      .from(blogPostsTable)
      .where(eq(blogPostsTable.id, post2[0].id))
      .execute();

    expect(remainingPosts).toHaveLength(1);
    expect(remainingPosts[0].slug).toEqual('post-2');
  });
});
