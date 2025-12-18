import { useState, useEffect } from "react";
import { supabase } from "@/integrations/supabase/client";
import { Search, Shield, User, MoreVertical, UserCog } from "lucide-react";
import { Input } from "@/components/ui/input";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { Button } from "@/components/ui/button";
import { toast } from "sonner";
import { Badge } from "@/components/ui/badge";

interface StudentWithRole {
  id: string;
  email: string;
  full_name: string;
  phone_number: string | null;
  state: string | null;
  created_at: string | null;
  role: "admin" | "student";
}

export function StudentsTable() {
  const [students, setStudents] = useState<StudentWithRole[]>([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState("");

  const fetchStudents = async () => {
    setLoading(true);
    
    // Fetch profiles
    const { data: profiles, error: profilesError } = await supabase
      .from("profiles")
      .select("*")
      .order("created_at", { ascending: false });

    if (profilesError) {
      toast.error("Failed to fetch students");
      setLoading(false);
      return;
    }

    // Fetch roles for all users
    const { data: roles, error: rolesError } = await supabase
      .from("user_roles")
      .select("user_id, role");

    if (rolesError) {
      toast.error("Failed to fetch roles");
      setLoading(false);
      return;
    }

    // Combine profiles with roles
    const rolesMap = new Map(roles?.map(r => [r.user_id, r.role]) || []);
    const studentsWithRoles: StudentWithRole[] = (profiles || []).map(profile => ({
      ...profile,
      role: (rolesMap.get(profile.id) as "admin" | "student") || "student",
    }));

    setStudents(studentsWithRoles);
    setLoading(false);
  };

  useEffect(() => {
    fetchStudents();
  }, []);

  const handleRoleChange = async (userId: string, newRole: "admin" | "student") => {
    const { error } = await supabase
      .from("user_roles")
      .update({ role: newRole })
      .eq("user_id", userId);

    if (error) {
      toast.error("Failed to update role");
      return;
    }

    toast.success(`Role updated to ${newRole}`);
    fetchStudents();
  };

  const filteredStudents = students.filter(student =>
    student.full_name?.toLowerCase().includes(search.toLowerCase()) ||
    student.email?.toLowerCase().includes(search.toLowerCase()) ||
    student.state?.toLowerCase().includes(search.toLowerCase())
  );

  if (loading) {
    return (
      <div className="bg-card rounded-xl border border-border p-8 flex items-center justify-center">
        <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary" />
      </div>
    );
  }

  return (
    <div className="space-y-4">
      {/* Search Bar */}
      <div className="flex items-center gap-4">
        <div className="relative flex-1 max-w-sm">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
          <Input
            placeholder="Search students..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="pl-10"
          />
        </div>
        <div className="text-sm text-muted-foreground">
          {filteredStudents.length} student{filteredStudents.length !== 1 ? "s" : ""}
        </div>
      </div>

      {/* Table */}
      <div className="bg-card rounded-xl border border-border overflow-hidden">
        <Table>
          <TableHeader>
            <TableRow className="bg-secondary/50">
              <TableHead>Student</TableHead>
              <TableHead>Contact</TableHead>
              <TableHead>State</TableHead>
              <TableHead>Role</TableHead>
              <TableHead>Joined</TableHead>
              <TableHead className="w-12"></TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {filteredStudents.length === 0 ? (
              <TableRow>
                <TableCell colSpan={6} className="text-center py-8 text-muted-foreground">
                  No students found
                </TableCell>
              </TableRow>
            ) : (
              filteredStudents.map((student) => (
                <TableRow key={student.id} className="hover:bg-secondary/30">
                  <TableCell>
                    <div className="flex items-center gap-3">
                      <div className="w-9 h-9 rounded-full bg-primary/10 flex items-center justify-center">
                        {student.role === "admin" ? (
                          <Shield className="w-4 h-4 text-brand-amber" />
                        ) : (
                          <User className="w-4 h-4 text-primary" />
                        )}
                      </div>
                      <div>
                        <p className="font-medium text-foreground">{student.full_name || "Unnamed"}</p>
                        <p className="text-xs text-muted-foreground">{student.email}</p>
                      </div>
                    </div>
                  </TableCell>
                  <TableCell className="text-muted-foreground">
                    {student.phone_number || "—"}
                  </TableCell>
                  <TableCell className="text-muted-foreground">
                    {student.state || "—"}
                  </TableCell>
                  <TableCell>
                    <Badge 
                      variant={student.role === "admin" ? "default" : "secondary"}
                      className={student.role === "admin" ? "bg-brand-amber text-white" : ""}
                    >
                      {student.role}
                    </Badge>
                  </TableCell>
                  <TableCell className="text-muted-foreground text-sm">
                    {student.created_at
                      ? new Date(student.created_at).toLocaleDateString()
                      : "—"}
                  </TableCell>
                  <TableCell>
                    <DropdownMenu>
                      <DropdownMenuTrigger asChild>
                        <Button variant="ghost" size="icon" className="h-8 w-8">
                          <MoreVertical className="w-4 h-4" />
                        </Button>
                      </DropdownMenuTrigger>
                      <DropdownMenuContent align="end">
                        <DropdownMenuItem
                          onClick={() => handleRoleChange(student.id, student.role === "admin" ? "student" : "admin")}
                          className="cursor-pointer"
                        >
                          <UserCog className="w-4 h-4 mr-2" />
                          {student.role === "admin" ? "Demote to Student" : "Promote to Admin"}
                        </DropdownMenuItem>
                      </DropdownMenuContent>
                    </DropdownMenu>
                  </TableCell>
                </TableRow>
              ))
            )}
          </TableBody>
        </Table>
      </div>
    </div>
  );
}
