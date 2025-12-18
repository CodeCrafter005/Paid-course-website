import { ReactNode } from "react";

interface AuthLayoutProps {
  children: ReactNode;
  title: string;
  subtitle: string;
}

export function AuthLayout({ children, title, subtitle }: AuthLayoutProps) {
  return (
    <div className="min-h-screen flex math-pattern">
      {/* Left side - Branding */}
      <div className="hidden lg:flex lg:w-1/2 bg-gradient-to-br from-primary to-brand-teal p-12 flex-col justify-between relative overflow-hidden">
        <div className="absolute inset-0 opacity-10">
          <svg className="w-full h-full" viewBox="0 0 100 100" preserveAspectRatio="none">
            <defs>
              <pattern id="math-grid" width="10" height="10" patternUnits="userSpaceOnUse">
                <path d="M 10 0 L 0 0 0 10" fill="none" stroke="white" strokeWidth="0.5"/>
              </pattern>
            </defs>
            <rect width="100%" height="100%" fill="url(#math-grid)" />
          </svg>
        </div>
        
        <div className="relative z-10">
          <div className="flex items-center gap-3">
            <div className="w-12 h-12 rounded-xl bg-white/20 flex items-center justify-center backdrop-blur-sm">
              <span className="text-2xl font-display font-bold text-white">M</span>
            </div>
            <span className="text-2xl font-display font-bold text-white">for Maths</span>
          </div>
        </div>

        <div className="relative z-10 space-y-6">
          <h1 className="text-4xl md:text-5xl font-display font-bold text-white leading-tight">
            Master Mathematics<br />
            <span className="text-white/80">One Step at a Time</span>
          </h1>
          <p className="text-lg text-white/70 max-w-md">
            Join thousands of students learning mathematics through interactive lessons, 
            practice problems, and personalized feedback.
          </p>
          
          <div className="flex gap-8 pt-4">
            <div>
              <div className="text-3xl font-display font-bold text-white">10K+</div>
              <div className="text-sm text-white/60">Active Students</div>
            </div>
            <div>
              <div className="text-3xl font-display font-bold text-white">500+</div>
              <div className="text-sm text-white/60">Lessons</div>
            </div>
            <div>
              <div className="text-3xl font-display font-bold text-white">98%</div>
              <div className="text-sm text-white/60">Success Rate</div>
            </div>
          </div>
        </div>

        <div className="relative z-10 text-sm text-white/50">
          © 2024 M for Maths. All rights reserved.
        </div>

        {/* Decorative shapes */}
        <div className="absolute -right-20 -bottom-20 w-80 h-80 bg-white/5 rounded-full blur-3xl" />
        <div className="absolute -left-10 top-1/3 w-40 h-40 bg-brand-teal/20 rounded-full blur-2xl" />
      </div>

      {/* Right side - Form */}
      <div className="w-full lg:w-1/2 flex items-center justify-center p-6 sm:p-12">
        <div className="w-full max-w-md space-y-8">
          {/* Mobile logo */}
          <div className="lg:hidden flex items-center justify-center gap-3 mb-8">
            <div className="w-10 h-10 rounded-xl bg-primary flex items-center justify-center">
              <span className="text-xl font-display font-bold text-primary-foreground">M</span>
            </div>
            <span className="text-xl font-display font-bold text-foreground">for Maths</span>
          </div>

          <div className="text-center lg:text-left">
            <h2 className="text-2xl sm:text-3xl font-display font-bold text-foreground animate-fade-up">
              {title}
            </h2>
            <p className="mt-2 text-muted-foreground animate-fade-up stagger-1">
              {subtitle}
            </p>
          </div>

          <div className="animate-fade-up stagger-2">
            {children}
          </div>
        </div>
      </div>
    </div>
  );
}
