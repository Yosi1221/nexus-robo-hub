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
import { Input } from "@/components/ui/input";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { toast } from "sonner";
import { Users, FolderKanban, Bell, CheckCircle, XCircle, Clock, Download, Search, Filter, RefreshCw } from "lucide-react";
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
  const [searchQuery, setSearchQuery] = useState("");
  const [roleFilter, setRoleFilter] = useState<string>("all");
  const [statusFilter, setStatusFilter] = useState<string>("all");
  const [refreshing, setRefreshing] = useState(false);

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
    setRefreshing(true);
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
    setRefreshing(false);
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
    const data = filteredMembers.map(m => ({
      Name: m.full_name,
      Email: m.email,
      Role: memberRoles[m.id] || 'guest',
      Status: m.suspended ? 'Suspended' : 'Active',
      Joined: new Date(m.created_at).toLocaleDateString(),
    }));
    exportToExcel(data, 'ARC_Members');
    toast.success("Members exported successfully");
  };

  // Filter members based on search and filters
  const filteredMembers = members.filter(member => {
    const matchesSearch = 
      member.full_name?.toLowerCase().includes(searchQuery.toLowerCase()) ||
      member.email?.toLowerCase().includes(searchQuery.toLowerCase());
    
    const matchesRole = roleFilter === "all" || memberRoles[member.id] === roleFilter;
    const matchesStatus = 
      statusFilter === "all" || 
      (statusFilter === "active" && !member.suspended) ||
      (statusFilter === "suspended" && member.suspended);
    
    return matchesSearch && matchesRole && matchesStatus;
  });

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
      <div className="space-y-4 md:space-y-6 animate-fade-in">
        <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 animate-slide-up">
          <div>
            <h1 className="text-2xl sm:text-3xl md:text-4xl font-bold bg-gradient-to-r from-primary via-accent to-primary bg-clip-text text-transparent animate-glow">
              Admin Dashboard
            </h1>
            <p className="text-sm md:text-base text-muted-foreground mt-2">Manage ARC members, projects, and approvals</p>
          </div>
          <Button 
            onClick={fetchData} 
            variant="outline" 
            size="sm"
            disabled={refreshing}
            className="w-full sm:w-auto border-primary/40 hover:border-primary/60 hover:bg-primary/10 transition-all duration-300"
          >
            <RefreshCw className={`h-3 w-3 md:h-4 md:w-4 mr-2 ${refreshing ? 'animate-spin' : ''}`} />
            Refresh
          </Button>
        </div>

        {/* Stats Cards */}
        <div className="grid gap-3 md:gap-4 grid-cols-1 sm:grid-cols-2 lg:grid-cols-3">
          <Card className="bg-gradient-to-br from-card/50 to-primary/5 backdrop-blur border-primary/30 hover:border-primary/60 transition-all duration-300 animate-scale-in hover:shadow-lg hover:shadow-primary/20">
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-xs md:text-sm font-medium">Total Members</CardTitle>
              <Users className="h-4 w-4 md:h-5 md:w-5 text-primary" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl md:text-3xl font-bold bg-gradient-to-r from-primary to-accent bg-clip-text text-transparent">
                {stats.totalMembers}
              </div>
              <p className="text-xs text-muted-foreground mt-1">
                Registered users
              </p>
            </CardContent>
          </Card>
          
          <Card className="bg-gradient-to-br from-card/50 to-warning/5 backdrop-blur border-warning/30 hover:border-warning/60 transition-all duration-300 animate-scale-in hover:shadow-lg hover:shadow-warning/20" style={{ animationDelay: '100ms' }}>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-xs md:text-sm font-medium">Pending Approvals</CardTitle>
              <Clock className="h-4 w-4 md:h-5 md:w-5 text-warning" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl md:text-3xl font-bold text-warning">
                {stats.pendingProjects}
              </div>
              <p className="text-xs text-muted-foreground mt-1">
                Awaiting review
              </p>
            </CardContent>
          </Card>
          
          <Card className="bg-gradient-to-br from-card/50 to-accent/5 backdrop-blur border-accent/30 hover:border-accent/60 transition-all duration-300 animate-scale-in hover:shadow-lg hover:shadow-accent/20" style={{ animationDelay: '200ms' }}>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-xs md:text-sm font-medium sm:col-span-2 lg:col-span-1">Active Projects</CardTitle>
              <FolderKanban className="h-4 w-4 md:h-5 md:w-5 text-accent" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl md:text-3xl font-bold bg-gradient-to-r from-accent to-primary bg-clip-text text-transparent">
                {stats.activeProjects}
              </div>
              <p className="text-xs text-muted-foreground mt-1">
                Approved & ongoing
              </p>
            </CardContent>
          </Card>
        </div>

        <Tabs defaultValue="projects" className="space-y-4">
          <TabsList className="bg-card/50 backdrop-blur border border-primary/20 p-1">
            <TabsTrigger 
              value="projects"
              className="data-[state=active]:bg-gradient-to-r data-[state=active]:from-primary data-[state=active]:to-accent data-[state=active]:text-primary-foreground transition-all duration-300"
            >
              <FolderKanban className="h-4 w-4 mr-2" />
              Project Approvals
            </TabsTrigger>
            <TabsTrigger 
              value="members"
              className="data-[state=active]:bg-gradient-to-r data-[state=active]:from-accent data-[state=active]:to-primary data-[state=active]:text-primary-foreground transition-all duration-300"
            >
              <Users className="h-4 w-4 mr-2" />
              Member Management
            </TabsTrigger>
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
            <Card className="bg-card/50 backdrop-blur border-primary/20 animate-fade-in">
              <CardHeader className="space-y-3 md:space-y-4">
                <div className="flex flex-col gap-3 md:flex-row md:items-center md:justify-between">
                  <div>
                    <CardTitle className="flex items-center gap-2 text-base md:text-lg">
                      <Users className="h-4 w-4 md:h-5 md:w-5 text-primary" />
                      Members
                      <Badge variant="secondary" className="ml-2 text-xs">{filteredMembers.length}</Badge>
                    </CardTitle>
                    <CardDescription className="text-xs md:text-sm">Manage member roles and permissions</CardDescription>
                  </div>
                  <Button 
                    onClick={exportMembers} 
                    variant="outline" 
                    size="sm"
                    className="w-full md:w-auto border-primary/40 hover:border-primary/60 hover:bg-primary/10 transition-all duration-300 text-xs md:text-sm"
                  >
                    <Download className="h-3 w-3 md:h-4 md:w-4 mr-2" />
                    Export Excel
                  </Button>
                </div>

                {/* Filters */}
                <div className="flex flex-col gap-3">
                  <div className="relative w-full">
                    <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
                    <Input
                      placeholder="Search by name or email..."
                      value={searchQuery}
                      onChange={(e) => setSearchQuery(e.target.value)}
                      className="pl-10 border-primary/20 focus:border-primary/60 transition-colors w-full"
                    />
                  </div>
                  <div className="flex flex-col sm:flex-row gap-3">
                    <Select value={roleFilter} onValueChange={setRoleFilter}>
                      <SelectTrigger className="w-full sm:flex-1 border-primary/20 focus:border-primary/60">
                        <Filter className="h-4 w-4 mr-2" />
                        <SelectValue placeholder="Filter by role" />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="all">All Roles</SelectItem>
                        <SelectItem value="admin">Admin</SelectItem>
                        <SelectItem value="member">Member</SelectItem>
                        <SelectItem value="guest">Guest</SelectItem>
                      </SelectContent>
                    </Select>
                    <Select value={statusFilter} onValueChange={setStatusFilter}>
                      <SelectTrigger className="w-full sm:flex-1 border-primary/20 focus:border-primary/60">
                        <Filter className="h-4 w-4 mr-2" />
                        <SelectValue placeholder="Filter by status" />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="all">All Status</SelectItem>
                        <SelectItem value="active">Active</SelectItem>
                        <SelectItem value="suspended">Suspended</SelectItem>
                      </SelectContent>
                    </Select>
                  </div>
                </div>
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
                    {filteredMembers.length === 0 ? (
                      <TableRow>
                        <TableCell colSpan={7} className="text-center text-muted-foreground py-12">
                          <div className="flex flex-col items-center gap-2">
                            <Users className="h-12 w-12 opacity-20" />
                            <p className="font-medium">No members found</p>
                            <p className="text-sm">Try adjusting your search or filters</p>
                          </div>
                        </TableCell>
                      </TableRow>
                    ) : (
                      filteredMembers.map((member, index) => (
                        <TableRow 
                          key={member.id} 
                          className={`border-border/50 hover:bg-gradient-to-r hover:from-primary/5 hover:to-accent/5 transition-all duration-300 animate-fade-in ${
                            member.suspended ? 'opacity-60' : ''
                          }`}
                          style={{ animationDelay: `${index * 50}ms` }}
                        >
                          <TableCell>
                            <div className="flex items-center justify-center">
                              <div className="relative group">
                                {member.avatar_url ? (
                                  <img 
                                    src={member.avatar_url} 
                                    alt={member.full_name}
                                    className="h-12 w-12 rounded-full object-cover border-2 border-primary/30 group-hover:border-primary/60 transition-all duration-300 group-hover:scale-110 group-hover:shadow-lg group-hover:shadow-primary/30"
                                  />
                                ) : (
                                  <div className="h-12 w-12 rounded-full bg-gradient-to-br from-primary/20 to-accent/20 flex items-center justify-center border-2 border-primary/30 group-hover:border-primary/60 transition-all duration-300 group-hover:scale-110 group-hover:shadow-lg group-hover:shadow-primary/30">
                                    <span className="text-base font-bold text-primary">
                                      {member.full_name?.[0]?.toUpperCase() || 'U'}
                                    </span>
                                  </div>
                                )}
                              </div>
                            </div>
                          </TableCell>
                          <TableCell className="font-medium text-foreground">{member.full_name || 'Unknown'}</TableCell>
                          <TableCell className="text-muted-foreground">{member.email}</TableCell>
                          <TableCell>
                            <Badge 
                              variant={memberRoles[member.id] === 'admin' ? 'default' : 'secondary'}
                              className={`font-medium animate-scale-in ${
                                memberRoles[member.id] === 'admin' 
                                  ? 'bg-gradient-to-r from-primary to-accent border-0' 
                                  : ''
                              }`}
                            >
                              {memberRoles[member.id] || 'guest'}
                            </Badge>
                          </TableCell>
                          <TableCell>
                            <Badge 
                              variant={member.suspended ? 'destructive' : 'outline'}
                              className={`font-medium animate-scale-in ${
                                !member.suspended ? 'border-success text-success' : ''
                              }`}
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
                                  className="border-primary/40 hover:bg-gradient-to-r hover:from-primary/20 hover:to-accent/20 hover:border-primary/60 transition-all duration-300 hover:scale-105 animate-fade-in shadow-sm"
                                  onClick={() => handleAssignRole(member.id, 'admin')}
                                >
                                  Promote Admin
                                </Button>
                              )}
                              {memberRoles[member.id] !== 'member' && memberRoles[member.id] !== 'admin' && (
                                <Button
                                  size="sm"
                                  variant="outline"
                                  className="border-accent/40 hover:bg-gradient-to-r hover:from-accent/20 hover:to-primary/20 hover:border-accent/60 transition-all duration-300 hover:scale-105 animate-fade-in shadow-sm"
                                  onClick={() => handleAssignRole(member.id, 'member')}
                                >
                                  Make Member
                                </Button>
                              )}
                              {memberRoles[member.id] && memberRoles[member.id] !== 'admin' && (
                                <Button
                                  size="sm"
                                  variant="outline"
                                  className="border-warning/40 hover:bg-warning/20 hover:border-warning/60 transition-all duration-300 hover:scale-105 animate-fade-in shadow-sm"
                                  onClick={() => handleRemoveRole(member.id)}
                                >
                                  Remove Role
                                </Button>
                              )}
                              {!member.suspended ? (
                                <Button
                                  size="sm"
                                  variant="destructive"
                                  className="transition-all duration-300 hover:scale-105 animate-fade-in shadow-sm hover:shadow-destructive/50"
                                  onClick={() => handleSuspendUser(member.id, true)}
                                >
                                  Suspend
                                </Button>
                              ) : (
                                <Button
                                  size="sm"
                                  variant="outline"
                                  className="border-success/40 hover:bg-success/20 hover:border-success/60 transition-all duration-300 hover:scale-105 animate-fade-in shadow-sm"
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
