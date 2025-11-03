import { useEffect, useState } from "react";
import { supabase } from "@/integrations/supabase/client";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { FolderKanban, Users, Megaphone, TrendingUp } from "lucide-react";
import DashboardLayout from "@/components/DashboardLayout";
import teamVexChampionship from "@/assets/team-vex-championship.jpg";
import teamVexBooth from "@/assets/team-vex-booth.jpg";
import teamAfricanRobotics from "@/assets/team-african-robotics.jpg";
import teamRobot from "@/assets/team-robot.jpg";
import teamChampionshipWinners from "@/assets/team-championship-winners.jpg";
import teamOutdoorGroup from "@/assets/team-outdoor-group.jpg";

export default function Dashboard() {
  const [stats, setStats] = useState({
    projects: 0,
    members: 0,
    announcements: 0,
  });

  useEffect(() => {
    fetchStats();
    
    // Subscribe to realtime updates for profiles
    const channel = supabase
      .channel('dashboard-updates')
      .on('postgres_changes', { event: '*', schema: 'public', table: 'profiles' }, () => {
        fetchStats();
      })
      .on('postgres_changes', { event: '*', schema: 'public', table: 'projects' }, () => {
        fetchStats();
      })
      .on('postgres_changes', { event: '*', schema: 'public', table: 'announcements' }, () => {
        fetchStats();
      })
      .subscribe();

    return () => {
      supabase.removeChannel(channel);
    };
  }, []);

  const fetchStats = async () => {
    const [projects, members, announcements] = await Promise.all([
      supabase.from("projects").select("id", { count: "exact", head: true }),
      supabase.from("profiles").select("id", { count: "exact", head: true }),
      supabase.from("announcements").select("id", { count: "exact", head: true }),
    ]);

    setStats({
      projects: projects.count || 0,
      members: members.count || 0,
      announcements: announcements.count || 0,
    });
  };

  const teamPhotos = [
    { src: teamVexChampionship, alt: "Team at VEX Robotics World Championship" },
    { src: teamVexBooth, alt: "Team at VEX Competition Booth" },
    { src: teamAfricanRobotics, alt: "African Robotics Championship Team" },
    { src: teamRobot, alt: "Our Competition Robot" },
    { src: teamChampionshipWinners, alt: "Championship Winners Ceremony" },
    { src: teamOutdoorGroup, alt: "Team Group Photo" },
  ];

  return (
    <DashboardLayout>
      <div className="space-y-6">
        <div>
          <h1 className="text-4xl font-bold mb-2 bg-gradient-to-r from-primary to-accent bg-clip-text text-transparent">
            Dashboard
          </h1>
          <p className="text-muted-foreground">Welcome back to your robotics hub</p>
        </div>

        {/* Auto-Scrolling Photo Carousel */}
        <div className="relative overflow-hidden rounded-xl border border-border bg-card/50 backdrop-blur">
          <div className="flex animate-scroll">
            {/* First set of images */}
            {teamPhotos.map((photo, index) => (
              <div key={`first-${index}`} className="flex-shrink-0 w-[400px] h-[250px] px-2">
                <img
                  src={photo.src}
                  alt={photo.alt}
                  className="w-full h-full object-cover rounded-lg"
                />
              </div>
            ))}
            {/* Duplicate set for seamless loop */}
            {teamPhotos.map((photo, index) => (
              <div key={`second-${index}`} className="flex-shrink-0 w-[400px] h-[250px] px-2">
                <img
                  src={photo.src}
                  alt={photo.alt}
                  className="w-full h-full object-cover rounded-lg"
                />
              </div>
            ))}
          </div>
        </div>

        <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-4">
          <Card className="bg-card/50 backdrop-blur border-primary/30 hover:border-primary/50 transition-all">
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">Total Projects</CardTitle>
              <FolderKanban className="h-4 w-4 text-primary" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">{stats.projects}</div>
              <p className="text-xs text-muted-foreground">Active robotics projects</p>
            </CardContent>
          </Card>

          <Card className="bg-card/50 backdrop-blur border-accent/30 hover:border-accent/50 transition-all">
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">Club Members</CardTitle>
              <Users className="h-4 w-4 text-accent" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">{stats.members}</div>
              <p className="text-xs text-muted-foreground">Registered innovators</p>
            </CardContent>
          </Card>

          <Card className="bg-card/50 backdrop-blur border-primary/30 hover:border-primary/50 transition-all">
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">Announcements</CardTitle>
              <Megaphone className="h-4 w-4 text-primary" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">{stats.announcements}</div>
              <p className="text-xs text-muted-foreground">Recent updates</p>
            </CardContent>
          </Card>

          <Card className="bg-card/50 backdrop-blur border-accent/30 hover:border-accent/50 transition-all">
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">Growth</CardTitle>
              <TrendingUp className="h-4 w-4 text-accent" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">+12%</div>
              <p className="text-xs text-muted-foreground">From last month</p>
            </CardContent>
          </Card>
        </div>

        <Card className="bg-card/50 backdrop-blur border-border">
          <CardHeader>
            <CardTitle>Quick Start Guide</CardTitle>
            <CardDescription>Get started with RoboClub platform</CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="flex items-start gap-4">
              <div className="p-2 bg-primary/10 rounded-lg">
                <FolderKanban className="h-5 w-5 text-primary" />
              </div>
              <div>
                <h3 className="font-semibold mb-1">Explore Projects</h3>
                <p className="text-sm text-muted-foreground">
                  Browse active robotics projects and join teams working on exciting innovations
                </p>
              </div>
            </div>
            <div className="flex items-start gap-4">
              <div className="p-2 bg-accent/10 rounded-lg">
                <Megaphone className="h-5 w-5 text-accent" />
              </div>
              <div>
                <h3 className="font-semibold mb-1">Stay Updated</h3>
                <p className="text-sm text-muted-foreground">
                  Check announcements for upcoming events, workshops, and competitions
                </p>
              </div>
            </div>
            <div className="flex items-start gap-4">
              <div className="p-2 bg-primary/10 rounded-lg">
                <Users className="h-5 w-5 text-primary" />
              </div>
              <div>
                <h3 className="font-semibold mb-1">Connect with Members</h3>
                <p className="text-sm text-muted-foreground">
                  Network with fellow robotics enthusiasts and industry professionals
                </p>
              </div>
            </div>
          </CardContent>
        </Card>
      </div>
    </DashboardLayout>
  );
}
