
import { z } from 'zod';

// Destination schema
export const destinationSchema = z.object({
  id: z.number(),
  name: z.string(),
  description: z.string(),
  image_url: z.string(),
  country: z.string(),
  rating: z.number().min(0).max(5),
  featured: z.boolean(),
  created_at: z.coerce.date(),
  updated_at: z.coerce.date()
});

export type Destination = z.infer<typeof destinationSchema>;

export const createDestinationInputSchema = z.object({
  name: z.string().min(1),
  description: z.string(),
  image_url: z.string().url(),
  country: z.string().min(1),
  rating: z.number().min(0).max(5),
  featured: z.boolean().default(false)
});

export type CreateDestinationInput = z.infer<typeof createDestinationInputSchema>;

export const updateDestinationInputSchema = z.object({
  id: z.number(),
  name: z.string().min(1).optional(),
  description: z.string().optional(),
  image_url: z.string().url().optional(),
  country: z.string().min(1).optional(),
  rating: z.number().min(0).max(5).optional(),
  featured: z.boolean().optional()
});

export type UpdateDestinationInput = z.infer<typeof updateDestinationInputSchema>;

// Travel Deal schema
export const travelDealSchema = z.object({
  id: z.number(),
  title: z.string(),
  description: z.string(),
  image_url: z.string(),
  price: z.number(),
  original_price: z.number().nullable(),
  destination_id: z.number(),
  duration_days: z.number().int(),
  active: z.boolean(),
  created_at: z.coerce.date(),
  updated_at: z.coerce.date()
});

export type TravelDeal = z.infer<typeof travelDealSchema>;

export const createTravelDealInputSchema = z.object({
  title: z.string().min(1),
  description: z.string(),
  image_url: z.string().url(),
  price: z.number().positive(),
  original_price: z.number().positive().nullable(),
  destination_id: z.number(),
  duration_days: z.number().int().positive(),
  active: z.boolean().default(true)
});

export type CreateTravelDealInput = z.infer<typeof createTravelDealInputSchema>;

export const updateTravelDealInputSchema = z.object({
  id: z.number(),
  title: z.string().min(1).optional(),
  description: z.string().optional(),
  image_url: z.string().url().optional(),
  price: z.number().positive().optional(),
  original_price: z.number().positive().nullable().optional(),
  destination_id: z.number().optional(),
  duration_days: z.number().int().positive().optional(),
  active: z.boolean().optional()
});

export type UpdateTravelDealInput = z.infer<typeof updateTravelDealInputSchema>;

// Testimonial schema
export const testimonialSchema = z.object({
  id: z.number(),
  user_name: z.string(),
  user_avatar: z.string().nullable(),
  content: z.string(),
  rating: z.number().min(1).max(5),
  location: z.string().nullable(),
  active: z.boolean(),
  created_at: z.coerce.date(),
  updated_at: z.coerce.date()
});

export type Testimonial = z.infer<typeof testimonialSchema>;

export const createTestimonialInputSchema = z.object({
  user_name: z.string().min(1),
  user_avatar: z.string().url().nullable(),
  content: z.string().min(10),
  rating: z.number().int().min(1).max(5),
  location: z.string().nullable(),
  active: z.boolean().default(true)
});

export type CreateTestimonialInput = z.infer<typeof createTestimonialInputSchema>;

export const updateTestimonialInputSchema = z.object({
  id: z.number(),
  user_name: z.string().min(1).optional(),
  user_avatar: z.string().url().nullable().optional(),
  content: z.string().min(10).optional(),
  rating: z.number().int().min(1).max(5).optional(),
  location: z.string().nullable().optional(),
  active: z.boolean().optional()
});

export type UpdateTestimonialInput = z.infer<typeof updateTestimonialInputSchema>;

// Blog Post schema
export const blogPostSchema = z.object({
  id: z.number(),
  title: z.string(),
  excerpt: z.string(),
  content: z.string(),
  thumbnail_url: z.string(),
  slug: z.string(),
  author: z.string(),
  published: z.boolean(),
  created_at: z.coerce.date(),
  updated_at: z.coerce.date()
});

export type BlogPost = z.infer<typeof blogPostSchema>;

export const createBlogPostInputSchema = z.object({
  title: z.string().min(1),
  excerpt: z.string().min(10),
  content: z.string().min(50),
  thumbnail_url: z.string().url(),
  slug: z.string().min(1),
  author: z.string().min(1),
  published: z.boolean().default(false)
});

export type CreateBlogPostInput = z.infer<typeof createBlogPostInputSchema>;

export const updateBlogPostInputSchema = z.object({
  id: z.number(),
  title: z.string().min(1).optional(),
  excerpt: z.string().min(10).optional(),
  content: z.string().min(50).optional(),
  thumbnail_url: z.string().url().optional(),
  slug: z.string().min(1).optional(),
  author: z.string().min(1).optional(),
  published: z.boolean().optional()
});

export type UpdateBlogPostInput = z.infer<typeof updateBlogPostInputSchema>;

// Newsletter Subscription schema
export const newsletterSubscriptionSchema = z.object({
  id: z.number(),
  email: z.string(),
  subscribed_at: z.coerce.date(),
  active: z.boolean()
});

export type NewsletterSubscription = z.infer<typeof newsletterSubscriptionSchema>;

export const createNewsletterSubscriptionInputSchema = z.object({
  email: z.string().email()
});

export type CreateNewsletterSubscriptionInput = z.infer<typeof createNewsletterSubscriptionInputSchema>;

// Trip Planning schema
export const tripPlanSchema = z.object({
  id: z.number(),
  destination: z.string(),
  start_date: z.coerce.date(),
  end_date: z.coerce.date(),
  travelers: z.number().int(),
  email: z.string(),
  phone: z.string().nullable(),
  budget: z.number().nullable(),
  created_at: z.coerce.date()
});

export type TripPlan = z.infer<typeof tripPlanSchema>;

export const createTripPlanInputSchema = z.object({
  destination: z.string().min(1),
  start_date: z.coerce.date(),
  end_date: z.coerce.date(),
  travelers: z.number().int().min(1),
  email: z.string().email(),
  phone: z.string().nullable(),
  budget: z.number().positive().nullable()
});

export type CreateTripPlanInput = z.infer<typeof createTripPlanInputSchema>;
