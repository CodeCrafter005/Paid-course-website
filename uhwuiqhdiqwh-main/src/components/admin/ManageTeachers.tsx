import { useState, useEffect } from "react";
import { supabase } from "@/integrations/supabase/client";
import { Plus, Pencil, Trash2, Search, Filter, X } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { toast } from "@/hooks/use-toast";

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
}

const initialFormState = {
  full_name: "",
  photo_url: "",
  years_experience: 0,
  subject: "",
  class_level: 1,
  class_timings: "",
  start_date: "",
  demo_video_url: "",
};

export function ManageTeachers() {
  const [teachers, setTeachers] = useState<Teacher[]>([]);
  const [courses, setCourses] = useState<Course[]>([]);
  const [loading, setLoading] = useState(true);
  const [dialogOpen, setDialogOpen] = useState(false);
  const [assignDialogOpen, setAssignDialogOpen] = useState(false);
  const [editingTeacher, setEditingTeacher] = useState<Teacher | null>(null);
  const [selectedTeacher, setSelectedTeacher] = useState<Teacher | null>(null);
  const [formData, setFormData] = useState(initialFormState);
  const [searchQuery, setSearchQuery] = useState("");
  const [filterClass, setFilterClass] = useState<string>("all");
  const [filterSubject, setFilterSubject] = useState<string>("all");
  const [selectedCourses, setSelectedCourses] = useState<string[]>([]);

  useEffect(() => {
    fetchTeachers();
    fetchCourses();

    const channel = supabase
      .channel("teachers-changes")
      .on("postgres_changes", { event: "*", schema: "public", table: "teachers" }, () => {
        fetchTeachers();
      })
      .subscribe();

    return () => {
      supabase.removeChannel(channel);
    };
  }, []);

  const fetchTeachers = async () => {
    const { data, error } = await supabase
      .from("teachers")
      .select("*")
      .order("created_at", { ascending: false });

    if (error) {
      toast({ title: "Error fetching teachers", variant: "destructive" });
    } else {
      setTeachers(data || []);
    }
    setLoading(false);
  };

  const fetchCourses = async () => {
    const { data } = await supabase.from("courses").select("id, name");
    setCourses(data || []);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    
    const payload = {
      full_name: formData.full_name,
      photo_url: formData.photo_url || null,
      years_experience: formData.years_experience,
      subject: formData.subject,
      class_level: formData.class_level,
      class_timings: formData.class_timings || null,
      start_date: formData.start_date || null,
      demo_video_url: formData.demo_video_url || null,
    };

    if (editingTeacher) {
      const { error } = await supabase
        .from("teachers")
        .update(payload)
        .eq("id", editingTeacher.id);

      if (error) {
        toast({ title: "Error updating teacher", variant: "destructive" });
      } else {
        toast({ title: "Teacher updated successfully" });
        setDialogOpen(false);
        resetForm();
      }
    } else {
      const { error } = await supabase.from("teachers").insert([payload]);

      if (error) {
        toast({ title: "Error adding teacher", variant: "destructive" });
      } else {
        toast({ title: "Teacher added successfully" });
        setDialogOpen(false);
        resetForm();
      }
    }
  };

  const handleDelete = async (id: string) => {
    if (!confirm("Are you sure you want to delete this teacher?")) return;

    const { error } = await supabase.from("teachers").delete().eq("id", id);

    if (error) {
      toast({ title: "Error deleting teacher", variant: "destructive" });
    } else {
      toast({ title: "Teacher deleted successfully" });
    }
  };

  const handleEdit = (teacher: Teacher) => {
    setEditingTeacher(teacher);
    setFormData({
      full_name: teacher.full_name,
      photo_url: teacher.photo_url || "",
      years_experience: teacher.years_experience,
      subject: teacher.subject,
      class_level: teacher.class_level,
      class_timings: teacher.class_timings || "",
      start_date: teacher.start_date || "",
      demo_video_url: teacher.demo_video_url || "",
    });
    setDialogOpen(true);
  };

  const handleAssignCourses = async () => {
    if (!selectedTeacher) return;

    // First, remove existing assignments
    await supabase
      .from("course_teachers")
      .delete()
      .eq("teacher_id", selectedTeacher.id);

    // Then add new assignments
    if (selectedCourses.length > 0) {
      const assignments = selectedCourses.map(courseId => ({
        course_id: courseId,
        teacher_id: selectedTeacher.id,
      }));

      const { error } = await supabase.from("course_teachers").insert(assignments);

      if (error) {
        toast({ title: "Error assigning courses", variant: "destructive" });
      } else {
        toast({ title: "Courses assigned successfully" });
      }
    }

    setAssignDialogOpen(false);
    setSelectedCourses([]);
    setSelectedTeacher(null);
  };

  const openAssignDialog = async (teacher: Teacher) => {
    setSelectedTeacher(teacher);
    
    // Fetch current assignments
    const { data } = await supabase
      .from("course_teachers")
      .select("course_id")
      .eq("teacher_id", teacher.id);

    setSelectedCourses(data?.map(d => d.course_id) || []);
    setAssignDialogOpen(true);
  };

  const resetForm = () => {
    setFormData(initialFormState);
    setEditingTeacher(null);
  };

  const filteredTeachers = teachers.filter(teacher => {
    const matchesSearch = teacher.full_name.toLowerCase().includes(searchQuery.toLowerCase()) ||
                         teacher.subject.toLowerCase().includes(searchQuery.toLowerCase());
    const matchesClass = filterClass === "all" || teacher.class_level.toString() === filterClass;
    const matchesSubject = filterSubject === "all" || teacher.subject === filterSubject;
    return matchesSearch && matchesClass && matchesSubject;
  });

  const uniqueSubjects = [...new Set(teachers.map(t => t.subject))];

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
              placeholder="Search teachers..."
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
          <Select value={filterSubject} onValueChange={setFilterSubject}>
            <SelectTrigger className="w-40">
              <SelectValue placeholder="Subject" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="all">All Subjects</SelectItem>
              {uniqueSubjects.map(subject => (
                <SelectItem key={subject} value={subject}>{subject}</SelectItem>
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
              Add Teacher
            </Button>
          </DialogTrigger>
          <DialogContent className="max-w-md max-h-[90vh] overflow-y-auto">
            <DialogHeader>
              <DialogTitle>{editingTeacher ? "Edit Teacher" : "Add New Teacher"}</DialogTitle>
            </DialogHeader>
            <form onSubmit={handleSubmit} className="space-y-4">
              <div>
                <Label htmlFor="full_name">Full Name *</Label>
                <Input
                  id="full_name"
                  value={formData.full_name}
                  onChange={(e) => setFormData({ ...formData, full_name: e.target.value })}
                  required
                />
              </div>
              <div>
                <Label htmlFor="photo_url">Photo URL</Label>
                <Input
                  id="photo_url"
                  value={formData.photo_url}
                  onChange={(e) => setFormData({ ...formData, photo_url: e.target.value })}
                  placeholder="https://..."
                />
              </div>
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <Label htmlFor="years_experience">Years Experience *</Label>
                  <Input
                    id="years_experience"
                    type="number"
                    min="0"
                    value={formData.years_experience}
                    onChange={(e) => setFormData({ ...formData, years_experience: parseInt(e.target.value) || 0 })}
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
              </div>
              <div>
                <Label htmlFor="subject">Subject *</Label>
                <Input
                  id="subject"
                  value={formData.subject}
                  onChange={(e) => setFormData({ ...formData, subject: e.target.value })}
                  required
                />
              </div>
              <div>
                <Label htmlFor="class_timings">Class Timings</Label>
                <Input
                  id="class_timings"
                  value={formData.class_timings}
                  onChange={(e) => setFormData({ ...formData, class_timings: e.target.value })}
                  placeholder="e.g., Mon-Fri 10:00 AM"
                />
              </div>
              <div>
                <Label htmlFor="start_date">Start Date</Label>
                <Input
                  id="start_date"
                  type="date"
                  value={formData.start_date}
                  onChange={(e) => setFormData({ ...formData, start_date: e.target.value })}
                />
              </div>
              <div>
                <Label htmlFor="demo_video_url">Demo Video URL</Label>
                <Input
                  id="demo_video_url"
                  value={formData.demo_video_url}
                  onChange={(e) => setFormData({ ...formData, demo_video_url: e.target.value })}
                  placeholder="https://youtube.com/..."
                />
              </div>
              <div className="flex gap-3 pt-4">
                <Button type="button" variant="outline" onClick={() => setDialogOpen(false)} className="flex-1">
                  Cancel
                </Button>
                <Button type="submit" className="flex-1">
                  {editingTeacher ? "Update" : "Add"} Teacher
                </Button>
              </div>
            </form>
          </DialogContent>
        </Dialog>
      </div>

      {/* Teachers Grid */}
      {filteredTeachers.length === 0 ? (
        <div className="bg-card rounded-xl border border-border p-12 text-center">
          <p className="text-muted-foreground">No teachers found.</p>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {filteredTeachers.map((teacher) => (
            <div key={teacher.id} className="bg-card rounded-xl border border-border p-5 space-y-4">
              <div className="flex items-start gap-4">
                <div className="w-16 h-16 rounded-full bg-primary/10 flex items-center justify-center overflow-hidden flex-shrink-0">
                  {teacher.photo_url ? (
                    <img src={teacher.photo_url} alt={teacher.full_name} className="w-full h-full object-cover" />
                  ) : (
                    <span className="text-2xl font-display font-bold text-primary">
                      {teacher.full_name.charAt(0)}
                    </span>
                  )}
                </div>
                <div className="flex-1 min-w-0">
                  <h3 className="font-semibold text-foreground truncate">{teacher.full_name}</h3>
                  <p className="text-sm text-muted-foreground">{teacher.subject}</p>
                  <div className="flex gap-2 mt-1">
                    <span className="text-xs px-2 py-0.5 rounded-full bg-primary/10 text-primary">
                      Class {teacher.class_level}
                    </span>
                    <span className="text-xs px-2 py-0.5 rounded-full bg-brand-teal/10 text-brand-teal">
                      {teacher.years_experience} yrs exp
                    </span>
                  </div>
                </div>
              </div>

              {teacher.class_timings && (
                <p className="text-sm text-muted-foreground">
                  <strong>Timings:</strong> {teacher.class_timings}
                </p>
              )}

              <div className="flex gap-2 pt-2 border-t border-border">
                <Button size="sm" variant="outline" onClick={() => handleEdit(teacher)} className="flex-1">
                  <Pencil className="w-3 h-3 mr-1" />
                  Edit
                </Button>
                <Button size="sm" variant="outline" onClick={() => openAssignDialog(teacher)}>
                  Assign
                </Button>
                <Button size="sm" variant="destructive" onClick={() => handleDelete(teacher.id)}>
                  <Trash2 className="w-3 h-3" />
                </Button>
              </div>
            </div>
          ))}
        </div>
      )}

      {/* Assign Courses Dialog */}
      <Dialog open={assignDialogOpen} onOpenChange={setAssignDialogOpen}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Assign Courses to {selectedTeacher?.full_name}</DialogTitle>
          </DialogHeader>
          <div className="space-y-4">
            {courses.length === 0 ? (
              <p className="text-muted-foreground text-center py-4">No courses available. Create courses first.</p>
            ) : (
              <div className="space-y-2 max-h-64 overflow-y-auto">
                {courses.map(course => (
                  <label key={course.id} className="flex items-center gap-3 p-3 rounded-lg border border-border hover:bg-secondary cursor-pointer">
                    <input
                      type="checkbox"
                      checked={selectedCourses.includes(course.id)}
                      onChange={(e) => {
                        if (e.target.checked) {
                          setSelectedCourses([...selectedCourses, course.id]);
                        } else {
                          setSelectedCourses(selectedCourses.filter(id => id !== course.id));
                        }
                      }}
                      className="rounded border-border"
                    />
                    <span className="font-medium">{course.name}</span>
                  </label>
                ))}
              </div>
            )}
            <div className="flex gap-3 pt-4">
              <Button variant="outline" onClick={() => setAssignDialogOpen(false)} className="flex-1">
                Cancel
              </Button>
              <Button onClick={handleAssignCourses} className="flex-1" disabled={courses.length === 0}>
                Save Assignments
              </Button>
            </div>
          </div>
        </DialogContent>
      </Dialog>
    </div>
  );
}
