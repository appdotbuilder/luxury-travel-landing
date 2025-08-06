
import { afterEach, beforeEach, describe, expect, it } from 'bun:test';
import { resetDB, createDB } from '../helpers';
import { db } from '../db';
import { blogPostsTable } from '../db/schema';
import { type CreateBlogPostInput } from '../schema';
import { getRecentBlogPosts } from '../handlers/get_recent_blog_posts';

// Test blog posts data
const publishedPost1: CreateBlogPostInput = {
  title: 'First Published Post',
  excerpt: 'This is the first published blog post excerpt with enough text.',
  content: 'This is the full content of the first published blog post with sufficient length to meet requirements.',
  thumbnail_url: 'https://example.com/image1.jpg',
  slug: 'first-published-post',
  author: 'John Doe',
  published: true
};

const publishedPost2: CreateBlogPostInput = {
  title: 'Second Published Post',
  excerpt: 'This is the second published blog post excerpt with enough text.',
  content: 'This is the full content of the second published blog post with sufficient length to meet requirements.',
  thumbnail_url: 'https://example.com/image2.jpg',
  slug: 'second-published-post',
  author: 'Jane Smith',
  published: true
};

const unpublishedPost: CreateBlogPostInput = {
  title: 'Unpublished Draft',
  excerpt: 'This is an unpublished draft excerpt with enough text.',
  content: 'This is the full content of the unpublished draft with sufficient length to meet requirements.',
  thumbnail_url: 'https://example.com/image3.jpg',
  slug: 'unpublished-draft',
  author: 'Bob Johnson',
  published: false
};

describe('getRecentBlogPosts', () => {
  beforeEach(createDB);
  afterEach(resetDB);

  it('should return empty array when no published posts exist', async () => {
    const result = await getRecentBlogPosts();
    expect(result).toEqual([]);
  });

  it('should return only published blog posts', async () => {
    // Create both published and unpublished posts
    await db.insert(blogPostsTable)
      .values([publishedPost1, unpublishedPost, publishedPost2])
      .execute();

    const result = await getRecentBlogPosts();

    expect(result).toHaveLength(2);
    result.forEach(post => {
      expect(post.published).toBe(true);
    });
  });

  it('should return posts ordered by creation date (most recent first)', async () => {
    // Insert posts with slight delay to ensure different timestamps
    await db.insert(blogPostsTable).values(publishedPost1).execute();
    
    // Small delay to ensure different timestamps
    await new Promise(resolve => setTimeout(resolve, 10));
    
    await db.insert(blogPostsTable).values(publishedPost2).execute();

    const result = await getRecentBlogPosts();

    expect(result).toHaveLength(2);
    expect(result[0].title).toBe('Second Published Post');
    expect(result[1].title).toBe('First Published Post');
    expect(result[0].created_at >= result[1].created_at).toBe(true);
  });

  it('should respect the limit parameter', async () => {
    // Create more posts than the limit
    const posts = Array.from({ length: 5 }, (_, i) => ({
      title: `Post ${i + 1}`,
      excerpt: `This is excerpt for post ${i + 1} with enough text.`,
      content: `This is the full content for post ${i + 1} with sufficient length to meet requirements.`,
      thumbnail_url: `https://example.com/image${i + 1}.jpg`,
      slug: `post-${i + 1}`,
      author: 'Test Author',
      published: true
    }));

    await db.insert(blogPostsTable).values(posts).execute();

    const result = await getRecentBlogPosts(2);

    expect(result).toHaveLength(2);
  });

  it('should use default limit of 3 when no limit specified', async () => {
    // Create 5 published posts
    const posts = Array.from({ length: 5 }, (_, i) => ({
      title: `Post ${i + 1}`,
      excerpt: `This is excerpt for post ${i + 1} with enough text.`,
      content: `This is the full content for post ${i + 1} with sufficient length to meet requirements.`,
      thumbnail_url: `https://example.com/image${i + 1}.jpg`,
      slug: `post-${i + 1}`,
      author: 'Test Author',
      published: true
    }));

    await db.insert(blogPostsTable).values(posts).execute();

    const result = await getRecentBlogPosts();

    expect(result).toHaveLength(3);
  });

  it('should return all blog post fields correctly', async () => {
    await db.insert(blogPostsTable).values(publishedPost1).execute();

    const result = await getRecentBlogPosts();

    expect(result).toHaveLength(1);
    const post = result[0];
    
    expect(post.id).toBeDefined();
    expect(post.title).toBe('First Published Post');
    expect(post.excerpt).toBe(publishedPost1.excerpt);
    expect(post.content).toBe(publishedPost1.content);
    expect(post.thumbnail_url).toBe(publishedPost1.thumbnail_url);
    expect(post.slug).toBe('first-published-post');
    expect(post.author).toBe('John Doe');
    expect(post.published).toBe(true);
    expect(post.created_at).toBeInstanceOf(Date);
    expect(post.updated_at).toBeInstanceOf(Date);
  });
});
