
import { serial, text, pgTable, timestamp, numeric, integer, boolean } from 'drizzle-orm/pg-core';
import { relations } from 'drizzle-orm';

export const destinationsTable = pgTable('destinations', {
  id: serial('id').primaryKey(),
  name: text('name').notNull(),
  description: text('description').notNull(),
  image_url: text('image_url').notNull(),
  country: text('country').notNull(),
  rating: numeric('rating', { precision: 2, scale: 1 }).notNull(),
  featured: boolean('featured').default(false).notNull(),
  created_at: timestamp('created_at').defaultNow().notNull(),
  updated_at: timestamp('updated_at').defaultNow().notNull()
});

export const travelDealsTable = pgTable('travel_deals', {
  id: serial('id').primaryKey(),
  title: text('title').notNull(),
  description: text('description').notNull(),
  image_url: text('image_url').notNull(),
  price: numeric('price', { precision: 10, scale: 2 }).notNull(),
  original_price: numeric('original_price', { precision: 10, scale: 2 }),
  destination_id: integer('destination_id').references(() => destinationsTable.id).notNull(),
  duration_days: integer('duration_days').notNull(),
  active: boolean('active').default(true).notNull(),
  created_at: timestamp('created_at').defaultNow().notNull(),
  updated_at: timestamp('updated_at').defaultNow().notNull()
});

export const testimonialsTable = pgTable('testimonials', {
  id: serial('id').primaryKey(),
  user_name: text('user_name').notNull(),
  user_avatar: text('user_avatar'),
  content: text('content').notNull(),
  rating: integer('rating').notNull(),
  location: text('location'),
  active: boolean('active').default(true).notNull(),
  created_at: timestamp('created_at').defaultNow().notNull(),
  updated_at: timestamp('updated_at').defaultNow().notNull()
});

export const blogPostsTable = pgTable('blog_posts', {
  id: serial('id').primaryKey(),
  title: text('title').notNull(),
  excerpt: text('excerpt').notNull(),
  content: text('content').notNull(),
  thumbnail_url: text('thumbnail_url').notNull(),
  slug: text('slug').notNull(),
  author: text('author').notNull(),
  published: boolean('published').default(false).notNull(),
  created_at: timestamp('created_at').defaultNow().notNull(),
  updated_at: timestamp('updated_at').defaultNow().notNull()
});

export const newsletterSubscriptionsTable = pgTable('newsletter_subscriptions', {
  id: serial('id').primaryKey(),
  email: text('email').notNull(),
  subscribed_at: timestamp('subscribed_at').defaultNow().notNull(),
  active: boolean('active').default(true).notNull()
});

export const tripPlansTable = pgTable('trip_plans', {
  id: serial('id').primaryKey(),
  destination: text('destination').notNull(),
  start_date: timestamp('start_date').notNull(),
  end_date: timestamp('end_date').notNull(),
  travelers: integer('travelers').notNull(),
  email: text('email').notNull(),
  phone: text('phone'),
  budget: numeric('budget', { precision: 10, scale: 2 }),
  created_at: timestamp('created_at').defaultNow().notNull()
});

// Define relations
export const destinationsRelations = relations(destinationsTable, ({ many }) => ({
  travelDeals: many(travelDealsTable),
}));

export const travelDealsRelations = relations(travelDealsTable, ({ one }) => ({
  destination: one(destinationsTable, {
    fields: [travelDealsTable.destination_id],
    references: [destinationsTable.id],
  }),
}));

// Export all tables for relation queries
export const tables = {
  destinations: destinationsTable,
  travelDeals: travelDealsTable,
  testimonials: testimonialsTable,
  blogPosts: blogPostsTable,
  newsletterSubscriptions: newsletterSubscriptionsTable,
  tripPlans: tripPlansTable
};
