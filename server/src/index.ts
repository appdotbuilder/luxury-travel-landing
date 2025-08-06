
import { initTRPC } from '@trpc/server';
import { createHTTPServer } from '@trpc/server/adapters/standalone';
import 'dotenv/config';
import cors from 'cors';
import superjson from 'superjson';
import { z } from 'zod';

// Import schemas
import {
  createDestinationInputSchema,
  updateDestinationInputSchema,
  createTravelDealInputSchema,
  updateTravelDealInputSchema,
  createTestimonialInputSchema,
  updateTestimonialInputSchema,
  createBlogPostInputSchema,
  updateBlogPostInputSchema,
  createNewsletterSubscriptionInputSchema,
  createTripPlanInputSchema
} from './schema';

// Import handlers
import { createDestination } from './handlers/create_destination';
import { getDestinations } from './handlers/get_destinations';
import { getFeaturedDestinations } from './handlers/get_featured_destinations';
import { updateDestination } from './handlers/update_destination';
import { deleteDestination } from './handlers/delete_destination';
import { createTravelDeal } from './handlers/create_travel_deal';
import { getTravelDeals } from './handlers/get_travel_deals';
import { updateTravelDeal } from './handlers/update_travel_deal';
import { deleteTravelDeal } from './handlers/delete_travel_deal';
import { createTestimonial } from './handlers/create_testimonial';
import { getTestimonials } from './handlers/get_testimonials';
import { updateTestimonial } from './handlers/update_testimonial';
import { deleteTestimonial } from './handlers/delete_testimonial';
import { createBlogPost } from './handlers/create_blog_post';
import { getBlogPosts } from './handlers/get_blog_posts';
import { getRecentBlogPosts } from './handlers/get_recent_blog_posts';
import { updateBlogPost } from './handlers/update_blog_post';
import { deleteBlogPost } from './handlers/delete_blog_post';
import { createNewsletterSubscription } from './handlers/create_newsletter_subscription';
import { createTripPlan } from './handlers/create_trip_plan';

const t = initTRPC.create({
  transformer: superjson,
});

const publicProcedure = t.procedure;
const router = t.router;

const appRouter = router({
  healthcheck: publicProcedure.query(() => {
    return { status: 'ok', timestamp: new Date().toISOString() };
  }),

  // Destination routes
  createDestination: publicProcedure
    .input(createDestinationInputSchema)
    .mutation(({ input }) => createDestination(input)),
  
  getDestinations: publicProcedure
    .query(() => getDestinations()),
    
  getFeaturedDestinations: publicProcedure
    .query(() => getFeaturedDestinations()),
    
  updateDestination: publicProcedure
    .input(updateDestinationInputSchema)
    .mutation(({ input }) => updateDestination(input)),
    
  deleteDestination: publicProcedure
    .input(z.object({ id: z.number() }))
    .mutation(({ input }) => deleteDestination(input.id)),

  // Travel Deal routes
  createTravelDeal: publicProcedure
    .input(createTravelDealInputSchema)
    .mutation(({ input }) => createTravelDeal(input)),
    
  getTravelDeals: publicProcedure
    .query(() => getTravelDeals()),
    
  updateTravelDeal: publicProcedure
    .input(updateTravelDealInputSchema)
    .mutation(({ input }) => updateTravelDeal(input)),
    
  deleteTravelDeal: publicProcedure
    .input(z.object({ id: z.number() }))
    .mutation(({ input }) => deleteTravelDeal(input.id)),

  // Testimonial routes
  createTestimonial: publicProcedure
    .input(createTestimonialInputSchema)
    .mutation(({ input }) => createTestimonial(input)),
    
  getTestimonials: publicProcedure
    .query(() => getTestimonials()),
    
  updateTestimonial: publicProcedure
    .input(updateTestimonialInputSchema)
    .mutation(({ input }) => updateTestimonial(input)),
    
  deleteTestimonial: publicProcedure
    .input(z.object({ id: z.number() }))
    .mutation(({ input }) => deleteTestimonial(input.id)),

  // Blog Post routes
  createBlogPost: publicProcedure
    .input(createBlogPostInputSchema)
    .mutation(({ input }) => createBlogPost(input)),
    
  getBlogPosts: publicProcedure
    .query(() => getBlogPosts()),
    
  getRecentBlogPosts: publicProcedure
    .input(z.object({ limit: z.number().optional() }))
    .query(({ input }) => getRecentBlogPosts(input.limit)),
    
  updateBlogPost: publicProcedure
    .input(updateBlogPostInputSchema)
    .mutation(({ input }) => updateBlogPost(input)),
    
  deleteBlogPost: publicProcedure
    .input(z.object({ id: z.number() }))
    .mutation(({ input }) => deleteBlogPost(input.id)),

  // Newsletter and Trip Planning routes
  subscribeNewsletter: publicProcedure
    .input(createNewsletterSubscriptionInputSchema)
    .mutation(({ input }) => createNewsletterSubscription(input)),
    
  createTripPlan: publicProcedure
    .input(createTripPlanInputSchema)
    .mutation(({ input }) => createTripPlan(input)),
});

export type AppRouter = typeof appRouter;

async function start() {
  const port = process.env['SERVER_PORT'] || 2022;
  const server = createHTTPServer({
    middleware: (req, res, next) => {
      cors()(req, res,  next);
    },
    router: appRouter,
    createContext() {
      return {};
    },
  });
  server.listen(port);
  console.log(`TRPC server listening at port: ${port}`);
}

start();
