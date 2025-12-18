import { useState, useEffect } from "react";
import { supabase } from "@/integrations/supabase/client";
import { Plus, Pencil, Trash2, Search, Users, GraduationCap } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { toast } from "@/hooks/use-toast";

interface Course {
  id: string;
  name: string;
  class_level: number;
  syllabus: string | null;
  created_at: string;
}

interface Teacher {
  id: string;
  full_name: string;
  subject: string;
}

const initialFormState = {
  name: "",
  class_level: 1,
  syllabus: "",
};

export function ManageCourses() {
  const [courses, setCourses] = useState<Course[]>([]);
  const [teachers, setTeachers] = useState<Teacher[]>([]);
  const [courseTeachers, setCourseTeachers] = useState<Record<string, string[]>>({});
  const [loading, setLoading] = useState(true);
  const [dialogOpen, setDialogOpen] = useState(false);
  const [assignDialogOpen, setAssignDialogOpen] = useState(false);
  const [editingCourse, setEditingCourse] = useState<Course | null>(null);
  const [selectedCourse, setSelectedCourse] = useState<Course | null>(null);
  const [formData, setFormData] = useState(initialFormState);
  const [searchQuery, setSearchQuery] = useState("");
  const [filterClass, setFilterClass] = useState<string>("all");
  const [selectedTeachers, setSelectedTeachers] = useState<string[]>([]);

  useEffect(() => {
    fetchCourses();
    fetchTeachers();

    const channel = supabase
      .channel("courses-changes")
      .on("postgres_changes", { event: "*", schema: "public", table: "courses" }, () => {
        fetchCourses();
      })
      .subscribe();

    return () => {
      supabase.removeChannel(channel);
    };
  }, []);

  const fetchCourses = async () => {
    const { data, error } = await supabase
      .from("courses")
      .select("*")
      .order("created_at", { ascending: false });

    if (error) {
      toast({ title: "Error fetching courses", variant: "destructive" });
    } else {
      setCourses(data || []);
      
      // Fetch teacher assignments for each course
      const { data: assignments } = await supabase
        .from("course_teachers")
        .select("course_id, teacher_id");
      
      const teacherMap: Record<string, string[]> = {};
      assignments?.forEach(a => {
        if (!teacherMap[a.course_id]) teacherMap[a.course_id] = [];
        teacherMap[a.course_id].push(a.teacher_id);
      });
      setCourseTeachers(teacherMap);
    }
    setLoading(false);
  };

  const fetchTeachers = async () => {
    const { data } = await supabase.from("teachers").select("id, full_name, subject");
    setTeachers(data || []);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    
    const payload = {
      name: formData.name,
      class_level: formData.class_level,
      syllabus: formData.syllabus || null,
    };

    if (editingCourse) {
      const { error } = await supabase
        .from("courses")
        .update(payload)
        .eq("id", editingCourse.id);

      if (error) {
        toast({ title: "Error updating course", variant: "destructive" });
      } else {
        toast({ title: "Course updated successfully" });
        setDialogOpen(false);
        resetForm();
      }
    } else {
      const { error } = await supabase.from("courses").insert([payload]);

      if (error) {
        toast({ title: "Error creating course", variant: "destructive" });
      } else {
        toast({ title: "Course created successfully" });
        setDialogOpen(false);
        resetForm();
      }
    }
  };

  const handleDelete = async (id: string) => {
    if (!confirm("Are you sure you want to delete this course?")) return;

    const { error } = await supabase.from("courses").delete().eq("id", id);

    if (error) {
      toast({ title: "Error deleting course", variant: "destructive" });
    } else {
      toast({ title: "Course deleted successfully" });
    }
  };

  const handleEdit = (course: Course) => {
    setEditingCourse(course);
    setFormData({
      name: course.name,
      class_level: course.class_level,
      syllabus: course.syllabus || "",
    });
    setDialogOpen(true);
  };

  const handleAssignTeachers = async () => {
    if (!selectedCourse) return;

    // Remove existing assignments
    await supabase
      .from("course_teachers")
      .delete()
      .eq("course_id", selectedCourse.id);

    // Add new assignments
    if (selectedTeachers.length > 0) {
      const assignments = selectedTeachers.map(teacherId => ({
        course_id: selectedCourse.id,
        teacher_id: teacherId,
      }));

      const { error } = await supabase.from("course_teachers").insert(assignments);

      if (error) {
        toast({ title: "Error assigning teachers", variant: "destructive" });
      } else {
        toast({ title: "Teachers assigned successfully" });
        fetchCourses();
      }
    }

    setAssignDialogOpen(false);
    setSelectedTeachers([]);
    setSelectedCourse(null);
  };

  const openAssignDialog = (course: Course) => {
    setSelectedCourse(course);
    setSelectedTeachers(courseTeachers[course.id] || []);
    setAssignDialogOpen(true);
  };

  const resetForm = () => {
    setFormData(initialFormState);
    setEditingCourse(null);
  };

  const filteredCourses = courses.filter(course => {
    const matchesSearch = course.name.toLowerCase().includes(searchQuery.toLowerCase());
    const matchesClass = filterClass === "all" || course.class_level.toString() === filterClass;
    return matchesSearch && matchesClass;
  });

  const getTeacherNames = (courseId: string) => {
    const teacherIds = courseTeachers[courseId] || [];
    return teachers
      .filter(t => teacherIds.includes(t.id))
      .map(t => t.full_name);
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center h-64">
        <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary" />
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* Header Actions */}
      <div className="flex flex-col sm:flex-row gap-4 justify-between">
        <div className="flex flex-1 gap-3">
          <div className="relative flex-1 max-w-sm">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
            <Input
              placeholder="Search courses..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="pl-9"
            />
          </div>
          <Select value={filterClass} onValueChange={setFilterClass}>
            <SelectTrigger className="w-32">
              <SelectValue placeholder="Class" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="all">All Classes</SelectItem>
              {[...Array(12)].map((_, i) => (
                <SelectItem key={i + 1} value={(i + 1).toString()}>
                  Class {i + 1}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        </div>

        <Dialog open={dialogOpen} onOpenChange={(open) => {
          setDialogOpen(open);
          if (!open) resetForm();
        }}>
          <DialogTrigger asChild>
            <Button className="gap-2">
              <Plus className="w-4 h-4" />
              Create Course
            </Button>
          </DialogTrigger>
          <DialogContent className="max-w-md">
            <DialogHeader>
              <DialogTitle>{editingCourse ? "Edit Course" : "Create New Course"}</DialogTitle>
            </DialogHeader>
            <form onSubmit={handleSubmit} className="space-y-4">
              <div>
                <Label htmlFor="name">Course Name *</Label>
                <Input
                  id="name"
                  value={formData.name}
                  onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                  required
                />
              </div>
              <div>
                <Label htmlFor="class_level">Class Level *</Label>
                <Select
                  value={formData.class_level.toString()}
                  onValueChange={(v) => setFormData({ ...formData, class_level: parseInt(v) })}
                >
                  <SelectTrigger>
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    {[...Array(12)].map((_, i) => (
                      <SelectItem key={i + 1} value={(i + 1).toString()}>
                        Class {i + 1}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
              <div>
                <Label htmlFor="syllabus">Syllabus Content</Label>
                <Textarea
                  id="syllabus"
                  value={formData.syllabus}
                  onChange={(e) => setFormData({ ...formData, syllabus: e.target.value })}
                  placeholder="Enter syllabus details..."
                  rows={5}
                />
              </div>
              <div className="flex gap-3 pt-4">
                <Button type="button" variant="outline" onClick={() => setDialogOpen(false)} className="flex-1">
                  Cancel
                </Button>
                <Button type="submit" className="flex-1">
                  {editingCourse ? "Update" : "Create"} Course
                </Button>
              </div>
            </form>
          </DialogContent>
        </Dialog>
      </div>

      {/* Courses Grid */}
      {filteredCourses.length === 0 ? (
        <div className="bg-card rounded-xl border border-border p-12 text-center">
          <p className="text-muted-foreground">No courses found.</p>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {filteredCourses.map((course) => {
            const assignedTeachers = getTeacherNames(course.id);
            
            return (
              <div key={course.id} className="bg-card rounded-xl border border-border p-5 space-y-4">
                <div>
                  <div className="flex items-start justify-between">
                    <div>
                      <h3 className="font-semibold text-foreground">{course.name}</h3>
                      <span className="text-xs px-2 py-0.5 rounded-full bg-primary/10 text-primary mt-1 inline-block">
                        Class {course.class_level}
                      </span>
                    </div>
                  </div>
                </div>

                {assignedTeachers.length > 0 && (
                  <div className="flex items-center gap-2 text-sm text-muted-foreground">
                    <GraduationCap className="w-4 h-4" />
                    <span>{assignedTeachers.join(", ")}</span>
                  </div>
                )}

                {course.syllabus && (
                  <p className="text-sm text-muted-foreground line-clamp-2">
                    {course.syllabus}
                  </p>
                )}

                <div className="flex gap-2 pt-2 border-t border-border">
                  <Button size="sm" variant="outline" onClick={() => handleEdit(course)} className="flex-1">
                    <Pencil className="w-3 h-3 mr-1" />
                    Edit
                  </Button>
                  <Button size="sm" variant="outline" onClick={() => openAssignDialog(course)}>
                    <GraduationCap className="w-3 h-3 mr-1" />
                    Teachers
                  </Button>
                  <Button size="sm" variant="destructive" onClick={() => handleDelete(course.id)}>
                    <Trash2 className="w-3 h-3" />
                  </Button>
                </div>
              </div>
            );
          })}
        </div>
      )}

      {/* Assign Teachers Dialog */}
      <Dialog open={assignDialogOpen} onOpenChange={setAssignDialogOpen}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Assign Teachers to {selectedCourse?.name}</DialogTitle>
          </DialogHeader>
          <div className="space-y-4">
            {teachers.length === 0 ? (
              <p className="text-muted-foreground text-center py-4">No teachers available. Add teachers first.</p>
            ) : (
              <div className="space-y-2 max-h-64 overflow-y-auto">
                {teachers.map(teacher => (
                  <label key={teacher.id} className="flex items-center gap-3 p-3 rounded-lg border border-border hover:bg-secondary cursor-pointer">
                    <input
                      type="checkbox"
                      checked={selectedTeachers.includes(teacher.id)}
                      onChange={(e) => {
                        if (e.target.checked) {
                          setSelectedTeachers([...selectedTeachers, teacher.id]);
                        } else {
                          setSelectedTeachers(selectedTeachers.filter(id => id !== teacher.id));
                        }
                      }}
                      className="rounded border-border"
                    />
                    <div>
                      <span className="font-medium">{teacher.full_name}</span>
                      <span className="text-xs text-muted-foreground ml-2">{teacher.subject}</span>
                    </div>
                  </label>
                ))}
              </div>
            )}
            <div className="flex gap-3 pt-4">
              <Button variant="outline" onClick={() => setAssignDialogOpen(false)} className="flex-1">
                Cancel
              </Button>
              <Button onClick={handleAssignTeachers} className="flex-1" disabled={teachers.length === 0}>
                Save Assignments
              </Button>
            </div>
          </div>
        </DialogContent>
      </Dialog>
    </div>
  );
}
