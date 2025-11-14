import { Link } from "react-router-dom";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Navbar } from "@/components/Navbar";
import { Cpu, Users, Rocket, Zap, Mail, Facebook, Instagram, Linkedin, Youtube } from "lucide-react";
import heroImage from "@/assets/hero-robot.jpg";
import teamAlphaLogo from "@/assets/team-alpha-logo.jpg";
import ethioRoboticsLogo from "@/assets/ethio-robotics-logo.png";
import astuLogo from "@/assets/astu-logo.png";
import arcClubLogo from "@/assets/arc-club-logo.jpg";

export default function Landing() {
  return (
    <div className="min-h-screen bg-background">
      <Navbar />
      
      {/* Hero Section */}
      <section className="relative pt-20 sm:pt-24 md:pt-32 pb-12 sm:pb-16 md:pb-20 overflow-hidden">
        <div className="absolute inset-0 bg-gradient-to-b from-primary/10 via-background to-background" />
        <div className="absolute inset-0 bg-[radial-gradient(circle_at_30%_20%,hsl(var(--glow-primary)/0.15),transparent_50%)]" />
        <div className="absolute inset-0 bg-[radial-gradient(circle_at_70%_80%,hsl(var(--glow-accent)/0.1),transparent_50%)]" />
        
        <div className="container mx-auto px-4 sm:px-6 lg:px-8 relative z-10">
          <div className="grid lg:grid-cols-2 gap-8 md:gap-10 lg:gap-12 items-center">
            <div className="space-y-4 sm:space-y-6 md:space-y-8 text-center lg:text-left">
              <h1 className="text-3xl sm:text-4xl md:text-5xl lg:text-6xl xl:text-7xl font-bold leading-tight">
                Join{" "}
                <span className="bg-gradient-to-r from-primary via-accent to-primary bg-clip-text text-transparent animate-pulse">
                  ARC
                </span>
                <br />
                Alpha Robotics Club
              </h1>
              <p className="text-sm sm:text-base md:text-lg lg:text-xl text-muted-foreground max-w-xl mx-auto lg:mx-0">
                We're a community of innovators pushing the boundaries of robotics technology. 
                Collaborate on cutting-edge projects and shape tomorrow's automation.
              </p>
              <div className="flex flex-col sm:flex-row gap-3 sm:gap-4 justify-center lg:justify-start">
                <Link to="/auth" className="w-full sm:w-auto">
                  <Button size="lg" className="w-full sm:w-auto bg-gradient-to-r from-primary to-accent hover:opacity-90 transition-opacity text-sm sm:text-base md:text-lg px-6 sm:px-8 py-5 sm:py-6">
                    Join Now
                  </Button>
                </Link>
                <Link to="/auth" className="w-full sm:w-auto">
                  <Button size="lg" variant="outline" className="w-full sm:w-auto text-sm sm:text-base md:text-lg border-primary/50 hover:bg-primary/10 px-6 sm:px-8 py-5 sm:py-6">
                    Learn More
                  </Button>
                </Link>
              </div>
            </div>
            
            <div className="relative mt-6 sm:mt-8 lg:mt-0 order-first lg:order-last">
              <div className="absolute inset-0 bg-gradient-to-r from-primary/20 to-accent/20 blur-3xl" />
              <img 
                src={heroImage} 
                alt="Advanced robotics technology" 
                className="relative rounded-xl md:rounded-2xl shadow-2xl border border-primary/20 w-full"
              />
            </div>
          </div>
        </div>
      </section>

      {/* Features Section */}
      <section className="py-12 sm:py-16 md:py-20 relative">
        <div className="container mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center mb-8 sm:mb-12 md:mb-16">
            <h2 className="text-2xl sm:text-3xl md:text-4xl font-bold mb-3 sm:mb-4">Why Join ARC?</h2>
            <p className="text-base sm:text-lg md:text-xl text-muted-foreground max-w-2xl mx-auto px-4">
              Everything you need to excel in robotics engineering and innovation
            </p>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 sm:gap-5 md:gap-6">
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
      <section className="py-12 sm:py-16 md:py-20 relative">
        <div className="absolute inset-0 bg-gradient-to-r from-primary/10 to-accent/10" />
        <div className="container mx-auto px-4 sm:px-6 lg:px-8 relative">
          <Card className="bg-card/80 backdrop-blur border-primary/30 shadow-xl">
            <CardContent className="p-6 sm:p-8 md:p-12 text-center">
              <h2 className="text-xl sm:text-2xl md:text-3xl lg:text-4xl font-bold mb-3 sm:mb-4">Ready to Start Building?</h2>
              <p className="text-sm sm:text-base md:text-lg lg:text-xl text-muted-foreground mb-6 md:mb-8 max-w-2xl mx-auto px-4">
                Join hundreds of innovators already shaping the future of robotics
              </p>
              <Link to="/auth" className="inline-block w-full sm:w-auto">
                <Button size="lg" className="w-full sm:w-auto bg-gradient-to-r from-primary to-accent hover:opacity-90 transition-opacity text-sm sm:text-base md:text-lg px-6 sm:px-8 py-5 sm:py-6">
                  Create Your Account
                </Button>
              </Link>
            </CardContent>
          </Card>
        </div>
      </section>

      {/* Contact & Social Section */}
      <section className="py-12 sm:py-16 md:py-20 relative bg-card/30">
        <div className="container mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center mb-8 sm:mb-10 md:mb-12">
            <h2 className="text-2xl sm:text-3xl md:text-4xl font-bold mb-3 sm:mb-4">Get In Touch</h2>
            <p className="text-base sm:text-lg md:text-xl text-muted-foreground">Connect with us and stay updated</p>
          </div>

          <div className="max-w-3xl mx-auto px-4">
            <Card className="bg-card/80 backdrop-blur border-primary/20">
              <CardContent className="p-4 sm:p-6 md:p-8">
                <div className="flex flex-col md:flex-row items-center justify-center gap-6 sm:gap-8 mb-6 sm:mb-8">
                  <a
                    href="mailto:teamapla492@gmail.com"
                    className="flex items-center gap-3 text-sm md:text-lg hover:text-primary transition-colors group break-all"
                  >
                    <div className="p-3 bg-primary/10 rounded-lg group-hover:bg-primary/20 transition-colors shrink-0">
                      <Mail className="h-5 w-5 md:h-6 md:w-6 text-primary" />
                    </div>
                    <span className="break-all">teamapla492@gmail.com</span>
                  </a>
                </div>

                <div className="border-t border-border pt-6 sm:pt-8">
                  <h3 className="text-base sm:text-lg md:text-xl font-semibold text-center mb-4 sm:mb-6">Follow Us</h3>
                  <div className="flex items-center justify-center gap-3 sm:gap-4 md:gap-6">
                    <a
                      href="#"
                      className="p-2 md:p-3 bg-primary/10 rounded-lg hover:bg-primary/20 transition-all hover:scale-110"
                      aria-label="Facebook"
                    >
                      <Facebook className="h-5 w-5 md:h-6 md:w-6 text-primary" />
                    </a>
                    <a
                      href="#"
                      className="p-2 md:p-3 bg-accent/10 rounded-lg hover:bg-accent/20 transition-all hover:scale-110"
                      aria-label="Instagram"
                    >
                      <Instagram className="h-5 w-5 md:h-6 md:w-6 text-accent" />
                    </a>
                    <a
                      href="#"
                      className="p-2 md:p-3 bg-primary/10 rounded-lg hover:bg-primary/20 transition-all hover:scale-110"
                      aria-label="LinkedIn"
                    >
                      <Linkedin className="h-5 w-5 md:h-6 md:w-6 text-primary" />
                    </a>
                    <a
                      href="#"
                      className="p-2 md:p-3 bg-accent/10 rounded-lg hover:bg-accent/20 transition-all hover:scale-110"
                      aria-label="YouTube"
                    >
                      <Youtube className="h-5 w-5 md:h-6 md:w-6 text-accent" />
                    </a>
                  </div>
                </div>
              </CardContent>
            </Card>
          </div>
        </div>
      </section>

      {/* Partners Section */}
      <section className="py-12 sm:py-16 md:py-20 lg:py-24 bg-gradient-to-b from-background via-background/50 to-background">
        <div className="container mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center mb-8 sm:mb-12 md:mb-16">
            <h2 className="text-2xl sm:text-3xl md:text-4xl lg:text-5xl font-bold mb-3 sm:mb-4">
              Our{" "}
              <span className="bg-gradient-to-r from-primary to-accent bg-clip-text text-transparent">
                Partners
              </span>
            </h2>
            <p className="text-sm sm:text-base md:text-lg text-muted-foreground max-w-2xl mx-auto px-4">
              Collaborating with leading organizations to advance robotics innovation
            </p>
          </div>

          <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4 sm:gap-6 md:gap-8 items-center">
            {/* Team Alpha */}
            <div className="group relative p-4 sm:p-6 md:p-8 bg-background/80 backdrop-blur rounded-lg md:rounded-xl border border-border hover:border-primary/50 transition-all duration-300 hover:scale-105 hover:shadow-xl hover:shadow-primary/10 animate-fade-in">
              <div className="relative w-full aspect-square flex items-center justify-center p-2 sm:p-4">
                <img
                  src={teamAlphaLogo}
                  alt="Team Alpha"
                  className="w-full h-full object-contain transition-all duration-300 brightness-90 group-hover:brightness-110"
                />
              </div>
            </div>

            {/* Ethio Robotics */}
            <div className="group relative p-4 sm:p-6 md:p-8 bg-background/80 backdrop-blur rounded-lg md:rounded-xl border border-border hover:border-primary/50 transition-all duration-300 hover:scale-105 hover:shadow-xl hover:shadow-primary/10 animate-fade-in [animation-delay:0.1s]">
              <div className="relative w-full aspect-square flex items-center justify-center p-2 sm:p-4">
                <img
                  src={ethioRoboticsLogo}
                  alt="Ethio Robotics"
                  className="w-full h-full object-contain transition-all duration-300 brightness-90 group-hover:brightness-110"
                />
              </div>
            </div>

            {/* ASTU */}
            <div className="group relative p-4 sm:p-6 md:p-8 bg-background/80 backdrop-blur rounded-lg md:rounded-xl border border-border hover:border-primary/50 transition-all duration-300 hover:scale-105 hover:shadow-xl hover:shadow-primary/10 animate-fade-in [animation-delay:0.2s]">
              <div className="relative w-full aspect-square flex items-center justify-center p-2 sm:p-4">
                <img
                  src={astuLogo}
                  alt="Adama Science and Technology University"
                  className="w-full h-full object-contain transition-all duration-300 brightness-90 group-hover:brightness-110"
                />
              </div>
            </div>

            {/* ARC Club */}
            <div className="group relative p-4 sm:p-6 md:p-8 bg-background/80 backdrop-blur rounded-lg md:rounded-xl border border-border hover:border-primary/50 transition-all duration-300 hover:scale-105 hover:shadow-xl hover:shadow-primary/10 animate-fade-in [animation-delay:0.3s]">
              <div className="relative w-full aspect-square flex items-center justify-center p-2 sm:p-4">
                <img
                  src={arcClubLogo}
                  alt="ARC Club"
                  className="w-full h-full object-contain transition-all duration-300 brightness-90 group-hover:brightness-110"
                />
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Footer */}
      <footer className="py-8 sm:py-10 md:py-12 border-t border-border">
        <div className="container mx-auto px-4 sm:px-6 lg:px-8 text-center text-muted-foreground">
          <p className="text-sm sm:text-base">&copy; 2025 Alpha Robotics Club (ARC). Building the future, one robot at a time.</p>
        </div>
      </footer>
    </div>
  );
}
