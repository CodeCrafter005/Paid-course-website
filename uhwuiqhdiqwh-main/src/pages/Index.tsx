import { Link } from "react-router-dom";
import { useAuth } from "@/hooks/useAuth";
import { useEffect } from "react";
import { useNavigate } from "react-router-dom";
import { ArrowRight, BookOpen, Users, Trophy, CheckCircle } from "lucide-react";

export default function Index() {
  const { user, loading } = useAuth();
  const navigate = useNavigate();

  useEffect(() => {
    if (!loading && user) {
      navigate("/dashboard");
    }
  }, [user, loading, navigate]);

  return (
    <div className="min-h-screen bg-background math-pattern">
      {/* Header */}
      <header className="fixed top-0 left-0 right-0 z-50 bg-background/80 backdrop-blur-md border-b border-border/50">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex items-center justify-between h-16">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-xl bg-primary flex items-center justify-center">
                <span className="text-xl font-display font-bold text-primary-foreground">M</span>
              </div>
              <span className="text-xl font-display font-bold text-foreground">for Maths</span>
            </div>

            <div className="flex items-center gap-3">
              <Link
                to="/auth/signin"
                className="px-4 py-2 text-sm font-medium text-foreground hover:text-primary transition-colors"
              >
                Sign In
              </Link>
              <Link
                to="/auth/signup"
                className="px-4 py-2 text-sm font-medium bg-primary text-primary-foreground rounded-lg hover:opacity-90 transition-all"
              >
                Get Started
              </Link>
            </div>
          </div>
        </div>
      </header>

      {/* Hero Section */}
      <section className="pt-32 pb-20 px-4 sm:px-6 lg:px-8">
        <div className="max-w-7xl mx-auto">
          <div className="text-center max-w-3xl mx-auto">
            <div className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-primary/10 text-primary text-sm font-medium mb-6 animate-fade-up">
              <span>🎓</span> Trusted by 10,000+ students
            </div>
            
            <h1 className="text-4xl sm:text-5xl lg:text-6xl font-display font-bold text-foreground leading-tight animate-fade-up stagger-1">
              Master Mathematics
              <br />
              <span className="bg-gradient-to-r from-primary to-brand-teal bg-clip-text text-transparent">
                One Step at a Time
              </span>
            </h1>
            
            <p className="mt-6 text-lg text-muted-foreground max-w-2xl mx-auto animate-fade-up stagger-2">
              Learn mathematics through interactive lessons, personalized practice problems, 
              and expert guidance. From basics to advanced topics.
            </p>

            <div className="mt-8 flex flex-col sm:flex-row items-center justify-center gap-4 animate-fade-up stagger-3">
              <Link
                to="/auth/signup"
                className="w-full sm:w-auto inline-flex items-center justify-center gap-2 px-8 py-4 bg-primary text-primary-foreground rounded-xl font-medium hover:opacity-90 transition-all shadow-lg hover:shadow-xl"
              >
                Start Learning Free
                <ArrowRight className="w-5 h-5" />
              </Link>
              <Link
                to="/auth/signin"
                className="w-full sm:w-auto inline-flex items-center justify-center gap-2 px-8 py-4 bg-card border border-border text-foreground rounded-xl font-medium hover:bg-secondary transition-all"
              >
                I have an account
              </Link>
            </div>
          </div>

          {/* Features Grid */}
          <div className="mt-24 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
            {[
              {
                icon: BookOpen,
                title: "500+ Lessons",
                description: "Comprehensive curriculum covering all major mathematical topics",
                color: "bg-primary/10 text-primary",
              },
              {
                icon: Users,
                title: "Expert Teachers",
                description: "Learn from experienced educators with proven track records",
                color: "bg-brand-teal/10 text-brand-teal",
              },
              {
                icon: Trophy,
                title: "Gamified Learning",
                description: "Earn badges, track progress, and compete on leaderboards",
                color: "bg-brand-amber/10 text-brand-amber",
              },
            ].map((feature, i) => (
              <div
                key={feature.title}
                className="bg-card rounded-2xl p-6 border border-border/50 shadow-card hover:shadow-glow transition-all duration-300 animate-fade-up"
                style={{ animationDelay: `${0.4 + i * 0.1}s` }}
              >
                <div className={`w-12 h-12 rounded-xl ${feature.color} flex items-center justify-center mb-4`}>
                  <feature.icon className="w-6 h-6" />
                </div>
                <h3 className="text-lg font-display font-semibold text-foreground mb-2">
                  {feature.title}
                </h3>
                <p className="text-muted-foreground">{feature.description}</p>
              </div>
            ))}
          </div>

          {/* Benefits Section */}
          <div className="mt-24 text-center">
            <h2 className="text-3xl font-display font-bold text-foreground mb-12">
              Why Choose M for Maths?
            </h2>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 max-w-2xl mx-auto">
              {[
                "Interactive video lessons",
                "Personalized learning path",
                "Practice problems with solutions",
                "Progress tracking dashboard",
                "Mobile-friendly platform",
                "24/7 doubt resolution",
              ].map((benefit) => (
                <div
                  key={benefit}
                  className="flex items-center gap-3 p-4 bg-card rounded-xl border border-border/50"
                >
                  <CheckCircle className="w-5 h-5 text-brand-teal flex-shrink-0" />
                  <span className="text-foreground">{benefit}</span>
                </div>
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* Footer */}
      <footer className="border-t border-border py-8 px-4">
        <div className="max-w-7xl mx-auto flex flex-col sm:flex-row items-center justify-between gap-4">
          <div className="flex items-center gap-3">
            <div className="w-8 h-8 rounded-lg bg-primary flex items-center justify-center">
              <span className="text-sm font-display font-bold text-primary-foreground">M</span>
            </div>
            <span className="text-sm text-muted-foreground">© 2024 M for Maths</span>
          </div>
          <div className="flex items-center gap-6 text-sm text-muted-foreground">
            <a href="#" className="hover:text-foreground transition-colors">Privacy</a>
            <a href="#" className="hover:text-foreground transition-colors">Terms</a>
            <a href="#" className="hover:text-foreground transition-colors">Contact</a>
          </div>
        </div>
      </footer>
    </div>
  );
}
