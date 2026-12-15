import type { ReactNode } from 'react';

export default function AuthShell({ title, subtitle, children }: { title: string; subtitle?: string; children: ReactNode }) {
  return (
    <div className="flex min-h-screen items-center justify-center bg-gsc-light-blue px-4 py-12">
      <div className="w-full max-w-md">
        <div className="rounded-3xl bg-white p-8 shadow-[0_10px_40px_rgba(39,51,173,0.12)] sm:p-10">
          <img src="/header_logo.png" alt="Global Services Consult" className="mb-8 h-14 w-auto" />
          <p className="mb-1 font-montserrat text-xs font-semibold uppercase tracking-[2px] text-gsc-orange">Admin</p>
          <h1 className="mb-2 text-2xl">{title}</h1>
          {subtitle && <p className="mb-8 font-inter text-sm text-gsc-medium-gray">{subtitle}</p>}
          {children}
        </div>
        <p className="mt-6 text-center font-inter text-xs text-gsc-medium-gray">
          <a href="/" className="hover:text-gsc-blue">← Back to the website</a>
        </p>
      </div>
    </div>
  );
}
