import { useState, useEffect } from "react";
import { supabase } from "@/integrations/supabase/client";
import { Users, Shield, UserCheck, TrendingUp, Calendar, MapPin } from "lucide-react";
import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
  PieChart,
  Pie,
  Cell,
} from "recharts";

interface AnalyticsData {
  totalUsers: number;
  totalStudents: number;
  totalAdmins: number;
  recentSignups: number;
  stateDistribution: { name: string; value: number }[];
  signupTrend: { date: string; count: number }[];
}

const COLORS = ["hsl(var(--primary))", "hsl(var(--brand-teal))", "hsl(var(--brand-amber))", "#8884d8", "#82ca9d"];

export function AnalyticsDashboard() {
  const [analytics, setAnalytics] = useState<AnalyticsData | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchAnalytics();
  }, []);

  const fetchAnalytics = async () => {
    setLoading(true);

    // Fetch all profiles
    const { data: profiles } = await supabase
      .from("profiles")
      .select("*");

    // Fetch all roles
    const { data: roles } = await supabase
      .from("user_roles")
      .select("user_id, role");

    if (!profiles || !roles) {
      setLoading(false);
      return;
    }

    const rolesMap = new Map(roles.map(r => [r.user_id, r.role]));
    
    // Calculate stats
    const totalUsers = profiles.length;
    const totalAdmins = roles.filter(r => r.role === "admin").length;
    const totalStudents = totalUsers - totalAdmins;

    // Recent signups (last 7 days)
    const sevenDaysAgo = new Date();
    sevenDaysAgo.setDate(sevenDaysAgo.getDate() - 7);
    const recentSignups = profiles.filter(p => 
      p.created_at && new Date(p.created_at) > sevenDaysAgo
    ).length;

    // State distribution
    const stateCounts: Record<string, number> = {};
    profiles.forEach(p => {
      const state = p.state || "Unknown";
      stateCounts[state] = (stateCounts[state] || 0) + 1;
    });
    const stateDistribution = Object.entries(stateCounts)
      .map(([name, value]) => ({ name, value }))
      .sort((a, b) => b.value - a.value)
      .slice(0, 5);

    // Signup trend (last 7 days)
    const signupTrend: { date: string; count: number }[] = [];
    for (let i = 6; i >= 0; i--) {
      const date = new Date();
      date.setDate(date.getDate() - i);
      const dateStr = date.toISOString().split("T")[0];
      const count = profiles.filter(p => 
        p.created_at?.startsWith(dateStr)
      ).length;
      signupTrend.push({
        date: date.toLocaleDateString("en-US", { weekday: "short" }),
        count,
      });
    }

    setAnalytics({
      totalUsers,
      totalStudents,
      totalAdmins,
      recentSignups,
      stateDistribution,
      signupTrend,
    });
    setLoading(false);
  };

  if (loading) {
    return (
      <div className="bg-card rounded-xl border border-border p-8 flex items-center justify-center">
        <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary" />
      </div>
    );
  }

  if (!analytics) {
    return (
      <div className="bg-card rounded-xl border border-border p-8 text-center text-muted-foreground">
        Failed to load analytics
      </div>
    );
  }

  const statCards = [
    { icon: Users, label: "Total Users", value: analytics.totalUsers, color: "text-primary" },
    { icon: UserCheck, label: "Students", value: analytics.totalStudents, color: "text-brand-teal" },
    { icon: Shield, label: "Admins", value: analytics.totalAdmins, color: "text-brand-amber" },
    { icon: TrendingUp, label: "New (7 days)", value: analytics.recentSignups, color: "text-destructive" },
  ];

  return (
    <div className="space-y-6">
      {/* Stats Grid */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        {statCards.map((stat, i) => (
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

      {/* Charts Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Signup Trend */}
        <div className="bg-card rounded-xl border border-border/50 p-6 shadow-card animate-fade-up stagger-2">
          <div className="flex items-center gap-2 mb-6">
            <Calendar className="w-5 h-5 text-primary" />
            <h3 className="font-display font-semibold text-foreground">Signup Trend (Last 7 Days)</h3>
          </div>
          <div className="h-64">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={analytics.signupTrend}>
                <CartesianGrid strokeDasharray="3 3" stroke="hsl(var(--border))" />
                <XAxis 
                  dataKey="date" 
                  stroke="hsl(var(--muted-foreground))"
                  fontSize={12}
                />
                <YAxis 
                  stroke="hsl(var(--muted-foreground))"
                  fontSize={12}
                  allowDecimals={false}
                />
                <Tooltip 
                  contentStyle={{ 
                    backgroundColor: "hsl(var(--card))",
                    border: "1px solid hsl(var(--border))",
                    borderRadius: "8px",
                  }}
                />
                <Bar 
                  dataKey="count" 
                  fill="hsl(var(--primary))" 
                  radius={[4, 4, 0, 0]}
                />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* State Distribution */}
        <div className="bg-card rounded-xl border border-border/50 p-6 shadow-card animate-fade-up stagger-3">
          <div className="flex items-center gap-2 mb-6">
            <MapPin className="w-5 h-5 text-brand-teal" />
            <h3 className="font-display font-semibold text-foreground">Students by State (Top 5)</h3>
          </div>
          <div className="h-64 flex items-center">
            {analytics.stateDistribution.length === 0 ? (
              <p className="text-muted-foreground text-center w-full">No data available</p>
            ) : (
              <ResponsiveContainer width="100%" height="100%">
                <PieChart>
                  <Pie
                    data={analytics.stateDistribution}
                    cx="50%"
                    cy="50%"
                    innerRadius={60}
                    outerRadius={80}
                    paddingAngle={5}
                    dataKey="value"
                    label={({ name, value }) => `${name}: ${value}`}
                  >
                    {analytics.stateDistribution.map((_, index) => (
                      <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                    ))}
                  </Pie>
                  <Tooltip 
                    contentStyle={{ 
                      backgroundColor: "hsl(var(--card))",
                      border: "1px solid hsl(var(--border))",
                      borderRadius: "8px",
                    }}
                  />
                </PieChart>
              </ResponsiveContainer>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
