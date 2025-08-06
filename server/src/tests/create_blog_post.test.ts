
import { afterEach, beforeEach, describe, expect, it } from 'bun:test';
import { resetDB, createDB } from '../helpers';
import { db } from '../db';
import { blogPostsTable } from '../db/schema';
import { type CreateBlogPostInput } from '../schema';
import { createBlogPost } from '../handlers/create_blog_post';
import { eq } from 'drizzle-orm';

// Simple test input
const testInput: CreateBlogPostInput = {
  title: 'Test Blog Post',
  excerpt: 'This is a test excerpt for the blog post',
  content: 'This is the full content of the test blog post that should be long enough to pass validation',
  thumbnail_url: 'https://example.com/thumbnail.jpg',
  slug: 'test-blog-post',
  author: 'Test Author',
  published: false
};

describe('createBlogPost', () => {
  beforeEach(createDB);
  afterEach(resetDB);

  it('should create a blog post', async () => {
    const result = await createBlogPost(testInput);

    // Basic field validation
    expect(result.title).toEqual('Test Blog Post');
    expect(result.excerpt).toEqual(testInput.excerpt);
    expect(result.content).toEqual(testInput.content);
    expect(result.thumbnail_url).toEqual('https://example.com/thumbnail.jpg');
    expect(result.slug).toEqual('test-blog-post');
    expect(result.author).toEqual('Test Author');
    expect(result.published).toEqual(false);
    expect(result.id).toBeDefined();
    expect(result.created_at).toBeInstanceOf(Date);
    expect(result.updated_at).toBeInstanceOf(Date);
  });

  it('should save blog post to database', async () => {
    const result = await createBlogPost(testInput);

    // Query using proper drizzle syntax
    const blogPosts = await db.select()
      .from(blogPostsTable)
      .where(eq(blogPostsTable.id, result.id))
      .execute();

    expect(blogPosts).toHaveLength(1);
    expect(blogPosts[0].title).toEqual('Test Blog Post');
    expect(blogPosts[0].excerpt).toEqual(testInput.excerpt);
    expect(blogPosts[0].content).toEqual(testInput.content);
    expect(blogPosts[0].thumbnail_url).toEqual('https://example.com/thumbnail.jpg');
    expect(blogPosts[0].slug).toEqual('test-blog-post');
    expect(blogPosts[0].author).toEqual('Test Author');
    expect(blogPosts[0].published).toEqual(false);
    expect(blogPosts[0].created_at).toBeInstanceOf(Date);
    expect(blogPosts[0].updated_at).toBeInstanceOf(Date);
  });

  it('should create published blog post', async () => {
    const publishedInput: CreateBlogPostInput = {
      ...testInput,
      title: 'Published Blog Post',
      published: true
    };

    const result = await createBlogPost(publishedInput);

    expect(result.title).toEqual('Published Blog Post');
    expect(result.published).toEqual(true);

    // Verify in database
    const blogPosts = await db.select()
      .from(blogPostsTable)
      .where(eq(blogPostsTable.id, result.id))
      .execute();

    expect(blogPosts[0].published).toEqual(true);
  });
});
