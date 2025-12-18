import { useAuth } from "@/hooks/useAuth";
import { useNavigate } from "react-router-dom";
import { useEffect } from "react";
import { LogOut, User, BookOpen, Trophy, Clock, ChevronRight } from "lucide-react";
import { TeachersSection } from "@/components/student/TeachersSection";

export default function Dashboard() {
  const { user, role, loading, signOut } = useAuth();
  const navigate = useNavigate();

  useEffect(() => {
    if (!loading && !user) {
      navigate("/auth/signin");
    }
  }, [user, loading, navigate]);

  const handleSignOut = async () => {
    await signOut();
    navigate("/");
  };

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-background">
        <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary" />
      </div>
    );
  }

  if (!user) {
    return null;
  }

  const isAdmin = role === "admin";

  return (
    <div className="min-h-screen bg-background math-pattern">
      {/* Header */}
      <header className="bg-card border-b border-border sticky top-0 z-50">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex items-center justify-between h-16">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-xl bg-primary flex items-center justify-center">
                <span className="text-xl font-display font-bold text-primary-foreground">M</span>
              </div>
              <span className="text-xl font-display font-bold text-foreground">for Maths</span>
            </div>

            <div className="flex items-center gap-4">
              {isAdmin && (
                <span className="px-3 py-1 rounded-full bg-brand-amber/10 text-brand-amber text-sm font-medium">
                  Admin
                </span>
              )}
              <div className="flex items-center gap-3">
                <div className="w-9 h-9 rounded-full bg-primary/10 flex items-center justify-center">
                  <User className="w-5 h-5 text-primary" />
                </div>
                <div className="hidden sm:block">
                  <p className="text-sm font-medium text-foreground">
                    {user.user_metadata?.full_name || user.email}
                  </p>
                  <p className="text-xs text-muted-foreground capitalize">{role || "Student"}</p>
                </div>
              </div>
              <button
                onClick={handleSignOut}
                className="p-2 rounded-lg hover:bg-secondary transition-colors text-muted-foreground hover:text-foreground"
              >
                <LogOut className="w-5 h-5" />
              </button>
            </div>
          </div>
        </div>
      </header>

      {/* Main Content */}
      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {/* Welcome Section */}
        <div className="mb-8 animate-fade-up">
          <h1 className="text-3xl font-display font-bold text-foreground">
            Welcome back, {user.user_metadata?.full_name?.split(" ")[0] || "Student"}!
          </h1>
          <p className="text-muted-foreground mt-1">
            Continue your mathematical journey
          </p>
        </div>

        {/* Stats Grid */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 mb-8">
          {[
            { icon: BookOpen, label: "Lessons Completed", value: "12", color: "text-primary" },
            { icon: Trophy, label: "Achievements", value: "5", color: "text-brand-amber" },
            { icon: Clock, label: "Hours Learned", value: "24", color: "text-brand-teal" },
            { icon: User, label: "Current Streak", value: "7 days", color: "text-destructive" },
          ].map((stat, i) => (
            <div
              key={stat.label}
              className="bg-card rounded-xl p-5 border border-border/50 shadow-card animate-fade-up"
              style={{ animationDelay: `${i * 0.1}s` }}
            >
              <div className="flex items-center gap-3">
                <div className={`p-2 rounded-lg bg-secondary ${stat.color}`}>
                  <stat.icon className="w-5 h-5" />
                </div>
                <div>
                  <p className="text-2xl font-display font-bold text-foreground">{stat.value}</p>
                  <p className="text-sm text-muted-foreground">{stat.label}</p>
                </div>
              </div>
            </div>
          ))}
        </div>

        {/* Quick Actions */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          <div className="bg-card rounded-xl border border-border/50 shadow-card overflow-hidden animate-fade-up stagger-2">
            <div className="p-6 border-b border-border">
              <h2 className="text-lg font-display font-semibold text-foreground">Continue Learning</h2>
              <p className="text-sm text-muted-foreground">Pick up where you left off</p>
            </div>
            <div className="divide-y divide-border">
              {[
                { title: "Algebra Basics", progress: 75, chapter: "Chapter 3" },
                { title: "Geometry Fundamentals", progress: 40, chapter: "Chapter 2" },
                { title: "Calculus Introduction", progress: 10, chapter: "Chapter 1" },
              ].map((course) => (
                <div
                  key={course.title}
                  className="p-4 flex items-center justify-between hover:bg-secondary/50 transition-colors cursor-pointer group"
                >
                  <div className="flex-1">
                    <p className="font-medium text-foreground group-hover:text-primary transition-colors">
                      {course.title}
                    </p>
                    <p className="text-sm text-muted-foreground">{course.chapter}</p>
                    <div className="mt-2 h-1.5 bg-secondary rounded-full overflow-hidden">
                      <div
                        className="h-full bg-primary rounded-full transition-all"
                        style={{ width: `${course.progress}%` }}
                      />
                    </div>
                  </div>
                  <ChevronRight className="w-5 h-5 text-muted-foreground group-hover:text-primary transition-colors" />
                </div>
              ))}
            </div>
          </div>

          {/* Admin Panel (only visible to admins) */}
          {isAdmin && (
            <div className="bg-gradient-to-br from-primary to-brand-teal rounded-xl p-6 text-white animate-fade-up stagger-3">
              <h2 className="text-lg font-display font-semibold mb-4">Admin Dashboard</h2>
              <p className="text-white/80 mb-6">
                Manage students, courses, and content from the admin panel.
              </p>
              <button
                onClick={() => navigate("/admin")}
                className="w-full bg-white/20 hover:bg-white/30 backdrop-blur-sm rounded-lg p-4 text-left transition-colors flex items-center justify-between"
              >
                <div>
                  <p className="text-lg font-display font-bold">Open Admin Panel</p>
                  <p className="text-sm text-white/70">Manage students, roles & analytics</p>
                </div>
                <ChevronRight className="w-5 h-5" />
              </button>
            </div>
          )}

          {/* Quick Tips (shown to students) */}
          {!isAdmin && (
            <div className="bg-card rounded-xl border border-border/50 shadow-card overflow-hidden animate-fade-up stagger-3">
              <div className="p-6 border-b border-border">
                <h2 className="text-lg font-display font-semibold text-foreground">Quick Tips</h2>
                <p className="text-sm text-muted-foreground">Improve your learning</p>
              </div>
              <div className="p-6 space-y-4">
                {[
                  "Practice problems daily for better retention",
                  "Take notes while watching video lessons",
                  "Review previous chapters before moving ahead",
                ].map((tip, i) => (
                  <div key={i} className="flex items-start gap-3">
                    <div className="w-6 h-6 rounded-full bg-brand-teal/10 flex items-center justify-center flex-shrink-0 mt-0.5">
                      <span className="text-xs font-bold text-brand-teal">{i + 1}</span>
                    </div>
                    <p className="text-sm text-muted-foreground">{tip}</p>
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>

        {/* Teachers Section (shown to students) */}
        {!isAdmin && (
          <div className="mt-8 animate-fade-up stagger-4">
            <TeachersSection />
          </div>
        )}
      </main>
    </div>
  );
}
