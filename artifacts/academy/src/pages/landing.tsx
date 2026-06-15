import { Link } from "wouter";
import { Button } from "@/components/ui/button";

export default function Landing() {
  return (
    <div className="min-h-screen bg-background">
      <header className="px-6 h-16 border-b flex items-center justify-between sticky top-0 bg-background/80 backdrop-blur z-50">
        <div className="font-bold text-xl text-primary">Ahmed Elmasry Academy</div>
        <div className="flex gap-4">
          <Link href="/login"><Button variant="outline">Sign In</Button></Link>
        </div>
      </header>

      <main>
        <section className="py-24 px-6 text-center max-w-4xl mx-auto">
          <h1 className="text-5xl md:text-7xl font-extrabold tracking-tight mb-6 text-foreground">
            Master Mathematics
          </h1>
          <p className="text-xl text-muted-foreground mb-10 max-w-2xl mx-auto">
            Comprehensive curriculum, expert guidance, and proven results to help you excel in mathematics.
          </p>
          <div className="flex justify-center gap-4">
            <Link href="/login"><Button size="lg" className="text-lg px-8">Join Now</Button></Link>
          </div>
        </section>

        <section className="py-20 px-6 bg-secondary/10">
          <div className="max-w-6xl mx-auto grid md:grid-cols-3 gap-8 text-center">
            <div className="p-6">
              <div className="text-4xl font-bold text-primary mb-2">1,000+</div>
              <div className="text-muted-foreground font-medium">Active Students</div>
            </div>
            <div className="p-6">
              <div className="text-4xl font-bold text-primary mb-2">15+</div>
              <div className="text-muted-foreground font-medium">Expert Courses</div>
            </div>
            <div className="p-6">
              <div className="text-4xl font-bold text-primary mb-2">98%</div>
              <div className="text-muted-foreground font-medium">Success Rate</div>
            </div>
          </div>
        </section>
      </main>

      <footer className="py-8 border-t text-center text-muted-foreground text-sm">
        <p>&copy; {new Date().getFullYear()} Ahmed Elmasry Academy. All rights reserved.</p>
      </footer>
    </div>
  );
}