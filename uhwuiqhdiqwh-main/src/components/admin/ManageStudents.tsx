import { useState, useEffect } from "react";
import { supabase } from "@/integrations/supabase/client";
import { Search, Filter, Ban, CheckCircle } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { toast } from "@/hooks/use-toast";
import { Badge } from "@/components/ui/badge";

interface Student {
  id: string;
  full_name: string;
  email: string;
  phone_number: string | null;
  state: string | null;
  is_blocked: boolean;
  created_at: string;
}

interface Course {
  id: string;
  name: string;
  class_level: number;
}

export function ManageStudents() {
  const [students, setStudents] = useState<Student[]>([]);
  const [courses, setCourses] = useState<Course[]>([]);
  const [loading, setLoading] = useState(true);
  const [searchQuery, setSearchQuery] = useState("");
  const [assignDialogOpen, setAssignDialogOpen] = useState(false);
  const [selectedStudent, setSelectedStudent] = useState<Student | null>(null);
  const [selectedCourses, setSelectedCourses] = useState<string[]>([]);
  const [filterBlocked, setFilterBlocked] = useState<string>("all");

  useEffect(() => {
    fetchStudents();
    fetchCourses();
  }, []);

  const fetchStudents = async () => {
    // Get students by fetching users with student role
    const { data: roleData, error: roleError } = await supabase
      .from("user_roles")
      .select("user_id")
      .eq("role", "student");

    if (roleError) {
      toast({ title: "Error fetching students", variant: "destructive" });
      setLoading(false);
      return;
    }

    const studentIds = roleData?.map(r => r.user_id) || [];

    if (studentIds.length === 0) {
      setStudents([]);
      setLoading(false);
      return;
    }

    const { data: profilesData, error: profilesError } = await supabase
      .from("profiles")
      .select("*")
      .in("id", studentIds)
      .order("created_at", { ascending: false });

    if (profilesError) {
      toast({ title: "Error fetching student profiles", variant: "destructive" });
    } else {
      setStudents(profilesData || []);
    }
    setLoading(false);
  };

  const fetchCourses = async () => {
    const { data } = await supabase.from("courses").select("id, name, class_level");
    setCourses(data || []);
  };

  const handleToggleBlock = async (student: Student) => {
    const newBlockedState = !student.is_blocked;
    
    const { error } = await supabase
      .from("profiles")
      .update({ is_blocked: newBlockedState })
      .eq("id", student.id);

    if (error) {
      toast({ title: "Error updating student status", variant: "destructive" });
    } else {
      toast({ 
        title: newBlockedState ? "Student blocked" : "Student unblocked",
        description: `${student.full_name} has been ${newBlockedState ? "blocked" : "unblocked"}.`
      });
      fetchStudents();
    }
  };

  const openAssignDialog = async (student: Student) => {
    setSelectedStudent(student);
    
    // Fetch current course assignments
    const { data } = await supabase
      .from("course_students")
      .select("course_id")
      .eq("student_id", student.id);

    setSelectedCourses(data?.map(d => d.course_id) || []);
    setAssignDialogOpen(true);
  };

  const handleAssignCourses = async () => {
    if (!selectedStudent) return;

    // Remove existing assignments
    await supabase
      .from("course_students")
      .delete()
      .eq("student_id", selectedStudent.id);

    // Add new assignments
    if (selectedCourses.length > 0) {
      const assignments = selectedCourses.map(courseId => ({
        course_id: courseId,
        student_id: selectedStudent.id,
      }));

      const { error } = await supabase.from("course_students").insert(assignments);

      if (error) {
        toast({ title: "Error assigning courses", variant: "destructive" });
      } else {
        toast({ title: "Courses assigned successfully" });
      }
    }

    setAssignDialogOpen(false);
    setSelectedCourses([]);
    setSelectedStudent(null);
  };

  const filteredStudents = students.filter(student => {
    const matchesSearch = 
      student.full_name.toLowerCase().includes(searchQuery.toLowerCase()) ||
      student.email.toLowerCase().includes(searchQuery.toLowerCase());
    
    const matchesBlocked = 
      filterBlocked === "all" ||
      (filterBlocked === "blocked" && student.is_blocked) ||
      (filterBlocked === "active" && !student.is_blocked);
    
    return matchesSearch && matchesBlocked;
  });

  if (loading) {
    return (
      <div className="flex items-center justify-center h-64">
        <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary" />
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* Filters */}
      <div className="flex flex-col sm:flex-row gap-4">
        <div className="relative flex-1 max-w-sm">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
          <Input
            placeholder="Search students..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="pl-9"
          />
        </div>
        <Select value={filterBlocked} onValueChange={setFilterBlocked}>
          <SelectTrigger className="w-40">
            <SelectValue placeholder="Status" />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="all">All Students</SelectItem>
            <SelectItem value="active">Active</SelectItem>
            <SelectItem value="blocked">Blocked</SelectItem>
          </SelectContent>
        </Select>
      </div>

      {/* Students Table */}
      <div className="bg-card rounded-xl border border-border overflow-hidden">
        {filteredStudents.length === 0 ? (
          <div className="p-12 text-center">
            <p className="text-muted-foreground">No students found.</p>
          </div>
        ) : (
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Student</TableHead>
                <TableHead>Email</TableHead>
                <TableHead>Phone</TableHead>
                <TableHead>State</TableHead>
                <TableHead>Status</TableHead>
                <TableHead className="text-right">Actions</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {filteredStudents.map((student) => (
                <TableRow key={student.id} className={student.is_blocked ? "opacity-60" : ""}>
                  <TableCell>
                    <div className="flex items-center gap-3">
                      <div className="w-9 h-9 rounded-full bg-primary/10 flex items-center justify-center">
                        <span className="text-sm font-bold text-primary">
                          {student.full_name.charAt(0)}
                        </span>
                      </div>
                      <span className="font-medium">{student.full_name}</span>
                    </div>
                  </TableCell>
                  <TableCell className="text-muted-foreground">{student.email}</TableCell>
                  <TableCell className="text-muted-foreground">{student.phone_number || "-"}</TableCell>
                  <TableCell className="text-muted-foreground">{student.state || "-"}</TableCell>
                  <TableCell>
                    {student.is_blocked ? (
                      <Badge variant="destructive" className="gap-1">
                        <Ban className="w-3 h-3" />
                        Blocked
                      </Badge>
                    ) : (
                      <Badge variant="secondary" className="gap-1 bg-brand-teal/10 text-brand-teal border-0">
                        <CheckCircle className="w-3 h-3" />
                        Active
                      </Badge>
                    )}
                  </TableCell>
                  <TableCell className="text-right">
                    <div className="flex gap-2 justify-end">
                      <Button size="sm" variant="outline" onClick={() => openAssignDialog(student)}>
                        Assign Courses
                      </Button>
                      <Button
                        size="sm"
                        variant={student.is_blocked ? "outline" : "destructive"}
                        onClick={() => handleToggleBlock(student)}
                      >
                        {student.is_blocked ? "Unblock" : "Block"}
                      </Button>
                    </div>
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        )}
      </div>

      {/* Assign Courses Dialog */}
      <Dialog open={assignDialogOpen} onOpenChange={setAssignDialogOpen}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Assign Courses to {selectedStudent?.full_name}</DialogTitle>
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
                    <div>
                      <span className="font-medium">{course.name}</span>
                      <span className="text-xs text-muted-foreground ml-2">Class {course.class_level}</span>
                    </div>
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
