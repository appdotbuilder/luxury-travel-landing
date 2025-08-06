
import { afterEach, beforeEach, describe, expect, it } from 'bun:test';
import { resetDB, createDB } from '../helpers';
import { db } from '../db';
import { blogPostsTable } from '../db/schema';
import { type CreateBlogPostInput } from '../schema';
import { getBlogPosts } from '../handlers/get_blog_posts';

const testBlogPost1: CreateBlogPostInput = {
  title: 'Amazing Travel Tips',
  excerpt: 'Discover the best travel tips for your next adventure',
  content: 'This is the full content of our amazing travel tips blog post with lots of useful information',
  thumbnail_url: 'https://example.com/image1.jpg',
  slug: 'amazing-travel-tips',
  author: 'John Smith',
  published: true
};

const testBlogPost2: CreateBlogPostInput = {
  title: 'Hidden Gems in Europe',
  excerpt: 'Explore lesser-known destinations in Europe that will amaze you',
  content: 'Europe has many hidden gems that most travelers never discover. Here are our top picks',
  thumbnail_url: 'https://example.com/image2.jpg',
  slug: 'hidden-gems-europe',
  author: 'Jane Doe',
  published: false // This should not appear in results
};

const testBlogPost3: CreateBlogPostInput = {
  title: 'Budget Travel Guide',
  excerpt: 'Learn how to travel on a budget without sacrificing quality',
  content: 'Traveling on a budget doesn\'t mean you have to compromise on experiences. Here\'s how',
  thumbnail_url: 'https://example.com/image3.jpg',
  slug: 'budget-travel-guide',
  author: 'Mike Johnson',
  published: true
};

describe('getBlogPosts', () => {
  beforeEach(createDB);
  afterEach(resetDB);

  it('should return empty array when no published blog posts exist', async () => {
    const result = await getBlogPosts();
    expect(result).toEqual([]);
  });

  it('should return only published blog posts', async () => {
    // Create test blog posts - mix of published and unpublished
    await db.insert(blogPostsTable)
      .values([
        testBlogPost1, // published: true
        testBlogPost2, // published: false
        testBlogPost3  // published: true
      ])
      .execute();

    const result = await getBlogPosts();

    // Should only return 2 published posts
    expect(result).toHaveLength(2);
    
    // Verify only published posts are returned
    const titles = result.map(post => post.title);
    expect(titles).toContain('Amazing Travel Tips');
    expect(titles).toContain('Budget Travel Guide');
    expect(titles).not.toContain('Hidden Gems in Europe');

    // Verify all returned posts are published
    result.forEach(post => {
      expect(post.published).toBe(true);
    });
  });

  it('should return posts ordered by creation date (newest first)', async () => {
    // Create posts at different times by inserting separately
    const post1 = await db.insert(blogPostsTable)
      .values(testBlogPost1)
      .returning()
      .execute();

    // Small delay to ensure different timestamps
    await new Promise(resolve => setTimeout(resolve, 10));

    const post3 = await db.insert(blogPostsTable)
      .values(testBlogPost3)
      .returning()
      .execute();

    const result = await getBlogPosts();

    expect(result).toHaveLength(2);
    
    // Newest should be first
    expect(result[0].created_at >= result[1].created_at).toBe(true);
    expect(result[0].title).toBe('Budget Travel Guide'); // This was created second
    expect(result[1].title).toBe('Amazing Travel Tips'); // This was created first
  });

  it('should return complete blog post data', async () => {
    await db.insert(blogPostsTable)
      .values(testBlogPost1)
      .execute();

    const result = await getBlogPosts();
    const post = result[0];

    // Verify all fields are present and correct
    expect(post.id).toBeDefined();
    expect(post.title).toBe('Amazing Travel Tips');
    expect(post.excerpt).toBe('Discover the best travel tips for your next adventure');
    expect(post.content).toBe('This is the full content of our amazing travel tips blog post with lots of useful information');
    expect(post.thumbnail_url).toBe('https://example.com/image1.jpg');
    expect(post.slug).toBe('amazing-travel-tips');
    expect(post.author).toBe('John Smith');
    expect(post.published).toBe(true);
    expect(post.created_at).toBeInstanceOf(Date);
    expect(post.updated_at).toBeInstanceOf(Date);
  });

  it('should handle unpublished posts correctly', async () => {
    // Create only unpublished posts
    await db.insert(blogPostsTable)
      .values([
        { ...testBlogPost1, published: false },
        { ...testBlogPost3, published: false }
      ])
      .execute();

    const result = await getBlogPosts();

    // Should return empty array since no posts are published
    expect(result).toHaveLength(0);
  });
});
