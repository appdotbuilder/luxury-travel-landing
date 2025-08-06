
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Card, CardContent } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Calendar } from '@/components/ui/calendar';
import { Popover, PopoverContent, PopoverTrigger } from '@/components/ui/popover';
import { trpc } from '@/utils/trpc';
import { useState, useEffect, useCallback } from 'react';
import { CalendarIcon, Star, MapPin, Clock, Menu, X, Facebook, Instagram, Twitter, Mail, Phone, MessageCircle } from 'lucide-react';
import { cn } from '@/lib/utils';
import { format } from 'date-fns';
// Using type-only imports for better TypeScript compliance
import type { 
  Destination, 
  TravelDeal, 
  Testimonial, 
  BlogPost, 
  CreateTripPlanInput
} from '../../server/src/schema';

function App() {
  // State for data fetching
  const [destinations, setDestinations] = useState<Destination[]>([]);
  const [travelDeals, setTravelDeals] = useState<TravelDeal[]>([]);
  const [testimonials, setTestimonials] = useState<Testimonial[]>([]);
  const [blogPosts, setBlogPosts] = useState<BlogPost[]>([]);
  
  // State for forms
  const [tripPlanData, setTripPlanData] = useState<CreateTripPlanInput>({
    destination: '',
    start_date: new Date(),
    end_date: new Date(),
    travelers: 2,
    email: '',
    phone: null,
    budget: null
  });
  
  const [newsletterEmail, setNewsletterEmail] = useState('');
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);

  // Sample data for demonstration (since handlers return empty arrays)
  const getSampleData = useCallback(() => {
    const sampleDestinations: Destination[] = [
      {
        id: 1,
        name: 'Santorini',
        description: 'Experience the breathtaking sunsets and pristine beaches of this Greek island paradise.',
        image_url: 'https://images.unsplash.com/photo-1570077188670-e3a8d69ac5ff?w=800&h=600&fit=crop',
        country: 'Greece',
        rating: 4.9,
        featured: true,
        created_at: new Date(),
        updated_at: new Date()
      },
      {
        id: 2,
        name: 'Bali',
        description: 'Discover ancient temples, lush rice terraces, and vibrant culture in Indonesia.',
        image_url: 'https://images.unsplash.com/photo-1537953773345-d172ccf13cf1?w=800&h=600&fit=crop',
        country: 'Indonesia',
        rating: 4.8,
        featured: true,
        created_at: new Date(),
        updated_at: new Date()
      },
      {
        id: 3,
        name: 'Maldives',
        description: 'Indulge in overwater bungalows and crystal-clear waters in this tropical haven.',
        image_url: 'https://images.unsplash.com/photo-1544551763-46a013bb70d5?w=800&h=600&fit=crop',
        country: 'Maldives',
        rating: 4.9,
        featured: true,
        created_at: new Date(),
        updated_at: new Date()
      },
      {
        id: 4,
        name: 'Swiss Alps',
        description: 'Marvel at majestic mountain peaks and charming alpine villages.',
        image_url: 'https://images.unsplash.com/photo-1506905925346-21bda4d32df4?w=800&h=600&fit=crop',
        country: 'Switzerland',
        rating: 4.7,
        featured: false,
        created_at: new Date(),
        updated_at: new Date()
      }
    ];

    const sampleDeals: TravelDeal[] = [
      {
        id: 1,
        title: '7 Days in Paradise - Maldives',
        description: 'All-inclusive luxury resort with overwater villa, spa treatments, and private beach access.',
        image_url: 'https://images.unsplash.com/photo-1544551763-46a013bb70d5?w=800&h=600&fit=crop',
        price: 3499,
        original_price: 4299,
        destination_id: 3,
        duration_days: 7,
        active: true,
        created_at: new Date(),
        updated_at: new Date()
      },
      {
        id: 2,
        title: 'Greek Island Hopping Adventure',
        description: 'Explore Santorini, Mykonos, and Crete with guided tours and luxury accommodations.',
        image_url: 'https://images.unsplash.com/photo-1570077188670-e3a8d69ac5ff?w=800&h=600&fit=crop',
        price: 2299,
        original_price: 2899,
        destination_id: 1,
        duration_days: 10,
        active: true,
        created_at: new Date(),
        updated_at: new Date()
      },
      {
        id: 3,
        title: 'Bali Cultural Experience',
        description: 'Immerse yourself in Balinese culture with temple visits, cooking classes, and jungle treks.',
        image_url: 'https://images.unsplash.com/photo-1537953773345-d172ccf13cf1?w=800&h=600&fit=crop',
        price: 1899,
        original_price: null,
        destination_id: 2,
        duration_days: 8,
        active: true,
        created_at: new Date(),
        updated_at: new Date()
      }
    ];

    const sampleTestimonials: Testimonial[] = [
      {
        id: 1,
        user_name: 'Sarah Johnson',
        user_avatar: 'https://images.unsplash.com/photo-1494790108755-2616b612b898?w=100&h=100&fit=crop&crop=face',
        content: 'The most incredible vacation of my life! Every detail was perfectly planned, and the destinations exceeded all expectations.',
        rating: 5,
        location: 'New York, USA',
        active: true,
        created_at: new Date(),
        updated_at: new Date()
      },
      {
        id: 2,
        user_name: 'Michael Chen',
        user_avatar: 'https://images.unsplash.com/photo-1472099645785-5658abf4ff4e?w=100&h=100&fit=crop&crop=face',
        content: 'Professional service, breathtaking locations, and unforgettable memories. I cannot recommend this travel company enough!',
        rating: 5,
        location: 'San Francisco, USA',
        active: true,
        created_at: new Date(),
        updated_at: new Date()
      },
      {
        id: 3,
        user_name: 'Emma Williams',
        user_avatar: 'https://images.unsplash.com/photo-1438761681033-6461ffad8d80?w=100&h=100&fit=crop&crop=face',
        content: 'From luxury accommodations to unique experiences, everything was flawless. This trip changed my perspective on travel.',
        rating: 5,
        location: 'London, UK',
        active: true,
        created_at: new Date(),
        updated_at: new Date()
      }
    ];

    const sampleBlogPosts: BlogPost[] = [
      {
        id: 1,
        title: '10 Hidden Gems in Southeast Asia',
        excerpt: 'Discover off-the-beaten-path destinations that offer authentic cultural experiences and stunning natural beauty.',
        content: 'Full blog content here...',
        thumbnail_url: 'https://images.unsplash.com/photo-1528181304800-259b08848526?w=800&h=600&fit=crop',
        slug: 'hidden-gems-southeast-asia',
        author: 'Travel Expert',
        published: true,
        created_at: new Date(),
        updated_at: new Date()
      },
      {
        id: 2,
        title: 'Luxury Travel: Worth the Investment?',
        excerpt: 'Exploring the benefits of premium travel experiences and how they create lasting memories.',
        content: 'Full blog content here...',
        thumbnail_url: 'https://images.unsplash.com/photo-1551218808-94e220e084d2?w=800&h=600&fit=crop',
        slug: 'luxury-travel-investment',
        author: 'Luxury Travel Specialist',
        published: true,
        created_at: new Date(),
        updated_at: new Date()
      },
      {
        id: 3,
        title: 'Sustainable Tourism: Travel Responsibly',
        excerpt: 'How to make environmentally conscious choices while exploring the world.',
        content: 'Full blog content here...',
        thumbnail_url: 'https://images.unsplash.com/photo-1518710843675-2540dd79065c?w=800&h=600&fit=crop',
        slug: 'sustainable-tourism',
        author: 'Eco Travel Writer',
        published: true,
        created_at: new Date(),
        updated_at: new Date()
      }
    ];

    return { sampleDestinations, sampleDeals, sampleTestimonials, sampleBlogPosts };
  }, []);

  // Load data from API (currently using sample data as handlers return empty arrays)
  const loadData = useCallback(async () => {
    try {
      const [destinationsResult, dealsResult, testimonialsResult, blogPostsResult] = await Promise.all([
        trpc.getDestinations.query(),
        trpc.getTravelDeals.query(),
        trpc.getTestimonials.query(),
        trpc.getRecentBlogPosts.query({ limit: 3 })
      ]);

      const { sampleDestinations, sampleDeals, sampleTestimonials, sampleBlogPosts } = getSampleData();

      // Use API data if available, otherwise use sample data for demonstration
      setDestinations(destinationsResult.length > 0 ? destinationsResult : sampleDestinations);
      setTravelDeals(dealsResult.length > 0 ? dealsResult : sampleDeals);
      setTestimonials(testimonialsResult.length > 0 ? testimonialsResult : sampleTestimonials);
      setBlogPosts(blogPostsResult.length > 0 ? blogPostsResult : sampleBlogPosts);
    } catch (error) {
      console.error('Failed to load data:', error);
      // Use sample data on error
      const { sampleDestinations, sampleDeals, sampleTestimonials, sampleBlogPosts } = getSampleData();
      setDestinations(sampleDestinations);
      setTravelDeals(sampleDeals);
      setTestimonials(sampleTestimonials);
      setBlogPosts(sampleBlogPosts);
    }
  }, [getSampleData]);

  useEffect(() => {
    loadData();
  }, [loadData]);

  const handleTripPlanSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsSubmitting(true);
    try {
      await trpc.createTripPlan.mutate(tripPlanData);
      alert('Trip plan submitted successfully! We will contact you soon.');
      setTripPlanData({
        destination: '',
        start_date: new Date(),
        end_date: new Date(),
        travelers: 2,
        email: '',
        phone: null,
        budget: null
      });
    } catch (error) {
      console.error('Failed to submit trip plan:', error);
      alert('Failed to submit trip plan. Please try again.');
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleNewsletterSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      await trpc.subscribeNewsletter.mutate({ email: newsletterEmail });
      alert('Successfully subscribed to our newsletter!');
      setNewsletterEmail('');
    } catch (error) {
      console.error('Failed to subscribe:', error);
      alert('Failed to subscribe. Please try again.');
    }
  };

  const renderStars = (rating: number) => {
    return Array.from({ length: 5 }, (_, i) => (
      <Star
        key={i}
        className={cn(
          'w-4 h-4',
          i < Math.floor(rating) ? 'fill-yellow-400 text-yellow-400' : 'text-gray-300'
        )}
      />
    ));
  };

  return (
    <div className="min-h-screen bg-white">
      {/* Navigation */}
      <nav className="fixed top-0 left-0 right-0 bg-white/95 backdrop-blur-sm shadow-sm z-50">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex justify-between items-center h-16">
            <div className="flex items-center">
              <div className="flex-shrink-0">
                <h1 className="text-2xl font-bold bg-gradient-to-r from-blue-600 to-purple-600 bg-clip-text text-transparent">
                  ✈️ Wanderlust
                </h1>
              </div>
            </div>
            
            {/* Desktop Navigation */}
            <div className="hidden md:block">
              <div className="flex items-baseline space-x-8">
                {['Home', 'Destinations', 'Deals', 'Blogs', 'Contact'].map((item) => (
                  <a
                    key={item}
                    href={`#${item.toLowerCase()}`}
                    className="text-gray-700 hover:text-blue-600 px-3 py-2 text-sm font-medium transition-colors"
                  >
                    {item}
                  </a>
                ))}
              </div>
            </div>

            {/* Mobile menu button */}
            <div className="md:hidden">
              <Button
                variant="ghost"
                onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
              >
                {mobileMenuOpen ? <X className="h-6 w-6" /> : <Menu className="h-6 w-6" />}
              </Button>
            </div>
          </div>
        </div>

        {/* Mobile Navigation */}
        {mobileMenuOpen && (
          <div className="md:hidden bg-white border-t">
            <div className="px-2 pt-2 pb-3 space-y-1 sm:px-3">
              {['Home', 'Destinations', 'Deals', 'Blogs', 'Contact'].map((item) => (
                <a
                  key={item}
                  href={`#${item.toLowerCase()}`}
                  className="text-gray-700 hover:text-blue-600 block px-3 py-2 text-base font-medium"
                  onClick={() => setMobileMenuOpen(false)}
                >
                  {item}
                </a>
              ))}
            </div>
          </div>
        )}
      </nav>

      {/* Hero Section */}
      <section className="relative h-screen flex items-center justify-center overflow-hidden">
        <div 
          className="absolute inset-0 bg-cover bg-center bg-no-repeat"
          style={{
            backgroundImage: 'url(https://images.unsplash.com/photo-1488646953014-85cb44e25828?w=1920&h=1080&fit=crop)'
          }}
        >
          <div className="absolute inset-0 bg-black/40"></div>
        </div>
        
        <div className="relative z-10 text-center text-white max-w-4xl mx-auto px-4">
          <h1 className="text-5xl md:text-7xl font-bold mb-6 leading-tight">
            Discover Your Next
            <span className="bg-gradient-to-r from-blue-400 to-purple-400 bg-clip-text text-transparent block">
              Adventure
            </span>
          </h1>
          <p className="text-xl md:text-2xl mb-8 text-gray-200">
            Luxury travel experiences crafted for the discerning explorer
          </p>
          <Button 
            size="lg" 
            className="bg-gradient-to-r from-blue-600 to-purple-600 hover:from-blue-700 hover:to-purple-700 text-white px-8 py-4 text-lg font-semibold rounded-full shadow-2xl transform hover:scale-105 transition-all duration-300"
          >
            Plan Your Trip ✨
          </Button>
        </div>
      </section>

      {/* Popular Destinations */}
      <section id="destinations" className="py-20 bg-gray-50">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center mb-16">
            <h2 className="text-4xl font-bold text-gray-900 mb-4">Popular Destinations</h2>
            <p className="text-xl text-gray-600 max-w-2xl mx-auto">
              Explore our handpicked collection of breathtaking destinations around the world
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-8">
            {destinations.map((destination: Destination) => (
              <Card key={destination.id} className="group overflow-hidden shadow-lg hover:shadow-2xl transition-all duration-300 transform hover:-translate-y-2">
                <div className="relative overflow-hidden">
                  <img
                    src={destination.image_url}
                    alt={destination.name}
                    className="w-full h-64 object-cover group-hover:scale-110 transition-transform duration-300"
                  />
                  <div className="absolute top-4 right-4">
                    <Badge className="bg-white/90 text-gray-900">
                      <MapPin className="w-3 h-3 mr-1" />
                      {destination.country}
                    </Badge>
                  </div>
                  {destination.featured && (
                    <div className="absolute top-4 left-4">
                      <Badge className="bg-gradient-to-r from-yellow-400 to-orange-400 text-white">
                        ⭐ Featured
                      </Badge>
                    </div>
                  )}
                </div>
                <CardContent className="p-6">
                  <div className="flex justify-between items-start mb-2">
                    <h3 className="text-xl font-bold text-gray-900">{destination.name}</h3>
                    <div className="flex items-center">
                      {renderStars(destination.rating)}
                      <span className="ml-1 text-sm text-gray-600">({destination.rating})</span>
                    </div>
                  </div>
                  <p className="text-gray-600">{destination.description}</p>
                </CardContent>
              </Card>
            ))}
          </div>
        </div>
      </section>

      {/* Trip Planner */}
      <section className="py-20 bg-gradient-to-br from-blue-50 to-indigo-100">
        <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center mb-12">
            <h2 className="text-4xl font-bold text-gray-900 mb-4">Plan Your Perfect Trip</h2>
            <p className="text-xl text-gray-600">
              Tell us your dream destination and we'll craft the perfect itinerary
            </p>
          </div>

          <Card className="shadow-2xl">
            <CardContent className="p-8">
              <form onSubmit={handleTripPlanSubmit} className="space-y-6">
                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                  <div>
                    <label className="block text-sm font-semibold text-gray-900 mb-2">
                      Destination
                    </label>
                    <Input
                      placeholder="Where would you like to go?"
                      value={tripPlanData.destination}
                      onChange={(e: React.ChangeEvent<HTMLInputElement>) =>
                        setTripPlanData((prev: CreateTripPlanInput) => ({ ...prev, destination: e.target.value }))
                      }
                      required
                      className="h-12"
                    />
                  </div>

                  <div>
                    <label className="block text-sm font-semibold text-gray-900 mb-2">
                      Number of Travelers
                    </label>
                    <Input
                      type="number"
                      min="1"
                      max="20"
                      value={tripPlanData.travelers}
                      onChange={(e: React.ChangeEvent<HTMLInputElement>) =>
                        setTripPlanData((prev: CreateTripPlanInput) => ({ ...prev, travelers: parseInt(e.target.value) || 1 }))
                      }
                      required
                      className="h-12"
                    />
                  </div>

                  <div>
                    <label className="block text-sm font-semibold text-gray-900 mb-2">
                      Start Date
                    </label>
                    <Popover>
                      <PopoverTrigger asChild>
                        <Button
                          variant="outline"
                          className={cn(
                            "w-full h-12 justify-start text-left font-normal",
                            !tripPlanData.start_date && "text-muted-foreground"
                          )}
                        >
                          <CalendarIcon className="mr-2 h-4 w-4" />
                          {tripPlanData.start_date ? format(tripPlanData.start_date, "PPP") : "Select start date"}
                        </Button>
                      </PopoverTrigger>
                      <PopoverContent className="w-auto p-0">
                        <Calendar
                          mode="single"
                          selected={tripPlanData.start_date}
                          onSelect={(date) =>
                            setTripPlanData((prev: CreateTripPlanInput) => ({ ...prev, start_date: date || new Date() }))
                          }
                          disabled={(date) => date < new Date()}
                          initialFocus
                        />
                      </PopoverContent>
                    </Popover>
                  </div>

                  <div>
                    <label className="block text-sm font-semibold text-gray-900 mb-2">
                      End Date
                    </label>
                    <Popover>
                      <PopoverTrigger asChild>
                        <Button
                          variant="outline"
                          className={cn(
                            "w-full h-12 justify-start text-left font-normal",
                            !tripPlanData.end_date && "text-muted-foreground"
                          )}
                        >
                          <CalendarIcon className="mr-2 h-4 w-4" />
                          {tripPlanData.end_date ? format(tripPlanData.end_date, "PPP") : "Select end date"}
                        </Button>
                      </PopoverTrigger>
                      <PopoverContent className="w-auto p-0">
                        <Calendar
                          mode="single"
                          selected={tripPlanData.end_date}
                          onSelect={(date) =>
                            setTripPlanData((prev: CreateTripPlanInput) => ({ ...prev, end_date: date || new Date() }))
                          }
                          disabled={(date) => date < tripPlanData.start_date}
                          initialFocus
                        />
                      </PopoverContent>
                    </Popover>
                  </div>

                  <div>
                    <label className="block text-sm font-semibold text-gray-900 mb-2">
                      Email Address
                    </label>
                    <Input
                      type="email"
                      placeholder="your@email.com"
                      value={tripPlanData.email}
                      onChange={(e: React.ChangeEvent<HTMLInputElement>) =>
                        setTripPlanData((prev: CreateTripPlanInput) => ({ ...prev, email: e.target.value }))
                      }
                      required
                      className="h-12"
                    />
                  </div>

                  <div>
                    <label className="block text-sm font-semibold text-gray-900 mb-2">
                      Budget (Optional)
                    </label>
                    <Input
                      type="number"
                      placeholder="$5000"
                      value={tripPlanData.budget || ''}
                      onChange={(e: React.ChangeEvent<HTMLInputElement>) =>
                        setTripPlanData((prev: CreateTripPlanInput) => ({ ...prev, budget: e.target.value ? parseFloat(e.target.value) : null }))
                      }
                      className="h-12"
                    />
                  </div>
                </div>

                <Button 
                  type="submit" 
                  disabled={isSubmitting}
                  className="w-full h-12 bg-gradient-to-r from-blue-600 to-purple-600 hover:from-blue-700 hover:to-purple-700 text-white font-semibold text-lg"
                >
                  {isSubmitting ? 'Submitting...' : 'Get My Custom Itinerary 🗺️'}
                </Button>
              </form>
            </CardContent>
          </Card>
        </div>
      </section>

      {/* Best Travel Deals */}
      <section id="deals" className="py-20 bg-white">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center mb-16">
            <h2 className="text-4xl font-bold text-gray-900 mb-4">Best Travel Deals</h2>
            <p className="text-xl text-gray-600 max-w-2xl mx-auto">
              Exclusive packages and unbeatable prices for your next adventure
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
            {travelDeals.map((deal: TravelDeal) => (
              <Card key={deal.id} className="group overflow-hidden shadow-lg hover:shadow-2xl transition-all duration-300">
                <div className="relative overflow-hidden">
                  <img
                    src={deal.image_url}
                    alt={deal.title}
                    className="w-full h-64 object-cover group-hover:scale-110 transition-transform duration-300"
                  />
                  {deal.original_price && (
                    <div className="absolute top-4 right-4">
                      <Badge className="bg-red-500 text-white">
                        Save ${(deal.original_price - deal.price).toFixed(0)}
                      </Badge>
                    </div>
                  )}
                  <div className="absolute bottom-4 left-4">
                    <Badge className="bg-white/90 text-gray-900">
                      <Clock className="w-3 h-3 mr-1" />
                      {deal.duration_days} days
                    </Badge>
                  </div>
                </div>
                <CardContent className="p-6">
                  <h3 className="text-xl font-bold text-gray-900 mb-2">{deal.title}</h3>
                  <p className="text-gray-600 mb-4">{deal.description}</p>
                  <div className="flex justify-between items-center">
                    <div className="flex items-center space-x-2">
                      <span className="text-2xl font-bold text-green-600">${deal.price}</span>
                      {deal.original_price && (
                        <span className="text-lg text-gray-500 line-through">${deal.original_price}</span>
                      )}
                    </div>
                    <Button className="bg-gradient-to-r from-green-600 to-blue-600 hover:from-green-700 hover:to-blue-700">
                      Book Now
                    </Button>
                  </div>
                </CardContent>
              </Card>
            ))}
          </div>
        </div>
      </section>

      {/* User Testimonials */}
      <section className="py-20 bg-gradient-to-br from-purple-50 to-pink-50">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center mb-16">
            <h2 className="text-4xl font-bold text-gray-900 mb-4">What Our Travelers Say</h2>
            <p className="text-xl text-gray-600 max-w-2xl mx-auto">
              Real experiences from real travelers who trusted us with their adventures
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
            {testimonials.map((testimonial: Testimonial) => (
              <Card key={testimonial.id} className="shadow-lg hover:shadow-xl transition-shadow duration-300">
                <CardContent className="p-6">
                  <div className="flex items-center mb-4">
                    <img
                      src={testimonial.user_avatar || 'https://images.unsplash.com/photo-1472099645785-5658abf4ff4e?w=100&h=100&fit=crop&crop=face'}
                      alt={testimonial.user_name}
                      className="w-12 h-12 rounded-full object-cover mr-4"
                    />
                    <div>
                      <h4 className="font-semibold text-gray-900">{testimonial.user_name}</h4>
                      <p className="text-sm text-gray-600">{testimonial.location || 'Verified Traveler'}</p>
                    </div>
                  </div>
                  <div className="flex mb-4">
                    {renderStars(testimonial.rating)}
                  </div>
                  <p className="text-gray-700 italic">"{testimonial.content}"</p>
                </CardContent>
              </Card>
            ))}
          </div>
        </div>
      </section>

      {/* Blog Previews */}
      <section id="blogs" className="py-20 bg-white">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center mb-16">
            <h2 className="text-4xl font-bold text-gray-900 mb-4">Travel Inspiration</h2>
            <p className="text-xl text-gray-600 max-w-2xl mx-auto">
              Discover insider tips, hidden gems, and travel stories from our experts
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
            {blogPosts.map((post: BlogPost) => (
              <Card key={post.id} className="group overflow-hidden shadow-lg hover:shadow-2xl transition-all duration-300">
                <div className="relative overflow-hidden">
                  <img
                    src={post.thumbnail_url}
                    alt={post.title}
                    className="w-full h-48 object-cover group-hover:scale-110 transition-transform duration-300"
                  />
                </div>
                <CardContent className="p-6">
                  <h3 className="text-xl font-bold text-gray-900 mb-2 group-hover:text-blue-600 transition-colors">
                    {post.title}
                  </h3>
                  <p className="text-gray-600 mb-4">{post.excerpt}</p>
                  <div className="flex justify-between items-center">
                    <span className="text-sm text-gray-500">By {post.author}</span>
                    <Button variant="ghost" className="text-blue-600 hover:text-blue-700">
                      Read More →
                    </Button>
                  </div>
                </CardContent>
              </Card>
            ))}
          </div>
        </div>
      </section>

      {/* Newsletter Signup */}
      <section className="py-20 bg-gradient-to-r from-blue-600 to-purple-600">
        <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 text-center">
          <h2 className="text-4xl font-bold text-white mb-4">Stay in the Loop</h2>
          <p className="text-xl text-blue-100 mb-8 max-w-2xl mx-auto">
            Get exclusive travel deals, destination guides, and insider tips delivered to your inbox
          </p>
          
          <form onSubmit={handleNewsletterSubmit} className="flex flex-col sm:flex-row gap-4 max-w-lg mx-auto">
            <Input
              type="email"
              placeholder="Enter your email address"
              value={newsletterEmail}
              onChange={(e: React.ChangeEvent<HTMLInputElement>) => setNewsletterEmail(e.target.value)}
              required
              className="flex-1 h-12 bg-white/10 border-white/20 text-white placeholder:text-white/70"
            />
            <Button 
              type="submit" 
              className="h-12 bg-white text-blue-600 hover:bg-gray-100 font-semibold px-8"
            >
              Subscribe ✉️
            </Button>
          </form>
        </div>
      </section>

      {/* Footer */}
      <footer className="bg-gray-900 text-white py-16">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-8">
            {/* Company Info */}
            <div>
              <h3 className="text-2xl font-bold bg-gradient-to-r from-blue-400 to-purple-400 bg-clip-text text-transparent mb-4">
                ✈️ Wanderlust
              </h3>
              <p className="text-gray-400 mb-4">
                Creating extraordinary travel experiences that inspire and transform lives.
              </p>
              <div className="flex space-x-4">
                <Facebook className="w-6 h-6 text-gray-400 hover:text-blue-400 cursor-pointer transition-colors" />
                <Instagram className="w-6 h-6 text-gray-400 hover:text-pink-400 cursor-pointer transition-colors" />
                <Twitter className="w-6 h-6 text-gray-400 hover:text-blue-400 cursor-pointer transition-colors" />
              </div>
            </div>

            {/* Quick Links */}
            <div>
              <h4 className="text-lg font-semibold mb-4">Quick Links</h4>
              <ul className="space-y-2">
                {['About Us', 'Our Team', 'Careers', 'Press'].map((link) => (
                  <li key={link}>
                    <a href="#" className="text-gray-400 hover:text-white transition-colors">
                      {link}
                    </a>
                  </li>
                ))}
              </ul>
            </div>

            {/* Services */}
            <div>
              <h4 className="text-lg font-semibold mb-4">Services</h4>
              <ul className="space-y-2">
                {['Custom Trips', 'Group Tours', 'Luxury Packages', 'Adventure Travel'].map((service) => (
                  <li key={service}>
                    <a href="#" className="text-gray-400 hover:text-white transition-colors">
                      {service}
                    </a>
                  </li>
                ))}
              </ul>
            </div>

            {/* Contact */}
            <div>
              <h4 className="text-lg font-semibold mb-4">Contact Us</h4>
              <ul className="space-y-3">
                <li className="flex items-center">
                  <Mail className="w-5 h-5 mr-3 text-gray-400" />
                  <span className="text-gray-400">hello@wanderlust.com</span>
                </li>
                <li className="flex items-center">
                  <Phone className="w-5 h-5 mr-3 text-gray-400" />
                  <span className="text-gray-400">+1 (555) 123-4567</span>
                </li>
                <li className="flex items-center">
                  <MessageCircle className="w-5 h-5 mr-3 text-gray-400" />
                  <span className="text-gray-400">24/7 Support</span>
                </li>
              </ul>
            </div>
          </div>

          <div className="border-t border-gray-800 mt-12 pt-8 text-center">
            <p className="text-gray-400">
              © 2024 Wanderlust Travel. All rights reserved. | Privacy Policy | Terms of Service
            </p>
          </div>
        </div>
      </footer>
    </div>
  );
}

export default App;
