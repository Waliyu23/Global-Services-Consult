import type { ReactNode } from 'react';

// Shared layout for the sign-in, reset-password and new-password screens.
// On wide screens the card sits on the left so the students in the photo stay
// visible; on small screens it is centred over a stronger blue tint.
export default function AuthShell({ title, subtitle, children }: { title: string; subtitle?: string; children: ReactNode }) {
  return (
    <div className="relative flex min-h-screen items-center justify-center overflow-hidden bg-gsc-blue px-4 py-12 lg:justify-start lg:px-[8vw]">
      <img
        src="/assets/admin-login-bg.jpg"
        alt=""
        aria-hidden="true"
        className="absolute inset-0 h-full w-full object-cover object-[70%_center]"
      />
      <div
        aria-hidden="true"
        className="absolute inset-0 bg-gsc-blue/75 lg:bg-transparent lg:bg-gradient-to-r lg:from-gsc-blue/90 lg:via-gsc-blue/55 lg:to-gsc-blue/5"
      />
      <div className="relative w-full max-w-md">
        <div className="rounded-3xl bg-white p-8 shadow-[0_20px_60px_rgba(10,14,60,0.35)] sm:p-10">
          <img src="/header_logo.png" alt="Global Services Consult" className="mb-8 h-14 w-auto" />
          <p className="mb-1 font-montserrat text-xs font-semibold uppercase tracking-[2px] text-gsc-orange">Admin</p>
          <h1 className="mb-2 text-2xl">{title}</h1>
          {subtitle && <p className="mb-8 font-inter text-sm text-gsc-medium-gray">{subtitle}</p>}
          {children}
        </div>
        <p className="mt-6 text-center font-inter text-xs text-white/85">
          <a href="/" className="hover:text-white hover:underline">← Back to the website</a>
        </p>
      </div>
    </div>
  );
}
