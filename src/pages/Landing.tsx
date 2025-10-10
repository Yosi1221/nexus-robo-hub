import { Link } from "react-router-dom";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Navbar } from "@/components/Navbar";
import { Cpu, Users, Rocket, Zap, Mail, Facebook, Instagram, Linkedin, Youtube } from "lucide-react";
import heroImage from "@/assets/hero-robot.jpg";

export default function Landing() {
  return (
    <div className="min-h-screen bg-background">
      <Navbar />
      
      {/* Hero Section */}
      <section className="relative pt-32 pb-20 overflow-hidden">
        <div className="absolute inset-0 bg-gradient-to-b from-primary/10 via-background to-background" />
        <div className="absolute inset-0 bg-[radial-gradient(circle_at_30%_20%,hsl(var(--glow-primary)/0.15),transparent_50%)]" />
        <div className="absolute inset-0 bg-[radial-gradient(circle_at_70%_80%,hsl(var(--glow-accent)/0.1),transparent_50%)]" />
        
        <div className="container mx-auto px-4 relative z-10">
          <div className="grid lg:grid-cols-2 gap-12 items-center">
            <div className="space-y-8">
              <h1 className="text-5xl lg:text-7xl font-bold leading-tight">
                Join{" "}
                <span className="bg-gradient-to-r from-primary via-accent to-primary bg-clip-text text-transparent animate-pulse">
                  ARC
                </span>
                <br />
                Alpha Robotics Club
              </h1>
              <p className="text-xl text-muted-foreground">
                We're a community of innovators pushing the boundaries of robotics technology. 
                Collaborate on cutting-edge projects and shape tomorrow's automation.
              </p>
              <div className="flex gap-4">
                <Link to="/auth">
                  <Button size="lg" className="bg-gradient-to-r from-primary to-accent hover:opacity-90 transition-opacity text-lg">
                    Join Now
                  </Button>
                </Link>
                <Link to="/auth">
                  <Button size="lg" variant="outline" className="text-lg border-primary/50 hover:bg-primary/10">
                    Learn More
                  </Button>
                </Link>
              </div>
            </div>
            
            <div className="relative">
              <div className="absolute inset-0 bg-gradient-to-r from-primary/20 to-accent/20 blur-3xl" />
              <img 
                src={heroImage} 
                alt="Advanced robotics technology" 
                className="relative rounded-2xl shadow-2xl border border-primary/20"
              />
            </div>
          </div>
        </div>
      </section>

      {/* Features Section */}
      <section className="py-20 relative">
        <div className="container mx-auto px-4">
          <div className="text-center mb-16">
            <h2 className="text-4xl font-bold mb-4">Why Join ARC?</h2>
            <p className="text-xl text-muted-foreground max-w-2xl mx-auto">
              Everything you need to excel in robotics engineering and innovation
            </p>
          </div>

          <div className="grid md:grid-cols-2 lg:grid-cols-4 gap-6">
            <Card className="bg-card/50 backdrop-blur border-border hover:border-primary/50 transition-all hover:shadow-lg hover:shadow-primary/10">
              <CardHeader>
                <div className="p-3 bg-primary/10 rounded-lg w-fit mb-4">
                  <Cpu className="h-8 w-8 text-primary" />
                </div>
                <CardTitle>Cutting-Edge Projects</CardTitle>
                <CardDescription>
                  Work on real-world robotics projects using the latest technology and AI
                </CardDescription>
              </CardHeader>
            </Card>

            <Card className="bg-card/50 backdrop-blur border-border hover:border-accent/50 transition-all hover:shadow-lg hover:shadow-accent/10">
              <CardHeader>
                <div className="p-3 bg-accent/10 rounded-lg w-fit mb-4">
                  <Users className="h-8 w-8 text-accent" />
                </div>
                <CardTitle>Expert Community</CardTitle>
                <CardDescription>
                  Connect with industry professionals and fellow robotics enthusiasts
                </CardDescription>
              </CardHeader>
            </Card>

            <Card className="bg-card/50 backdrop-blur border-border hover:border-primary/50 transition-all hover:shadow-lg hover:shadow-primary/10">
              <CardHeader>
                <div className="p-3 bg-primary/10 rounded-lg w-fit mb-4">
                  <Rocket className="h-8 w-8 text-primary" />
                </div>
                <CardTitle>Launch Your Career</CardTitle>
                <CardDescription>
                  Build an impressive portfolio and connect with hiring companies
                </CardDescription>
              </CardHeader>
            </Card>

            <Card className="bg-card/50 backdrop-blur border-border hover:border-accent/50 transition-all hover:shadow-lg hover:shadow-accent/10">
              <CardHeader>
                <div className="p-3 bg-accent/10 rounded-lg w-fit mb-4">
                  <Zap className="h-8 w-8 text-accent" />
                </div>
                <CardTitle>Rapid Innovation</CardTitle>
                <CardDescription>
                  Fast-track your learning with workshops, hackathons, and competitions
                </CardDescription>
              </CardHeader>
            </Card>
          </div>
        </div>
      </section>

      {/* CTA Section */}
      <section className="py-20 relative">
        <div className="absolute inset-0 bg-gradient-to-r from-primary/10 to-accent/10" />
        <div className="container mx-auto px-4 relative">
          <Card className="bg-card/80 backdrop-blur border-primary/30 shadow-xl">
            <CardContent className="p-12 text-center">
              <h2 className="text-4xl font-bold mb-4">Ready to Start Building?</h2>
              <p className="text-xl text-muted-foreground mb-8 max-w-2xl mx-auto">
                Join hundreds of innovators already shaping the future of robotics
              </p>
              <Link to="/auth">
                <Button size="lg" className="bg-gradient-to-r from-primary to-accent hover:opacity-90 transition-opacity text-lg">
                  Create Your Account
                </Button>
              </Link>
            </CardContent>
          </Card>
        </div>
      </section>

      {/* Contact & Social Section */}
      <section className="py-20 relative bg-card/30">
        <div className="container mx-auto px-4">
          <div className="text-center mb-12">
            <h2 className="text-4xl font-bold mb-4">Get In Touch</h2>
            <p className="text-xl text-muted-foreground">Connect with us and stay updated</p>
          </div>

          <div className="max-w-3xl mx-auto">
            <Card className="bg-card/80 backdrop-blur border-primary/20">
              <CardContent className="p-8">
                <div className="flex flex-col md:flex-row items-center justify-center gap-8 mb-8">
                  <a
                    href="mailto:teamapla492@gmail.com"
                    className="flex items-center gap-3 text-lg hover:text-primary transition-colors group"
                  >
                    <div className="p-3 bg-primary/10 rounded-lg group-hover:bg-primary/20 transition-colors">
                      <Mail className="h-6 w-6 text-primary" />
                    </div>
                    <span>teamapla492@gmail.com</span>
                  </a>
                </div>

                <div className="border-t border-border pt-8">
                  <h3 className="text-xl font-semibold text-center mb-6">Follow Us</h3>
                  <div className="flex items-center justify-center gap-6">
                    <a
                      href="#"
                      className="p-3 bg-primary/10 rounded-lg hover:bg-primary/20 transition-all hover:scale-110"
                      aria-label="Facebook"
                    >
                      <Facebook className="h-6 w-6 text-primary" />
                    </a>
                    <a
                      href="#"
                      className="p-3 bg-accent/10 rounded-lg hover:bg-accent/20 transition-all hover:scale-110"
                      aria-label="Instagram"
                    >
                      <Instagram className="h-6 w-6 text-accent" />
                    </a>
                    <a
                      href="#"
                      className="p-3 bg-primary/10 rounded-lg hover:bg-primary/20 transition-all hover:scale-110"
                      aria-label="LinkedIn"
                    >
                      <Linkedin className="h-6 w-6 text-primary" />
                    </a>
                    <a
                      href="#"
                      className="p-3 bg-accent/10 rounded-lg hover:bg-accent/20 transition-all hover:scale-110"
                      aria-label="YouTube"
                    >
                      <Youtube className="h-6 w-6 text-accent" />
                    </a>
                  </div>
                </div>
              </CardContent>
            </Card>
          </div>
        </div>
      </section>

      {/* Footer */}
      <footer className="py-12 border-t border-border">
        <div className="container mx-auto px-4 text-center text-muted-foreground">
          <p>&copy; 2025 Alpha Robotics Club (ARC). Building the future, one robot at a time.</p>
        </div>
      </footer>
    </div>
  );
}
