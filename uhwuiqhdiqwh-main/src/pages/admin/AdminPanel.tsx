import { useState } from "react";
import { AdminLayout } from "@/components/admin/AdminLayout";
import { ManageTeachers } from "@/components/admin/ManageTeachers";
import { ManageStudents } from "@/components/admin/ManageStudents";
import { ManageCourses } from "@/components/admin/ManageCourses";

export default function AdminPanel() {
  const [activeTab, setActiveTab] = useState("teachers");

  return (
    <AdminLayout activeTab={activeTab} onTabChange={setActiveTab}>
      {activeTab === "teachers" && <ManageTeachers />}
      {activeTab === "students" && <ManageStudents />}
      {activeTab === "courses" && <ManageCourses />}
    </AdminLayout>
  );
}
