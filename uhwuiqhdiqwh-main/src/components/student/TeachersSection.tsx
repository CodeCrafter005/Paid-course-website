import { useState, useEffect } from "react";
import { supabase } from "@/integrations/supabase/client";
import { GraduationCap, Clock, Calendar, Play, FileText, X } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog";

interface Teacher {
  id: string;
  full_name: string;
  photo_url: string | null;
  years_experience: number;
  subject: string;
  class_level: number;
  class_timings: string | null;
  start_date: string | null;
  demo_video_url: string | null;
}

interface Course {
  id: string;
  name: string;
  syllabus: string | null;
}

export function TeachersSection() {
  const [teachers, setTeachers] = useState<Teacher[]>([]);
  const [courses, setCourses] = useState<Record<string, Course[]>>({});
  const [loading, setLoading] = useState(true);
  const [syllabusDialogOpen, setSyllabusDialogOpen] = useState(false);
  const [videoDialogOpen, setVideoDialogOpen] = useState(false);
  const [selectedSyllabus, setSelectedSyllabus] = useState<{ teacherName: string; content: string } | null>(null);
  const [selectedVideo, setSelectedVideo] = useState<{ teacherName: string; url: string } | null>(null);

  useEffect(() => {
    fetchTeachers();

    // Real-time subscription
    const channel = supabase
      .channel("teachers-realtime")
      .on("postgres_changes", { event: "*", schema: "public", table: "teachers" }, () => {
        fetchTeachers();
      })
      .on("postgres_changes", { event: "*", schema: "public", table: "courses" }, () => {
        fetchTeachers();
      })
      .on("postgres_changes", { event: "*", schema: "public", table: "course_teachers" }, () => {
        fetchTeachers();
      })
      .subscribe();

    return () => {
      supabase.removeChannel(channel);
    };
  }, []);

  const fetchTeachers = async () => {
    const { data: teachersData, error } = await supabase
      .from("teachers")
      .select("*")
      .order("full_name");

    if (!error && teachersData) {
      setTeachers(teachersData);

      // Fetch courses for each teacher
      const { data: courseTeachersData } = await supabase
        .from("course_teachers")
        .select("teacher_id, course_id, courses(id, name, syllabus)");

      const coursesMap: Record<string, Course[]> = {};
      courseTeachersData?.forEach((ct: any) => {
        if (!coursesMap[ct.teacher_id]) coursesMap[ct.teacher_id] = [];
        if (ct.courses) {
          coursesMap[ct.teacher_id].push(ct.courses);
        }
      });
      setCourses(coursesMap);
    }
    setLoading(false);
  };

  const handleViewSyllabus = (teacher: Teacher) => {
    const teacherCourses = courses[teacher.id] || [];
    const syllabusContent = teacherCourses
      .filter(c => c.syllabus)
      .map(c => `## ${c.name}\n${c.syllabus}`)
      .join("\n\n");

    if (syllabusContent) {
      setSelectedSyllabus({ teacherName: teacher.full_name, content: syllabusContent });
      setSyllabusDialogOpen(true);
    }
  };

  const handleWatchDemo = (teacher: Teacher) => {
    if (teacher.demo_video_url) {
      setSelectedVideo({ teacherName: teacher.full_name, url: teacher.demo_video_url });
      setVideoDialogOpen(true);
    }
  };

  const getEmbedUrl = (url: string) => {
    // Convert YouTube URL to embed format
    const youtubeMatch = url.match(/(?:youtube\.com\/watch\?v=|youtu\.be\/)([^&\s]+)/);
    if (youtubeMatch) {
      return `https://www.youtube.com/embed/${youtubeMatch[1]}`;
    }
    return url;
  };

  const formatDate = (dateStr: string | null) => {
    if (!dateStr) return null;
    return new Date(dateStr).toLocaleDateString("en-US", {
      year: "numeric",
      month: "short",
      day: "numeric"
    });
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center h-32">
        <div className="animate-spin rounded-full h-6 w-6 border-b-2 border-primary" />
      </div>
    );
  }

  if (teachers.length === 0) {
    return null;
  }

  return (
    <div className="space-y-4">
      <div className="flex items-center gap-2">
        <GraduationCap className="w-5 h-5 text-primary" />
        <h2 className="text-lg font-display font-semibold text-foreground">Our Teachers</h2>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
        {teachers.map((teacher) => {
          const teacherCourses = courses[teacher.id] || [];
          const hasSyllabus = teacherCourses.some(c => c.syllabus);

          return (
            <div
              key={teacher.id}
              className="bg-card rounded-xl border border-border/50 shadow-card overflow-hidden hover:shadow-lg transition-shadow"
            >
              {/* Header with photo */}
              <div className="bg-gradient-to-br from-primary/10 to-brand-teal/10 p-4">
                <div className="flex items-start gap-4">
                  <div className="w-20 h-20 rounded-xl bg-card shadow-md flex items-center justify-center overflow-hidden flex-shrink-0">
                    {teacher.photo_url ? (
                      <img
                        src={teacher.photo_url}
                        alt={teacher.full_name}
                        className="w-full h-full object-cover"
                      />
                    ) : (
                      <span className="text-3xl font-display font-bold text-primary">
                        {teacher.full_name.charAt(0)}
                      </span>
                    )}
                  </div>
                  <div className="flex-1 min-w-0">
                    <h3 className="font-semibold text-foreground truncate">{teacher.full_name}</h3>
                    <p className="text-sm text-muted-foreground">{teacher.subject}</p>
                    <div className="flex flex-wrap gap-2 mt-2">
                      <span className="text-xs px-2 py-0.5 rounded-full bg-primary/10 text-primary">
                        Class {teacher.class_level}
                      </span>
                      <span className="text-xs px-2 py-0.5 rounded-full bg-brand-amber/10 text-brand-amber">
                        {teacher.years_experience} yrs exp
                      </span>
                    </div>
                  </div>
                </div>
              </div>

              {/* Details */}
              <div className="p-4 space-y-3">
                {teacher.class_timings && (
                  <div className="flex items-center gap-2 text-sm text-muted-foreground">
                    <Clock className="w-4 h-4 flex-shrink-0" />
                    <span>{teacher.class_timings}</span>
                  </div>
                )}
                {teacher.start_date && (
                  <div className="flex items-center gap-2 text-sm text-muted-foreground">
                    <Calendar className="w-4 h-4 flex-shrink-0" />
                    <span>Starts {formatDate(teacher.start_date)}</span>
                  </div>
                )}

                {/* Course names */}
                {teacherCourses.length > 0 && (
                  <div className="text-sm text-muted-foreground">
                    <span className="font-medium text-foreground">Courses: </span>
                    {teacherCourses.map(c => c.name).join(", ")}
                  </div>
                )}

                {/* Actions */}
                <div className="flex gap-2 pt-2">
                  {hasSyllabus && (
                    <Button
                      size="sm"
                      variant="outline"
                      onClick={() => handleViewSyllabus(teacher)}
                      className="flex-1 gap-1"
                    >
                      <FileText className="w-3 h-3" />
                      View Syllabus
                    </Button>
                  )}
                  {teacher.demo_video_url && (
                    <Button
                      size="sm"
                      variant="outline"
                      onClick={() => handleWatchDemo(teacher)}
                      className="flex-1 gap-1"
                    >
                      <Play className="w-3 h-3" />
                      Watch Demo
                    </Button>
                  )}
                </div>
              </div>
            </div>
          );
        })}
      </div>

      {/* Syllabus Dialog */}
      <Dialog open={syllabusDialogOpen} onOpenChange={setSyllabusDialogOpen}>
        <DialogContent className="max-w-lg max-h-[80vh] overflow-y-auto">
          <DialogHeader>
            <DialogTitle>Syllabus - {selectedSyllabus?.teacherName}</DialogTitle>
          </DialogHeader>
          <div className="prose prose-sm max-w-none">
            <pre className="whitespace-pre-wrap text-sm text-foreground bg-secondary/50 p-4 rounded-lg">
              {selectedSyllabus?.content}
            </pre>
          </div>
        </DialogContent>
      </Dialog>

      {/* Video Dialog */}
      <Dialog open={videoDialogOpen} onOpenChange={setVideoDialogOpen}>
        <DialogContent className="max-w-3xl">
          <DialogHeader>
            <DialogTitle>Demo Video - {selectedVideo?.teacherName}</DialogTitle>
          </DialogHeader>
          <div className="aspect-video bg-black rounded-lg overflow-hidden">
            {selectedVideo && (
              <iframe
                src={getEmbedUrl(selectedVideo.url)}
                className="w-full h-full"
                allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
                allowFullScreen
              />
            )}
          </div>
        </DialogContent>
      </Dialog>
    </div>
  );
}
