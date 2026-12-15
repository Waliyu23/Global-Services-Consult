import { useEffect, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import { ArrowLeft, ArrowRight, Building2, CalendarClock, ExternalLink } from 'lucide-react';
import CTABanner from '@/components/CTABanner';
import MarkdownContent from '@/components/MarkdownContent';
import { ContentLoading, ContentNotFound, DraftPreviewBanner } from '@/components/ContentStates';
import type { Opportunity } from '@/data/opportunities';
import { useDocumentTitle } from '@/hooks/use-document-title';
import { fetchOpportunityBySlug } from '@/lib/content';

type Loaded = { status: 'missing' } | { status: 'error' } | { status: 'ready'; item: Opportunity };
type LoadState = { status: 'loading' } | Loaded;

export default function OpportunityDetail() {
  const { slug = '' } = useParams();
  // Remember which slug the result belongs to, so navigating between items shows loading.
  const [loaded, setLoaded] = useState<{ slug: string; result: Loaded } | null>(null);
  const state: LoadState = loaded?.slug === slug ? loaded.result : { status: 'loading' };

  useEffect(() => {
    let isMounted = true;

    fetchOpportunityBySlug(slug)
      .then((item) => {
        if (isMounted) {
          setLoaded({ slug, result: item ? { status: 'ready', item } : { status: 'missing' } });
        }
      })
      .catch((error: unknown) => {
        console.error('Unable to load opportunity.', error);
        if (isMounted) {
          setLoaded({ slug, result: { status: 'error' } });
        }
      });

    return () => {
      isMounted = false;
    };
  }, [slug]);

  useDocumentTitle(state.status === 'ready' ? state.item.title : null);

  if (state.status === 'loading') {
    return <ContentLoading label="Loading opportunity..." />;
  }

  if (state.status !== 'ready') {
    return (
      <ContentNotFound
        title={state.status === 'error' ? 'Something went wrong' : 'Opportunity not found'}
        message={
          state.status === 'error'
            ? 'We could not load this opportunity right now. Please try again in a moment.'
            : 'This opportunity may have closed or been removed.'
        }
        backTo="/opportunities"
        backLabel="Back to Opportunities"
      />
    );
  }

  const { item } = state;

  return (
    <>
      {item.isDraft && <DraftPreviewBanner />}
      <article>
        <header className="w-full bg-gsc-light-blue px-6 pb-14 pt-14">
          <div className="mx-auto max-w-[900px]">
            <nav className="mb-6 font-inter text-sm text-gsc-medium-gray" aria-label="Breadcrumb">
              <Link to="/" className="hover:text-gsc-blue">Home</Link>
              <span className="mx-2">/</span>
              <Link to="/opportunities" className="hover:text-gsc-blue">Opportunities</Link>
            </nav>
            <span className="mb-4 inline-block rounded-full bg-gsc-blue px-3 py-1 text-xs font-inter font-medium text-white">
              {item.type}
            </span>
            <h1 className="mb-6 text-3xl font-montserrat font-bold uppercase leading-tight text-gsc-blue md:text-4xl">
              {item.title}
            </h1>
            <div className="flex flex-wrap items-center gap-x-8 gap-y-3 font-inter text-sm">
              <span className="flex items-center gap-2 text-gsc-dark-gray">
                <Building2 className="h-4 w-4 text-gsc-blue" /> {item.organization}
              </span>
              <span className="flex items-center gap-2 font-semibold text-gsc-blue">
                <CalendarClock className="h-4 w-4 text-gsc-orange" /> {item.deadline}
              </span>
            </div>
          </div>
        </header>

        <div className="w-full px-6 py-14">
          <div className="mx-auto grid max-w-[900px] gap-12 lg:grid-cols-[1fr_260px]">
            <div>
              {item.image && (
                <img src={item.image} alt="" className="mb-10 aspect-[16/9] w-full rounded-2xl object-cover" />
              )}
              <p className="mb-8 font-inter text-lg leading-relaxed text-gsc-dark-gray">{item.description}</p>
              {item.details?.trim() && <MarkdownContent>{item.details}</MarkdownContent>}
            </div>

            <aside className="h-fit rounded-2xl border border-gsc-border-gray p-6 lg:sticky lg:top-[100px]">
              <p className="mb-4 text-xs font-montserrat font-semibold uppercase tracking-[2px] text-gsc-orange">
                Ready to apply?
              </p>
              {item.applyUrl && (
                <a
                  href={item.applyUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="mb-3 flex w-full items-center justify-center gap-2 rounded-full bg-gsc-blue px-6 py-3 text-sm font-montserrat font-bold uppercase text-white transition-all duration-300 hover:bg-gsc-orange"
                >
                  Official Page <ExternalLink className="h-4 w-4" />
                </a>
              )}
              <Link
                to="/apply"
                className="flex w-full items-center justify-center gap-2 rounded-full border-2 border-gsc-blue px-6 py-3 text-sm font-montserrat font-bold uppercase text-gsc-blue transition-all duration-300 hover:bg-gsc-blue hover:text-white"
              >
                Get Help Applying <ArrowRight className="h-4 w-4" />
              </Link>
              <p className="mt-4 font-inter text-xs leading-relaxed text-gsc-medium-gray">
                Our consultants can review your documents and guide you through every step.
              </p>
            </aside>
          </div>
          <div className="mx-auto mt-14 max-w-[900px] border-t border-gsc-border-gray pt-8">
            <Link
              to="/opportunities"
              className="inline-flex items-center gap-2 text-sm font-montserrat font-bold text-gsc-blue transition-colors duration-300 hover:text-gsc-orange"
            >
              <ArrowLeft className="h-4 w-4" /> Back to all opportunities
            </Link>
          </div>
        </div>
      </article>

      <CTABanner
        heading="Don't Miss Out on Opportunities"
        description="Book a free consultation and let our team help you prepare a strong application."
        buttonText="Book Free Consultation"
        buttonLink="/contact"
      />
    </>
  );
}
