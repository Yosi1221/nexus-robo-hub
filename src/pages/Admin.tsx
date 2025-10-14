import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import DashboardLayout from "@/components/DashboardLayout";
import { useUserRole } from "@/hooks/useUserRole";
import { supabase } from "@/integrations/supabase/client";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { toast } from "sonner";
import { Users, FolderKanban, Bell, CheckCircle, XCircle, Clock, Download } from "lucide-react";
import * as XLSX from 'xlsx';

interface Project {
  id: string;
  title: string;
  description: string;
  status: string;
  approval_status: string;
  created_at: string;
  leader_id: string;
  profiles: { full_name: string; email: string } | null;
}

interface Profile {
  id: string;
  full_name: string;
  email: string;
  avatar_url?: string;
  suspended: boolean;
  created_at: string;
}

interface UserRole {
  role: string;
}

export default function Admin() {
  const navigate = useNavigate();
  const { isAdmin, loading } = useUserRole();
  const [projects, setProjects] = useState<Project[]>([]);
  const [members, setMembers] = useState<Profile[]>([]);
  const [memberRoles, setMemberRoles] = useState<Record<string, string>>({});
  const [stats, setStats] = useState({ totalMembers: 0, pendingProjects: 0, activeProjects: 0 });

  useEffect(() => {
    if (!loading && !isAdmin) {
      toast.error("Access denied. Admin only.");
      navigate("/dashboard");
    }
  }, [isAdmin, loading, navigate]);

  useEffect(() => {
    if (isAdmin) {
      fetchData();
      
      // Subscribe to realtime updates
      const channel = supabase
        .channel('admin-updates')
        .on('postgres_changes', { event: '*', schema: 'public', table: 'profiles' }, () => {
          fetchData();
        })
        .on('postgres_changes', { event: '*', schema: 'public', table: 'projects' }, () => {
          fetchData();
        })
        .on('postgres_changes', { event: '*', schema: 'public', table: 'user_roles' }, () => {
          fetchData();
        })
        .subscribe();

      return () => {
        supabase.removeChannel(channel);
      };
    }
  }, [isAdmin]);

  const fetchData = async () => {
    // Fetch projects
    const { data: projectsData } = await supabase
      .from('projects')
      .select(`
        *,
        profiles:leader_id (full_name, email)
      `)
      .order('created_at', { ascending: false });

    if (projectsData) {
      setProjects(projectsData);
      setStats(prev => ({
        ...prev,
        pendingProjects: projectsData.filter(p => p.approval_status === 'pending').length,
        activeProjects: projectsData.filter(p => p.approval_status === 'approved').length,
      }));
    }

    // Fetch members
    const { data: membersData } = await supabase
      .from('profiles')
      .select('*')
      .order('created_at', { ascending: false });

    if (membersData) {
      setMembers(membersData);
      setStats(prev => ({ ...prev, totalMembers: membersData.length }));
      
      // Fetch roles separately
      const { data: rolesData } = await supabase
        .from('user_roles')
        .select('user_id, role');
      
      if (rolesData) {
        const rolesMap: Record<string, string> = {};
        rolesData.forEach(r => {
          if (!rolesMap[r.user_id] || r.role === 'admin') {
            rolesMap[r.user_id] = r.role;
          }
        });
        setMemberRoles(rolesMap);
      }
    }
  };

  const handleApproveProject = async (projectId: string) => {
    const { data: { user } } = await supabase.auth.getUser();
    
    const { error } = await supabase
      .from('projects')
      .update({
        approval_status: 'approved',
        reviewed_by: user?.id,
        reviewed_at: new Date().toISOString(),
      })
      .eq('id', projectId);

    if (error) {
      toast.error("Failed to approve project");
    } else {
      toast.success("Project approved successfully");
      fetchData();
    }
  };

  const handleRejectProject = async (projectId: string) => {
    const { data: { user } } = await supabase.auth.getUser();
    
    const { error } = await supabase
      .from('projects')
      .update({
        approval_status: 'rejected',
        reviewed_by: user?.id,
        reviewed_at: new Date().toISOString(),
      })
      .eq('id', projectId);

    if (error) {
      toast.error("Failed to reject project");
    } else {
      toast.success("Project rejected");
      fetchData();
    }
  };

  const handleAssignRole = async (userId: string, role: 'admin' | 'member') => {
    const { data: { user } } = await supabase.auth.getUser();
    if (!user) return;

    const { error } = await supabase
      .from('user_roles')
      .insert({ user_id: userId, role, assigned_by: user.id });

    if (error) {
      toast.error(`Failed to assign ${role} role`);
    } else {
      toast.success(`${role} role assigned successfully`);
      fetchData();
    }
  };

  const handleRemoveRole = async (userId: string) => {
    const { error } = await supabase
      .from('user_roles')
      .delete()
      .eq('user_id', userId);

    if (error) {
      toast.error("Failed to remove role");
    } else {
      toast.success("Role removed successfully");
      fetchData();
    }
  };

  const handleSuspendUser = async (userId: string, suspend: boolean) => {
    const { error } = await supabase
      .from('profiles')
      .update({ suspended: suspend })
      .eq('id', userId);

    if (error) {
      toast.error(`Failed to ${suspend ? 'suspend' : 'unsuspend'} user`);
    } else {
      toast.success(`User ${suspend ? 'suspended' : 'unsuspended'} successfully`);
      fetchData();
    }
  };

  const exportToExcel = (data: any[], filename: string) => {
    const worksheet = XLSX.utils.json_to_sheet(data);
    const workbook = XLSX.utils.book_new();
    XLSX.utils.book_append_sheet(workbook, worksheet, 'Data');
    XLSX.writeFile(workbook, `${filename}_${new Date().toISOString().split('T')[0]}.xlsx`);
  };

  const exportProjects = () => {
    const data = projects.map(p => ({
      Title: p.title,
      Description: p.description,
      Status: p.status,
      Approval: p.approval_status,
      Leader: p.profiles?.full_name || 'Unknown',
      Email: p.profiles?.email || '',
      Created: new Date(p.created_at).toLocaleDateString(),
    }));
    exportToExcel(data, 'ARC_Projects');
    toast.success("Projects exported successfully");
  };

  const exportMembers = () => {
    const data = members.map(m => ({
      Name: m.full_name,
      Email: m.email,
      Role: memberRoles[m.id] || 'guest',
      Joined: new Date(m.created_at).toLocaleDateString(),
    }));
    exportToExcel(data, 'ARC_Members');
    toast.success("Members exported successfully");
  };

  if (loading) {
    return (
      <DashboardLayout>
        <div className="flex items-center justify-center min-h-[400px]">
          <div className="animate-pulse text-muted-foreground">Loading admin panel...</div>
        </div>
      </DashboardLayout>
    );
  }

  if (!isAdmin) {
    return null;
  }

  return (
    <DashboardLayout>
      <div className="space-y-6 animate-fade-in">
        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-4xl font-bold bg-gradient-to-r from-primary to-accent bg-clip-text text-transparent">
              Admin Dashboard
            </h1>
            <p className="text-muted-foreground mt-2">Manage ARC members, projects, and approvals</p>
          </div>
        </div>

        {/* Stats Cards */}
        <div className="grid gap-4 md:grid-cols-3">
          <Card className="bg-card/50 backdrop-blur border-primary/20">
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">Total Members</CardTitle>
              <Users className="h-4 w-4 text-primary" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">{stats.totalMembers}</div>
            </CardContent>
          </Card>
          
          <Card className="bg-card/50 backdrop-blur border-accent/20">
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">Pending Approvals</CardTitle>
              <Clock className="h-4 w-4 text-accent" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">{stats.pendingProjects}</div>
            </CardContent>
          </Card>
          
          <Card className="bg-card/50 backdrop-blur border-primary/20">
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">Active Projects</CardTitle>
              <FolderKanban className="h-4 w-4 text-primary" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">{stats.activeProjects}</div>
            </CardContent>
          </Card>
        </div>

        <Tabs defaultValue="projects" className="space-y-4">
          <TabsList className="bg-card/50 backdrop-blur border border-primary/20">
            <TabsTrigger value="projects">Project Approvals</TabsTrigger>
            <TabsTrigger value="members">Member Management</TabsTrigger>
          </TabsList>

          <TabsContent value="projects" className="space-y-4">
            <Card className="bg-card/50 backdrop-blur border-primary/20">
              <CardHeader className="flex flex-row items-center justify-between">
                <div>
                  <CardTitle>Projects</CardTitle>
                  <CardDescription>Review and approve member projects</CardDescription>
                </div>
                <Button onClick={exportProjects} variant="outline" size="sm">
                  <Download className="h-4 w-4 mr-2" />
                  Export Excel
                </Button>
              </CardHeader>
              <CardContent>
                <Table>
                  <TableHeader>
                    <TableRow>
                      <TableHead>Title</TableHead>
                      <TableHead>Leader</TableHead>
                      <TableHead>Status</TableHead>
                      <TableHead>Approval</TableHead>
                      <TableHead className="text-right">Actions</TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {projects.map((project) => (
                      <TableRow key={project.id}>
                        <TableCell className="font-medium">{project.title}</TableCell>
                        <TableCell>{project.profiles?.full_name || 'Unknown'}</TableCell>
                        <TableCell>
                          <Badge variant="outline">{project.status}</Badge>
                        </TableCell>
                        <TableCell>
                          <Badge
                            variant={
                              project.approval_status === 'approved'
                                ? 'default'
                                : project.approval_status === 'rejected'
                                ? 'destructive'
                                : 'secondary'
                            }
                          >
                            {project.approval_status}
                          </Badge>
                        </TableCell>
                        <TableCell className="text-right space-x-2">
                          {project.approval_status === 'pending' && (
                            <>
                              <Button
                                size="sm"
                                variant="outline"
                                onClick={() => handleApproveProject(project.id)}
                              >
                                <CheckCircle className="h-4 w-4 mr-1" />
                                Approve
                              </Button>
                              <Button
                                size="sm"
                                variant="destructive"
                                onClick={() => handleRejectProject(project.id)}
                              >
                                <XCircle className="h-4 w-4 mr-1" />
                                Reject
                              </Button>
                            </>
                          )}
                        </TableCell>
                      </TableRow>
                    ))}
                  </TableBody>
                </Table>
              </CardContent>
            </Card>
          </TabsContent>

          <TabsContent value="members" className="space-y-4">
            <Card className="bg-card/50 backdrop-blur border-primary/20">
              <CardHeader className="flex flex-row items-center justify-between">
                <div>
                  <CardTitle>Members</CardTitle>
                  <CardDescription>Manage member roles and permissions</CardDescription>
                </div>
                <Button onClick={exportMembers} variant="outline" size="sm">
                  <Download className="h-4 w-4 mr-2" />
                  Export Excel
                </Button>
              </CardHeader>
              <CardContent>
                <Table>
                  <TableHeader>
                    <TableRow className="border-border/50 bg-muted/10">
                      <TableHead className="font-semibold text-foreground">Avatar</TableHead>
                      <TableHead className="font-semibold text-foreground">Name</TableHead>
                      <TableHead className="font-semibold text-foreground">Email</TableHead>
                      <TableHead className="font-semibold text-foreground">Role</TableHead>
                      <TableHead className="font-semibold text-foreground">Status</TableHead>
                      <TableHead className="font-semibold text-foreground">Joined</TableHead>
                      <TableHead className="text-right font-semibold text-foreground">Actions</TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {members.length === 0 ? (
                      <TableRow>
                        <TableCell colSpan={6} className="text-center text-muted-foreground py-8">
                          No members found
                        </TableCell>
                      </TableRow>
                    ) : (
                      members.map((member) => (
                        <TableRow 
                          key={member.id} 
                          className={`border-border/50 hover:bg-muted/10 transition-all duration-200 animate-fade-in ${
                            member.suspended ? 'opacity-60' : ''
                          }`}
                        >
                          <TableCell>
                            <div className="flex items-center justify-center">
                              {member.avatar_url ? (
                                <img 
                                  src={member.avatar_url} 
                                  alt={member.full_name}
                                  className="h-10 w-10 rounded-full object-cover border-2 border-primary/30 hover:border-primary/60 transition-all hover:scale-105"
                                />
                              ) : (
                                <div className="h-10 w-10 rounded-full bg-gradient-to-br from-primary/20 to-accent/20 flex items-center justify-center border-2 border-primary/30 hover:border-primary/60 transition-all hover:scale-105">
                                  <span className="text-sm font-bold text-primary">
                                    {member.full_name?.[0]?.toUpperCase() || 'U'}
                                  </span>
                                </div>
                              )}
                            </div>
                          </TableCell>
                          <TableCell className="font-medium text-foreground">{member.full_name || 'Unknown'}</TableCell>
                          <TableCell className="text-muted-foreground">{member.email}</TableCell>
                          <TableCell>
                            <Badge 
                              variant={memberRoles[member.id] === 'admin' ? 'default' : 'secondary'}
                              className="font-medium animate-scale-in"
                            >
                              {memberRoles[member.id] || 'guest'}
                            </Badge>
                          </TableCell>
                          <TableCell>
                            <Badge 
                              variant={member.suspended ? 'destructive' : 'outline'}
                              className="font-medium animate-scale-in"
                            >
                              {member.suspended ? 'Suspended' : 'Active'}
                            </Badge>
                          </TableCell>
                          <TableCell className="text-muted-foreground">
                            {new Date(member.created_at).toLocaleDateString()}
                          </TableCell>
                          <TableCell className="text-right">
                            <div className="flex justify-end gap-2 flex-wrap">
                              {memberRoles[member.id] !== 'admin' && (
                                <Button
                                  size="sm"
                                  variant="outline"
                                  className="border-primary/40 hover:bg-primary/20 hover:border-primary/60 transition-all hover:scale-105 animate-fade-in"
                                  onClick={() => handleAssignRole(member.id, 'admin')}
                                >
                                  Promote Admin
                                </Button>
                              )}
                              {memberRoles[member.id] !== 'member' && memberRoles[member.id] !== 'admin' && (
                                <Button
                                  size="sm"
                                  variant="outline"
                                  className="border-accent/40 hover:bg-accent/20 hover:border-accent/60 transition-all hover:scale-105 animate-fade-in"
                                  onClick={() => handleAssignRole(member.id, 'member')}
                                >
                                  Make Member
                                </Button>
                              )}
                              {memberRoles[member.id] && memberRoles[member.id] !== 'admin' && (
                                <Button
                                  size="sm"
                                  variant="outline"
                                  className="border-orange-500/40 hover:bg-orange-500/20 hover:border-orange-500/60 transition-all hover:scale-105 animate-fade-in"
                                  onClick={() => handleRemoveRole(member.id)}
                                >
                                  Remove Role
                                </Button>
                              )}
                              {!member.suspended ? (
                                <Button
                                  size="sm"
                                  variant="destructive"
                                  className="transition-all hover:scale-105 animate-fade-in"
                                  onClick={() => handleSuspendUser(member.id, true)}
                                >
                                  Suspend
                                </Button>
                              ) : (
                                <Button
                                  size="sm"
                                  variant="outline"
                                  className="border-green-500/40 hover:bg-green-500/20 hover:border-green-500/60 transition-all hover:scale-105 animate-fade-in"
                                  onClick={() => handleSuspendUser(member.id, false)}
                                >
                                  Unsuspend
                                </Button>
                              )}
                            </div>
                          </TableCell>
                        </TableRow>
                      ))
                    )}
                  </TableBody>
                </Table>
              </CardContent>
            </Card>
          </TabsContent>
        </Tabs>
      </div>
    </DashboardLayout>
  );
}
