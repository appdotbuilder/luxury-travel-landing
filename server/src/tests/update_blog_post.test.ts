
import { afterEach, beforeEach, describe, expect, it } from 'bun:test';
import { resetDB, createDB } from '../helpers';
import { db } from '../db';
import { blogPostsTable } from '../db/schema';
import { type CreateBlogPostInput, type UpdateBlogPostInput } from '../schema';
import { updateBlogPost } from '../handlers/update_blog_post';
import { eq } from 'drizzle-orm';

// Test blog post data
const testBlogPost: CreateBlogPostInput = {
  title: 'Original Title',
  excerpt: 'Original excerpt for testing',
  content: 'This is the original content for the blog post that is long enough to pass validation.',
  thumbnail_url: 'https://example.com/original.jpg',
  slug: 'original-title',
  author: 'Original Author',
  published: false
};

describe('updateBlogPost', () => {
  beforeEach(createDB);
  afterEach(resetDB);

  it('should update all fields of a blog post', async () => {
    // Create initial blog post
    const created = await db.insert(blogPostsTable)
      .values(testBlogPost)
      .returning()
      .execute();

    const blogPostId = created[0].id;

    const updateInput: UpdateBlogPostInput = {
      id: blogPostId,
      title: 'Updated Title',
      excerpt: 'Updated excerpt for testing',
      content: 'This is the updated content for the blog post that is long enough to pass validation.',
      thumbnail_url: 'https://example.com/updated.jpg',
      slug: 'updated-title',
      author: 'Updated Author',
      published: true
    };

    const result = await updateBlogPost(updateInput);

    // Verify updated fields
    expect(result.id).toEqual(blogPostId);
    expect(result.title).toEqual('Updated Title');
    expect(result.excerpt).toEqual('Updated excerpt for testing');
    expect(result.content).toEqual('This is the updated content for the blog post that is long enough to pass validation.');
    expect(result.thumbnail_url).toEqual('https://example.com/updated.jpg');
    expect(result.slug).toEqual('updated-title');
    expect(result.author).toEqual('Updated Author');
    expect(result.published).toEqual(true);
    expect(result.created_at).toBeInstanceOf(Date);
    expect(result.updated_at).toBeInstanceOf(Date);
  });

  it('should update only specified fields', async () => {
    // Create initial blog post
    const created = await db.insert(blogPostsTable)
      .values(testBlogPost)
      .returning()
      .execute();

    const blogPostId = created[0].id;

    const updateInput: UpdateBlogPostInput = {
      id: blogPostId,
      title: 'Partially Updated Title',
      published: true
    };

    const result = await updateBlogPost(updateInput);

    // Verify only specified fields were updated
    expect(result.id).toEqual(blogPostId);
    expect(result.title).toEqual('Partially Updated Title');
    expect(result.published).toEqual(true);
    // Other fields should remain unchanged
    expect(result.excerpt).toEqual(testBlogPost.excerpt);
    expect(result.content).toEqual(testBlogPost.content);
    expect(result.thumbnail_url).toEqual(testBlogPost.thumbnail_url);
    expect(result.slug).toEqual(testBlogPost.slug);
    expect(result.author).toEqual(testBlogPost.author);
  });

  it('should save updated blog post to database', async () => {
    // Create initial blog post
    const created = await db.insert(blogPostsTable)
      .values(testBlogPost)
      .returning()
      .execute();

    const blogPostId = created[0].id;

    const updateInput: UpdateBlogPostInput = {
      id: blogPostId,
      title: 'Database Updated Title',
      published: true
    };

    await updateBlogPost(updateInput);

    // Query database to verify changes were persisted
    const posts = await db.select()
      .from(blogPostsTable)
      .where(eq(blogPostsTable.id, blogPostId))
      .execute();

    expect(posts).toHaveLength(1);
    expect(posts[0].title).toEqual('Database Updated Title');
    expect(posts[0].published).toEqual(true);
    expect(posts[0].excerpt).toEqual(testBlogPost.excerpt);
    expect(posts[0].updated_at).toBeInstanceOf(Date);
  });

  it('should throw error when blog post does not exist', async () => {
    const updateInput: UpdateBlogPostInput = {
      id: 999,
      title: 'Non-existent Post'
    };

    expect(updateBlogPost(updateInput)).rejects.toThrow(/blog post with id 999 not found/i);
  });

  it('should update the updated_at timestamp', async () => {
    // Create initial blog post
    const created = await db.insert(blogPostsTable)
      .values(testBlogPost)
      .returning()
      .execute();

    const blogPostId = created[0].id;
    const originalUpdatedAt = created[0].updated_at;

    // Wait a moment to ensure timestamp difference
    await new Promise(resolve => setTimeout(resolve, 10));

    const updateInput: UpdateBlogPostInput = {
      id: blogPostId,
      title: 'Updated Title'
    };

    const result = await updateBlogPost(updateInput);

    expect(result.updated_at).toBeInstanceOf(Date);
    expect(result.updated_at.getTime()).toBeGreaterThan(originalUpdatedAt.getTime());
  });
});
