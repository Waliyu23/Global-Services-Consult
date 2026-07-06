import { useEffect, useMemo, useState } from 'react';
import { Calendar, Clock, ArrowRight } from 'lucide-react';
import PageHero from '@/components/PageHero';
import ScrollReveal from '@/components/ScrollReveal';
import BlogCard from '@/components/BlogCard';
import CTABanner from '@/components/CTABanner';
import { blogPosts } from '@/data/blog';
import { getWordPressResources } from '@/lib/wordpress';

const HIDDEN_RESOURCE_CATEGORIES = new Set(['job search', 'conference alerts']);

export default function Resources() {
  const [resourceItems, setResourceItems] = useState(blogPosts);
  const [activeCategory, setActiveCategory] = useState('All');
  const [syncStatus, setSyncStatus] = useState<'loading' | 'live' | 'fallback'>('loading');

  useEffect(() => {
    let isMounted = true;

    const loadResources = async () => {
      const items = await getWordPressResources();
      if (!isMounted) {
        return;
      }

      setResourceItems(items);
      setSyncStatus(items === blogPosts ? 'fallback' : 'live');
    };

    void loadResources();

    return () => {
      isMounted = false;
    };
  }, []);

  const blogCategories = useMemo(() => {
    const categories = resourceItems
      .filter((item) => !HIDDEN_RESOURCE_CATEGORIES.has(item.category.trim().toLowerCase()))
      .map((item) => item.category.trim())
      .filter(Boolean);
    return ['All', ...Array.from(new Set(categories))];
  }, [resourceItems]);

  const selectedCategory = blogCategories.includes(activeCategory) ? activeCategory : 'All';

  const filtered = useMemo(() => {
    const visibleResources = resourceItems.filter(
      (item) => !HIDDEN_RESOURCE_CATEGORIES.has(item.category.trim().toLowerCase())
    );

    if (selectedCategory === 'All') {
      return visibleResources;
    }
    return visibleResources.filter((p) => p.category === selectedCategory);
  }, [resourceItems, selectedCategory]);

  const featuredArticle = filtered[0];
  const filteredWithoutFeatured = filtered.filter((post) => post.id !== featuredArticle?.id);

  return (
    <>
      <PageHero
        breadcrumb="Home / Resources"
        title="Resources & Blog"
        subtitle="Expert tips, guides, and insights to help you navigate education, travel, and career opportunities."
        bgImage="/assets/resources-hero.jpg"
        height="40vh"
      />

      {/* Featured Article */}
      <section className="w-full py-20 px-6 bg-white pb-12">
        <div className="max-w-[1140px] mx-auto">
          <ScrollReveal>
            <div className="bg-white border border-gsc-border-gray rounded-2xl overflow-hidden grid grid-cols-1 lg:grid-cols-2">
              <div className="overflow-hidden">
                <img
                  src={featuredArticle?.image ?? '/assets/featured-article.jpg'}
                  alt={featuredArticle?.title ?? 'Featured article'}
                  className="w-full h-full object-cover min-h-[300px] lg:min-h-[400px] transition-transform duration-300 hover:scale-[1.02]"
                />
              </div>
              <div className="p-8 lg:p-10 flex flex-col justify-center">
                <span className="text-xs font-inter font-medium text-gsc-orange uppercase tracking-wide mb-3">Featured</span>
                <h3 className="text-xl lg:text-2xl font-montserrat font-bold text-gsc-blue uppercase leading-snug mb-4">
                  {featuredArticle?.title ?? 'The Complete Guide to Winning Scholarships'}
                </h3>
                <p className="text-base text-gsc-dark-gray font-inter leading-relaxed mb-6">
                  {featuredArticle?.excerpt ??
                    "Discover proven strategies to secure fully-funded scholarships for undergraduate, master's, and PhD programs worldwide."}
                </p>
                <div className="flex items-center gap-4 mb-6">
                  <div className="flex items-center gap-2 text-gsc-medium-gray">
                    <Calendar className="w-3.5 h-3.5" />
                    <span className="text-xs font-inter">{featuredArticle?.date ?? 'April 15, 2025'}</span>
                  </div>
                  <div className="flex items-center gap-2 text-gsc-medium-gray">
                    <Clock className="w-3.5 h-3.5" />
                    <span className="text-xs font-inter">{featuredArticle?.readTime ?? '8 min read'}</span>
                  </div>
                </div>
                <a
                  href={featuredArticle?.link ?? '#'}
                  target={featuredArticle?.link ? '_blank' : undefined}
                  rel={featuredArticle?.link ? 'noopener noreferrer' : undefined}
                  className="inline-flex items-center gap-2 self-start px-8 py-3 bg-gsc-blue text-white font-montserrat font-bold uppercase text-sm rounded-full hover:bg-gsc-orange transition-all duration-300"
                >
                  Read Full Article <ArrowRight className="w-4 h-4" />
                </a>
              </div>
            </div>
          </ScrollReveal>
        </div>
      </section>

      {/* Category Tabs */}
      <div className="w-full py-4 px-6 bg-white border-b border-gsc-border-gray">
        <div className="max-w-[1140px] mx-auto flex items-center gap-2 overflow-x-auto pb-2 scrollbar-hide">
          {blogCategories.map((cat) => (
            <button
              key={cat}
              onClick={() => setActiveCategory(cat)}
              className={`shrink-0 px-4 py-2 rounded-full text-xs font-montserrat font-semibold uppercase transition-all duration-300 ${
                selectedCategory === cat
                  ? 'bg-gsc-blue text-white'
                  : 'bg-white border border-gsc-border-gray text-gsc-blue hover:bg-gsc-light-blue'
              }`}
            >
              {cat}
            </button>
          ))}
        </div>
      </div>

      {/* Articles Grid */}
      <section className="w-full py-12 px-6 pb-20 bg-gsc-light-gray">
        <div className="max-w-[1140px] mx-auto">
          {syncStatus === 'loading' && (
            <p className="text-sm text-gsc-medium-gray font-inter mb-4">
              Syncing latest resources from WordPress...
            </p>
          )}
          {syncStatus === 'fallback' && (
            <p className="text-sm text-gsc-orange font-inter mb-4">
              Unable to load WordPress resources right now. Showing fallback content.
            </p>
          )}
          {syncStatus === 'live' && (
            <p className="text-sm text-green-700 font-inter mb-4">
              Live resources synced from WordPress.
            </p>
          )}
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {filteredWithoutFeatured.map((post, i) => (
              <ScrollReveal key={post.id} delay={i * 0.1}>
                <BlogCard {...post} />
              </ScrollReveal>
            ))}
          </div>
          {filteredWithoutFeatured.length === 0 && (
            <div className="text-center py-16">
              <p className="text-lg text-gsc-medium-gray font-inter">No articles found in this category.</p>
            </div>
          )}
        </div>
      </section>

      <CTABanner
        heading="Need Personalized Guidance?"
        description="Our experts are ready to help you with your specific situation. Book a free consultation today."
        buttonText="Book Free Consultation"
        buttonLink="/contact"
      />
    </>
  );
}
