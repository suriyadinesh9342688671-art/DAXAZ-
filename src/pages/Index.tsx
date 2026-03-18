import { useNavigate } from "react-router-dom";
import { useAuth } from "@/hooks/useAuth";
import { services } from "@/lib/services";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Label } from "@/components/ui/label";
import { ArrowRight, Send, Github, Twitter, Linkedin, Mail } from "lucide-react";
import { supabase } from "@/integrations/supabase/client";
import { toast } from "@/hooks/use-toast";
import { useState } from "react";

export default function Index() {
  const navigate = useNavigate();
  const { user } = useAuth();

  const handleServiceClick = (serviceId: string) => {
    if (user) {
      navigate(`/dashboard/${serviceId}`);
    } else {
      navigate(`/auth?redirect=/dashboard/${serviceId}`);
    }
  };

  return (
    <div className="min-h-screen">
      {/* Header */}
      <header className="fixed top-0 w-full z-50 bg-background/80 backdrop-blur-md border-b">
        <div className="container flex items-center justify-between h-16">
          <h1 className="text-xl font-bold text-gradient">DEXAZ</h1>
          <div className="flex items-center gap-3">
            {user ? (
              <Button onClick={() => navigate("/dashboard/web-development")} size="sm">
                Dashboard
              </Button>
            ) : (
              <>
                <Button variant="ghost" size="sm" onClick={() => navigate("/auth")}>
                  Login
                </Button>
                <Button size="sm" className="gradient-electric" onClick={() => navigate("/auth")}>
                  Get Started
                </Button>
              </>
            )}
          </div>
        </div>
      </header>

      {/* Hero */}
      <section className="pt-32 pb-20 gradient-navy text-primary-foreground">
        <div className="container text-center">
          <h2 className="text-5xl md:text-7xl font-black mb-6 animate-fade-up">
            We Build Your<br />
            <span className="text-gradient">Digital Future</span>
          </h2>
          <p className="text-lg md:text-xl text-muted-foreground max-w-2xl mx-auto mb-10 animate-fade-up" style={{ animationDelay: "0.15s" }}>
            DEXAZ delivers premium digital services — from web development to brand design — all under one roof.
          </p>
          <div className="flex flex-col sm:flex-row gap-4 justify-center animate-fade-up" style={{ animationDelay: "0.3s" }}>
            <Button size="lg" className="gradient-electric text-lg px-8" onClick={() => document.getElementById("services")?.scrollIntoView({ behavior: "smooth" })}>
              Explore Services <ArrowRight className="ml-2 h-5 w-5" />
            </Button>
            <Button size="lg" variant="outline" className="text-lg px-8 border-primary/30 hover:bg-primary/10" onClick={() => navigate("/auth")}>
              Login
            </Button>
          </div>
        </div>
      </section>

      {/* Services */}
      <section id="services" className="py-24 bg-background">
        <div className="container">
          <h2 className="text-3xl md:text-4xl font-bold text-center mb-4">Our Services</h2>
          <p className="text-muted-foreground text-center max-w-xl mx-auto mb-14">
            Choose a service to collaborate with our team in a dedicated workspace.
          </p>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
            {services.map((service, i) => (
              <Card
                key={service.id}
                className="group hover:shadow-xl hover:-translate-y-1 transition-all duration-200 cursor-pointer border-border/50 animate-fade-up"
                style={{ animationDelay: `${i * 0.1}s` }}
                onClick={() => handleServiceClick(service.id)}
              >
                <CardContent className="p-6">
                  <div className="h-12 w-12 rounded-lg gradient-electric flex items-center justify-center mb-4">
                    <service.icon className="h-6 w-6 text-primary-foreground" />
                  </div>
                  <h3 className="text-lg font-semibold mb-2">{service.title}</h3>
                  <p className="text-muted-foreground text-sm mb-4">{service.description}</p>
                  <Button variant="ghost" size="sm" className="text-primary group-hover:text-electric">
                    Enter <ArrowRight className="ml-1 h-4 w-4" />
                  </Button>
                </CardContent>
              </Card>
            ))}
          </div>
        </div>
      </section>

      {/* Contact / About */}
      <section id="contact" className="py-24 bg-secondary/50">
        <div className="container">
          <div className="grid lg:grid-cols-2 gap-16">
            <div>
              <h2 className="text-3xl md:text-4xl font-bold mb-6">About DEXAZ</h2>
              <p className="text-muted-foreground mb-4">
                We are a full-service digital agency helping businesses transform their online presence. 
                Our team of experts delivers innovative solutions across web development, mobile apps, 
                digital marketing, content creation, and graphic design.
              </p>
              <p className="text-muted-foreground mb-8">
                Founded with a passion for digital excellence, DEXAZ brings together creativity and 
                technology to build products that make a difference.
              </p>
              <div className="flex gap-4">
                {[Github, Twitter, Linkedin, Mail].map((Icon, i) => (
                  <button key={i} className="h-10 w-10 rounded-full bg-muted flex items-center justify-center hover:bg-primary hover:text-primary-foreground transition-colors">
                    <Icon className="h-5 w-5" />
                  </button>
                ))}
              </div>
            </div>
            <ContactForm />
          </div>
        </div>
      </section>

      {/* Footer */}
      <footer className="gradient-navy text-primary-foreground py-10 border-t border-sidebar-border">
        <div className="container text-center">
          <p className="text-gradient font-bold text-lg mb-2">DEXAZ</p>
          <p className="text-sm text-muted-foreground">© {new Date().getFullYear()} DEXAZ. All rights reserved.</p>
        </div>
      </footer>
    </div>
  );
}

function ContactForm() {
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [message, setMessage] = useState("");
  const [sending, setSending] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!name.trim() || !email.trim() || !message.trim()) return;
    setSending(true);
    const { error } = await supabase.from("contact_submissions").insert({ name, email, message });
    if (error) {
      toast({ title: "Error", description: "Could not send message.", variant: "destructive" });
    } else {
      toast({ title: "Message sent!", description: "We'll get back to you soon." });
      setName(""); setEmail(""); setMessage("");
    }
    setSending(false);
  };

  return (
    <Card className="border-border/50">
      <CardContent className="p-6">
        <h3 className="text-xl font-semibold mb-4">Get in Touch</h3>
        <form onSubmit={handleSubmit} className="space-y-4">
          <div className="space-y-2">
            <Label htmlFor="contact-name">Name</Label>
            <Input id="contact-name" value={name} onChange={(e) => setName(e.target.value)} required maxLength={100} placeholder="Your name" />
          </div>
          <div className="space-y-2">
            <Label htmlFor="contact-email">Email</Label>
            <Input id="contact-email" type="email" value={email} onChange={(e) => setEmail(e.target.value)} required maxLength={255} placeholder="you@example.com" />
          </div>
          <div className="space-y-2">
            <Label htmlFor="contact-msg">Message</Label>
            <Textarea id="contact-msg" value={message} onChange={(e) => setMessage(e.target.value)} required maxLength={1000} placeholder="Tell us about your project..." rows={4} />
          </div>
          <Button type="submit" className="w-full gradient-electric" disabled={sending}>
            <Send className="h-4 w-4 mr-2" /> Send Message
          </Button>
        </form>
      </CardContent>
    </Card>
  );
}
