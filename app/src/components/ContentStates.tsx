import { Link } from 'react-router-dom';
import { ArrowLeft, Eye } from 'lucide-react';

export function ContentLoading({ label }: { label: string }) {
  return (
    <div className="w-full px-6 py-32 text-center" role="status" aria-live="polite">
      <span className="mx-auto mb-4 block h-10 w-10 animate-spin rounded-full border-4 border-gsc-light-blue border-t-gsc-blue" />
      <p className="font-inter text-sm text-gsc-medium-gray">{label}</p>
    </div>
  );
}

export function ContentNotFound({
  title,
  message,
  backTo,
  backLabel,
}: {
  title: string;
  message: string;
  backTo: string;
  backLabel: string;
}) {
  return (
    <section className="w-full px-6 py-32 text-center">
      <div className="mx-auto max-w-xl">
        <p className="mb-2 text-xs font-montserrat font-semibold uppercase tracking-[2px] text-gsc-orange">404</p>
        <h1 className="mb-4 text-3xl font-montserrat font-bold uppercase text-gsc-blue">{title}</h1>
        <p className="mb-8 font-inter text-gsc-medium-gray">{message}</p>
        <Link
          to={backTo}
          className="inline-flex items-center gap-2 rounded-full bg-gsc-blue px-8 py-3 text-sm font-montserrat font-bold uppercase text-white transition-all duration-300 hover:bg-gsc-orange"
        >
          <ArrowLeft className="h-4 w-4" /> {backLabel}
        </Link>
      </div>
    </section>
  );
}

/** Only admins can ever load a draft (database rules), so this is shown to them alone. */
export function DraftPreviewBanner() {
  return (
    <div className="w-full bg-gsc-orange px-6 py-3 text-center font-inter text-sm font-semibold text-gsc-blue">
      <Eye className="mr-2 inline h-4 w-4" aria-hidden="true" />
      Draft preview — visitors cannot see this until it is published.
    </div>
  );
}
