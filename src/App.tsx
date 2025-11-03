import { Toaster } from "@/components/ui/toaster";
import { Toaster as Sonner } from "@/components/ui/sonner";
import { TooltipProvider } from "@/components/ui/tooltip";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { BrowserRouter, Routes, Route } from "react-router-dom";
import Landing from "./pages/Landing";
import Auth from "./pages/Auth";
import Dashboard from "./pages/Dashboard";
import Projects from "./pages/Projects";
import Announcements from "./pages/Announcements";
import AIChat from "./pages/AIChat";
import Admin from "./pages/Admin";
import Settings from "./pages/Settings";
import CreateProject from "./pages/CreateProject";
import Gallery from "./pages/Gallery";
import Showcase from "./pages/Showcase";
import NotFound from "./pages/NotFound";

const queryClient = new QueryClient();

const App = () => (
  <QueryClientProvider client={queryClient}>
    <TooltipProvider>
      <Toaster />
      <Sonner />
      <BrowserRouter>
        <Routes>
          <Route path="/" element={<Landing />} />
          <Route path="/auth" element={<Auth />} />
          <Route path="/dashboard" element={<Dashboard />} />
          <Route path="/dashboard/projects" element={<Projects />} />
          <Route path="/dashboard/projects/create" element={<CreateProject />} />
          <Route path="/dashboard/announcements" element={<Announcements />} />
          <Route path="/dashboard/settings" element={<Settings />} />
          <Route path="/dashboard/ai-chat" element={<AIChat />} />
          <Route path="/dashboard/gallery" element={<Gallery />} />
          <Route path="/dashboard/showcase" element={<Showcase />} />
          <Route path="/dashboard/admin" element={<Admin />} />
          {/* ADD ALL CUSTOM ROUTES ABOVE THE CATCH-ALL "*" ROUTE */}
          <Route path="*" element={<NotFound />} />
        </Routes>
      </BrowserRouter>
    </TooltipProvider>
  </QueryClientProvider>
);

export default App;
