import { useState, useEffect } from "react";
import { supabase } from "@/integrations/supabase/client";
import { useNavigate } from "react-router-dom";
import DashboardLayout from "@/components/DashboardLayout";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { toast } from "sonner";
import { Calendar } from "@/components/ui/calendar";
import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/popover";
import { format } from "date-fns";
import { CalendarIcon, CheckCircle2 } from "lucide-react";
import { Badge } from "@/components/ui/badge";

interface Application {
  id: string;
  full_name: string;
  email: string;
  phone: string | null;
  experience_level: string;
  team_name: string | null;
  preferred_exam_date: string | null;
  additional_info: string | null;
  status: string;
  created_at: string;
}

export default function VexApplication() {
  const navigate = useNavigate();
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [applications, setApplications] = useState<Application[]>([]);
  const [showForm, setShowForm] = useState(false);
  const [formData, setFormData] = useState({
    full_name: "",
    email: "",
    phone: "",
    experience_level: "beginner",
    team_name: "",
    preferred_exam_date: new Date(),
    additional_info: "",
  });

  useEffect(() => {
    const checkAuth = async () => {
      const { data: { session } } = await supabase.auth.getSession();
      if (!session) {
        navigate("/auth");
        return;
      }
      fetchApplications();
    };

    checkAuth();
  }, [navigate]);

  const fetchApplications = async () => {
    const { data, error } = await supabase
      .from("vex_applications")
      .select("*")
      .order("created_at", { ascending: false });

    if (error) {
      console.error(error);
    } else {
      setApplications(data || []);
      setShowForm(data?.length === 0);
    }
    setLoading(false);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setSubmitting(true);

    const { data: { user } } = await supabase.auth.getUser();
    if (!user) return;

    const { error } = await supabase.from("vex_applications").insert({
      user_id: user.id,
      full_name: formData.full_name,
      email: formData.email,
      phone: formData.phone || null,
      experience_level: formData.experience_level,
      team_name: formData.team_name || null,
      preferred_exam_date: formData.preferred_exam_date.toISOString(),
      additional_info: formData.additional_info || null,
    });

    if (error) {
      toast.error("Failed to submit application");
      console.error(error);
    } else {
      toast.success("Application submitted successfully!");
      setShowForm(false);
      fetchApplications();
    }

    setSubmitting(false);
  };

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'approved': return 'default';
      case 'rejected': return 'destructive';
      default: return 'secondary';
    }
  };

  if (loading) {
    return (
      <DashboardLayout>
        <div className="flex items-center justify-center h-64">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary"></div>
        </div>
      </DashboardLayout>
    );
  }

  return (
    <DashboardLayout>
      <div className="space-y-6 max-w-4xl">
        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-3xl font-bold tracking-tight">VEX Robotics Exam</h1>
            <p className="text-muted-foreground">Apply for the VEX Robotics certification exam</p>
          </div>
          {applications.length > 0 && !showForm && (
            <Button onClick={() => setShowForm(true)}>New Application</Button>
          )}
        </div>

        {!showForm && applications.length > 0 && (
          <div className="space-y-4">
            <h2 className="text-xl font-semibold">Your Applications</h2>
            {applications.map((app) => (
              <Card key={app.id}>
                <CardHeader>
                  <div className="flex items-center justify-between">
                    <CardTitle>{app.full_name}</CardTitle>
                    <Badge variant={getStatusColor(app.status)}>
                      {app.status}
                    </Badge>
                  </div>
                  <CardDescription>
                    Submitted on {format(new Date(app.created_at), 'PPP')}
                  </CardDescription>
                </CardHeader>
                <CardContent className="space-y-2">
                  <div className="grid grid-cols-2 gap-4 text-sm">
                    <div>
                      <span className="font-medium">Email:</span> {app.email}
                    </div>
                    <div>
                      <span className="font-medium">Experience:</span> {app.experience_level}
                    </div>
                    {app.team_name && (
                      <div>
                        <span className="font-medium">Team:</span> {app.team_name}
                      </div>
                    )}
                    {app.preferred_exam_date && (
                      <div>
                        <span className="font-medium">Preferred Date:</span>{' '}
                        {format(new Date(app.preferred_exam_date), 'PPP')}
                      </div>
                    )}
                  </div>
                </CardContent>
              </Card>
            ))}
          </div>
        )}

        {showForm && (
          <Card>
            <CardHeader>
              <CardTitle>Application Form</CardTitle>
              <CardDescription>
                Fill out the form below to apply for the VEX Robotics exam
              </CardDescription>
            </CardHeader>
            <CardContent>
              <form onSubmit={handleSubmit} className="space-y-6">
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div className="space-y-2">
                    <Label htmlFor="full_name">Full Name *</Label>
                    <Input
                      id="full_name"
                      required
                      value={formData.full_name}
                      onChange={(e) =>
                        setFormData({ ...formData, full_name: e.target.value })
                      }
                    />
                  </div>

                  <div className="space-y-2">
                    <Label htmlFor="email">Email *</Label>
                    <Input
                      id="email"
                      type="email"
                      required
                      value={formData.email}
                      onChange={(e) =>
                        setFormData({ ...formData, email: e.target.value })
                      }
                    />
                  </div>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div className="space-y-2">
                    <Label htmlFor="phone">Phone</Label>
                    <Input
                      id="phone"
                      type="tel"
                      value={formData.phone}
                      onChange={(e) =>
                        setFormData({ ...formData, phone: e.target.value })
                      }
                    />
                  </div>

                  <div className="space-y-2">
                    <Label htmlFor="experience">Experience Level *</Label>
                    <Select
                      value={formData.experience_level}
                      onValueChange={(value) =>
                        setFormData({ ...formData, experience_level: value })
                      }
                    >
                      <SelectTrigger>
                        <SelectValue />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="beginner">Beginner</SelectItem>
                        <SelectItem value="intermediate">Intermediate</SelectItem>
                        <SelectItem value="advanced">Advanced</SelectItem>
                      </SelectContent>
                    </Select>
                  </div>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div className="space-y-2">
                    <Label htmlFor="team_name">Team Name</Label>
                    <Input
                      id="team_name"
                      value={formData.team_name}
                      onChange={(e) =>
                        setFormData({ ...formData, team_name: e.target.value })
                      }
                    />
                  </div>

                  <div className="space-y-2">
                    <Label>Preferred Exam Date</Label>
                    <Popover>
                      <PopoverTrigger asChild>
                        <Button variant="outline" className="w-full justify-start">
                          <CalendarIcon className="mr-2 h-4 w-4" />
                          {format(formData.preferred_exam_date, 'PPP')}
                        </Button>
                      </PopoverTrigger>
                      <PopoverContent className="w-auto p-0">
                        <Calendar
                          mode="single"
                          selected={formData.preferred_exam_date}
                          onSelect={(date) =>
                            date && setFormData({ ...formData, preferred_exam_date: date })
                          }
                          initialFocus
                        />
                      </PopoverContent>
                    </Popover>
                  </div>
                </div>

                <div className="space-y-2">
                  <Label htmlFor="additional_info">Additional Information</Label>
                  <Textarea
                    id="additional_info"
                    rows={4}
                    value={formData.additional_info}
                    onChange={(e) =>
                      setFormData({ ...formData, additional_info: e.target.value })
                    }
                    placeholder="Tell us about your experience, goals, or any special requirements..."
                  />
                </div>

                <div className="flex gap-4">
                  <Button type="submit" disabled={submitting}>
                    {submitting ? 'Submitting...' : 'Submit Application'}
                  </Button>
                  {applications.length > 0 && (
                    <Button
                      type="button"
                      variant="outline"
                      onClick={() => setShowForm(false)}
                    >
                      Cancel
                    </Button>
                  )}
                </div>
              </form>
            </CardContent>
          </Card>
        )}
      </div>
    </DashboardLayout>
  );
}