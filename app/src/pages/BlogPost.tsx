import { useEffect, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import { ArrowLeft, Calendar, Clock, User } from 'lucide-react';
import CTABanner from '@/components/CTABanner';
import MarkdownContent from '@/components/MarkdownContent';
import { ContentLoading, ContentNotFound, DraftPreviewBanner } from '@/components/ContentStates';
import type { BlogPost as BlogPostItem } from '@/data/blog';
import { useDocumentTitle } from '@/hooks/use-document-title';
import { fetchBlogPostBySlug } from '@/lib/content';

type Loaded = { status: 'missing' } | { status: 'error' } | { status: 'ready'; post: BlogPostItem };
type LoadState = { status: 'loading' } | Loaded;

export default function BlogPost() {
  const { slug = '' } = useParams();
  // Remember which slug the result belongs to, so navigating between items shows loading.
  const [loaded, setLoaded] = useState<{ slug: string; result: Loaded } | null>(null);
  const state: LoadState = loaded?.slug === slug ? loaded.result : { status: 'loading' };

  useEffect(() => {
    let isMounted = true;

    fetchBlogPostBySlug(slug)
      .then((post) => {
        if (isMounted) {
          setLoaded({ slug, result: post ? { status: 'ready', post } : { status: 'missing' } });
        }
      })
      .catch((error: unknown) => {
        console.error('Unable to load article.', error);
        if (isMounted) {
          setLoaded({ slug, result: { status: 'error' } });
        }
      });

    return () => {
      isMounted = false;
    };
  }, [slug]);

  useDocumentTitle(state.status === 'ready' ? state.post.title : null);

  if (state.status === 'loading') {
    return <ContentLoading label="Loading article..." />;
  }

  if (state.status !== 'ready') {
    return (
      <ContentNotFound
        title={state.status === 'error' ? 'Something went wrong' : 'Article not found'}
        message={
          state.status === 'error'
            ? 'We could not load this article right now. Please try again in a moment.'
            : 'This article may have been moved or is no longer available.'
        }
        backTo="/resources"
        backLabel="Back to Resources"
      />
    );
  }

  const { post } = state;
  const body = post.content?.trim() ? post.content : post.excerpt;

  return (
    <>
      {post.isDraft && <DraftPreviewBanner />}
      <article>
        <header className="w-full bg-gsc-light-blue px-6 pb-14 pt-14">
          <div className="mx-auto max-w-[820px]">
            <nav className="mb-6 font-inter text-sm text-gsc-medium-gray" aria-label="Breadcrumb">
              <Link to="/" className="hover:text-gsc-blue">Home</Link>
              <span className="mx-2">/</span>
              <Link to="/resources" className="hover:text-gsc-blue">Resources</Link>
            </nav>
            <p className="mb-3 text-xs font-inter font-semibold uppercase tracking-[2px] text-gsc-orange">{post.category}</p>
            <h1 className="mb-6 text-3xl font-montserrat font-bold uppercase leading-tight text-gsc-blue md:text-4xl">
              {post.title}
            </h1>
            <div className="flex flex-wrap items-center gap-x-6 gap-y-2 font-inter text-sm text-gsc-medium-gray">
              {post.date && (
                <span className="flex items-center gap-2">
                  <Calendar className="h-4 w-4" /> {post.date}
                </span>
              )}
              {post.readTime && (
                <span className="flex items-center gap-2">
                  <Clock className="h-4 w-4" /> {post.readTime}
                </span>
              )}
              {post.author && (
                <span className="flex items-center gap-2">
                  <User className="h-4 w-4" /> {post.author}
                </span>
              )}
            </div>
          </div>
        </header>

        <div className="w-full px-6 py-14">
          <div className="mx-auto max-w-[820px]">
            {post.image && (
              <img
                src={post.image}
                alt=""
                className="mb-12 aspect-[16/9] w-full rounded-2xl object-cover"
              />
            )}
            <MarkdownContent>{body}</MarkdownContent>
            <div className="mt-14 border-t border-gsc-border-gray pt-8">
              <Link
                to="/resources"
                className="inline-flex items-center gap-2 text-sm font-montserrat font-bold text-gsc-blue transition-colors duration-300 hover:text-gsc-orange"
              >
                <ArrowLeft className="h-4 w-4" /> Back to all articles
              </Link>
            </div>
          </div>
        </div>
      </article>

      <CTABanner
        heading="Need Personalized Guidance?"
        description="Our experts are ready to help you with your specific situation. Book a free consultation today."
        buttonText="Book Free Consultation"
        buttonLink="/contact"
      />
    </>
  );
}
