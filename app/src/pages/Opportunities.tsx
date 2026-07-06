import { useEffect, useMemo, useState } from 'react';
import { Search } from 'lucide-react';
import PageHero from '@/components/PageHero';
import ScrollReveal from '@/components/ScrollReveal';
import OpportunityCard from '@/components/OpportunityCard';
import CTABanner from '@/components/CTABanner';
import { opportunities } from '@/data/opportunities';
import { getWordPressOpportunities } from '@/lib/wordpress';

const ITEMS_PER_PAGE = 6;
const HIDDEN_OPPORTUNITY_TYPES = new Set(['conference', 'fellowship', 'exchange']);

export default function Opportunities() {
  const [opportunityItems, setOpportunityItems] = useState(opportunities);
  const [activeCategory, setActiveCategory] = useState('All');
  const [searchQuery, setSearchQuery] = useState('');
  const [currentPage, setCurrentPage] = useState(1);
  const [syncStatus, setSyncStatus] = useState<'loading' | 'live' | 'fallback'>('loading');

  useEffect(() => {
    let isMounted = true;

    const loadOpportunities = async () => {
      const items = await getWordPressOpportunities();
      if (!isMounted) {
        return;
      }

      setOpportunityItems(items);
      setSyncStatus(items === opportunities ? 'fallback' : 'live');
    };

    void loadOpportunities();

    return () => {
      isMounted = false;
    };
  }, []);

  const opportunityCategories = useMemo(() => {
    const categories = opportunityItems
      .filter((item) => !HIDDEN_OPPORTUNITY_TYPES.has(item.type.trim().toLowerCase()))
      .map((item) => item.type.trim())
      .filter(Boolean);
    return ['All', ...Array.from(new Set(categories))];
  }, [opportunityItems]);

  const selectedCategory = opportunityCategories.includes(activeCategory) ? activeCategory : 'All';

  const filtered = useMemo(() => {
    let result = opportunityItems.filter((item) => !HIDDEN_OPPORTUNITY_TYPES.has(item.type.trim().toLowerCase()));
    if (selectedCategory !== 'All') {
      result = result.filter((o) => o.type.toLowerCase() === selectedCategory.toLowerCase());
    }
    if (searchQuery.trim()) {
      const q = searchQuery.toLowerCase();
      result = result.filter(
        (o) =>
          o.title.toLowerCase().includes(q) ||
          o.organization.toLowerCase().includes(q) ||
          o.description.toLowerCase().includes(q)
      );
    }
    return result;
  }, [opportunityItems, searchQuery, selectedCategory]);

  const totalPages = Math.ceil(filtered.length / ITEMS_PER_PAGE);
  const paginated = filtered.slice((currentPage - 1) * ITEMS_PER_PAGE, currentPage * ITEMS_PER_PAGE);

  const handleCategoryChange = (cat: string) => {
    setActiveCategory(cat);
    setCurrentPage(1);
  };

  return (
    <>
      <PageHero
        breadcrumb="Home / Opportunities"
        title="Opportunities"
        subtitle="Discover scholarships, courses, internships, and programs to advance your education and career."
        bgImage="/assets/opportunities-hero.jpg"
        height="40vh"
      />

      {/* Filter Bar */}
      <div className="sticky top-[70px] z-[100] bg-white border-b border-gsc-border-gray py-4 px-6">
        <div className="max-w-[1140px] mx-auto flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
          <div className="flex items-center gap-2 overflow-x-auto pb-2 sm:pb-0 w-full sm:w-auto scrollbar-hide">
            {opportunityCategories.map((cat) => (
              <button
                key={cat}
                onClick={() => handleCategoryChange(cat)}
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
          <div className="relative w-full sm:w-[280px]">
            <Search className="absolute left-4 top-1/2 -translate-y-1/2 w-4 h-4 text-gsc-medium-gray" />
            <input
              type="text"
              placeholder="Search opportunities..."
              value={searchQuery}
              onChange={(e) => { setSearchQuery(e.target.value); setCurrentPage(1); }}
              className="w-full pl-11 pr-4 py-2.5 border border-gsc-border-gray rounded-lg font-inter text-sm focus:outline-none focus:ring-2 focus:ring-gsc-blue/20 focus:border-gsc-blue"
            />
          </div>
        </div>
      </div>

      {/* Opportunities Grid */}
      <section className="w-full py-12 px-6 pb-20 bg-gsc-light-gray">
        <div className="max-w-[1140px] mx-auto">
          {syncStatus === 'loading' && (
            <p className="text-sm text-gsc-medium-gray font-inter mb-2">
              Syncing latest opportunities from WordPress...
            </p>
          )}
          {syncStatus === 'fallback' && (
            <p className="text-sm text-gsc-orange font-inter mb-2">
              Unable to load WordPress opportunities right now. Showing fallback content.
            </p>
          )}
          {syncStatus === 'live' && (
            <p className="text-sm text-green-700 font-inter mb-2">
              Live opportunities synced from WordPress.
            </p>
          )}
          <p className="text-sm text-gsc-medium-gray font-inter mb-6">
            Showing {filtered.length} opportunities
          </p>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {paginated.map((opp, i) => (
              <ScrollReveal key={opp.id} delay={i * 0.1}>
                <OpportunityCard {...opp} />
              </ScrollReveal>
            ))}
          </div>
          {paginated.length === 0 && (
            <div className="text-center py-16">
              <p className="text-lg text-gsc-medium-gray font-inter">No opportunities found matching your criteria.</p>
            </div>
          )}

          {/* Pagination */}
          {totalPages > 1 && (
            <div className="flex items-center justify-center gap-2 mt-10">
              <button
                onClick={() => setCurrentPage((p) => Math.max(1, p - 1))}
                disabled={currentPage === 1}
                className="px-4 py-2 border-2 border-gsc-blue text-gsc-blue font-montserrat font-bold text-xs uppercase rounded-full hover:bg-gsc-blue hover:text-white transition-all duration-300 disabled:opacity-40 disabled:cursor-not-allowed"
              >
                &larr; Prev
              </button>
              {[...Array(totalPages)].map((_, i) => (
                <button
                  key={i}
                  onClick={() => setCurrentPage(i + 1)}
                  className={`w-10 h-10 rounded-full font-montserrat font-bold text-sm transition-all duration-300 ${
                    currentPage === i + 1
                      ? 'bg-gsc-blue text-white'
                      : 'bg-white border border-gsc-border-gray text-gsc-medium-gray hover:border-gsc-blue hover:text-gsc-blue'
                  }`}
                >
                  {i + 1}
                </button>
              ))}
              <button
                onClick={() => setCurrentPage((p) => Math.min(totalPages, p + 1))}
                disabled={currentPage === totalPages}
                className="px-4 py-2 border-2 border-gsc-blue text-gsc-blue font-montserrat font-bold text-xs uppercase rounded-full hover:bg-gsc-blue hover:text-white transition-all duration-300 disabled:opacity-40 disabled:cursor-not-allowed"
              >
                Next &rarr;
              </button>
            </div>
          )}
        </div>
      </section>

      <CTABanner
        heading="Don't Miss Out on Opportunities"
        description="Subscribe to our newsletter and get the latest scholarships, courses, internships, and programs delivered to your inbox."
        buttonText="Subscribe"
        buttonLink="#"
        emailInput
      />
    </>
  );
}
