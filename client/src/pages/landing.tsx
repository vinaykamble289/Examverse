import { Link } from "wouter";
import { Button } from "@/components/ui/button";
import { 
  GraduationCap, 
  Shield, 
  Brain, 
  BarChart3, 
  Clock, 
  Award,
  CheckCircle2,
  Users,
  Zap,
  Lock
} from "lucide-react";

export default function LandingPage() {
  return (
    <div className="min-h-screen bg-gradient-to-b from-background to-muted">
      {/* Navigation */}
      <nav className="border-b bg-background/95 backdrop-blur supports-[backdrop-filter]:bg-background/60">
        <div className="container mx-auto px-4 py-4 flex items-center justify-between">
          <div className="flex items-center gap-2">
            <GraduationCap className="h-8 w-8 text-primary" />
            <span className="text-2xl font-bold">ExamVerse</span>
          </div>
          <div className="flex items-center gap-4">
            <Link href="/login">
              <Button variant="ghost">Login</Button>
            </Link>
            <Link href="/register/student">
              <Button>Get Started</Button>
            </Link>
          </div>
        </div>
      </nav>

      {/* Hero Section */}
      <section className="container mx-auto px-4 py-20 text-center">
        <div className="max-w-4xl mx-auto space-y-6">
          <h1 className="text-5xl md:text-6xl font-bold tracking-tight">
            Next-Generation
            <span className="text-primary"> Online Examination </span>
            Platform
          </h1>
          <p className="text-xl text-muted-foreground max-w-2xl mx-auto">
            Conduct secure, AI-powered exams with real-time proctoring, 
            automated grading, and comprehensive analytics. AICTE compliant.
          </p>
          <div className="flex gap-4 justify-center pt-4">
            <Link href="/register/student">
              <Button size="lg" className="text-lg px-8">
                Register as Student
                <Zap className="ml-2 h-5 w-5" />
              </Button>
            </Link>
            <Link href="/login">
              <Button size="lg" variant="outline" className="text-lg px-8">
                Sign In
              </Button>
            </Link>
          </div>
          <div className="flex gap-4 justify-center pt-2">
            <Link href="/register/admin">
              <Button size="sm" variant="link">
                Register as Admin/Teacher
              </Button>
            </Link>
          </div>
        </div>
      </section>

      {/* Features Grid */}
      <section className="container mx-auto px-4 py-20">
        <h2 className="text-3xl font-bold text-center mb-12">
          Powerful Features for Modern Education
        </h2>
        <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-8">
          <FeatureCard
            icon={<Brain className="h-10 w-10 text-primary" />}
            title="AI Question Generation"
            description="Generate intelligent MCQs using Google Gemini AI based on your syllabus and difficulty level."
          />
          <FeatureCard
            icon={<Shield className="h-10 w-10 text-primary" />}
            title="Secure Proctoring"
            description="Real-time monitoring with face detection, tab switching alerts, and violation tracking."
          />
          <FeatureCard
            icon={<BarChart3 className="h-10 w-10 text-primary" />}
            title="Advanced Analytics"
            description="Comprehensive reports with performance insights, trends, and detailed statistics."
          />
          <FeatureCard
            icon={<Clock className="h-10 w-10 text-primary" />}
            title="Flexible Scheduling"
            description="Schedule exams with custom duration, time windows, and automatic submission."
          />
          <FeatureCard
            icon={<Award className="h-10 w-10 text-primary" />}
            title="Auto Certification"
            description="Automatic certificate generation for successful candidates with unique IDs."
          />
          <FeatureCard
            icon={<Lock className="h-10 w-10 text-primary" />}
            title="Secure Payments"
            description="Integrated payment gateway for exam fees with instant confirmation."
          />
        </div>
      </section>

      {/* Benefits Section */}
      <section className="bg-muted py-20">
        <div className="container mx-auto px-4">
          <div className="grid md:grid-cols-2 gap-12 items-center">
            <div>
              <h2 className="text-3xl font-bold mb-6">
                Why Choose ExamVerse?
              </h2>
              <div className="space-y-4">
                <BenefitItem text="AICTE compliant examination system" />
                <BenefitItem text="Multi-role access (Admin, Examiner, Student, Proctor)" />
                <BenefitItem text="Real-time exam monitoring dashboard" />
                <BenefitItem text="Automated grading with negative marking support" />
                <BenefitItem text="Email notifications for exam updates" />
                <BenefitItem text="Secure JWT-based authentication" />
                <BenefitItem text="Mobile-responsive design" />
                <BenefitItem text="Document-based question generation" />
              </div>
            </div>
            <div className="bg-background rounded-lg p-8 shadow-lg">
              <h3 className="text-2xl font-bold mb-4">Quick Stats</h3>
              <div className="grid grid-cols-2 gap-6">
                <StatCard number="10K+" label="Students" />
                <StatCard number="500+" label="Exams" />
                <StatCard number="99.9%" label="Uptime" />
                <StatCard number="24/7" label="Support" />
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* How It Works */}
      <section className="container mx-auto px-4 py-20">
        <h2 className="text-3xl font-bold text-center mb-12">
          How It Works
        </h2>
        <div className="grid md:grid-cols-4 gap-8">
          <StepCard
            number="1"
            title="Register"
            description="Create your account with AICTE-compliant student details"
          />
          <StepCard
            number="2"
            title="Choose Exam"
            description="Browse available exams and complete payment"
          />
          <StepCard
            number="3"
            title="Take Exam"
            description="Secure proctored exam with real-time monitoring"
          />
          <StepCard
            number="4"
            title="Get Results"
            description="Instant results with detailed analytics and certificate"
          />
        </div>
      </section>

      {/* CTA Section */}
      <section className="bg-primary text-primary-foreground py-20">
        <div className="container mx-auto px-4 text-center">
          <h2 className="text-4xl font-bold mb-4">
            Ready to Transform Your Examination Process?
          </h2>
          <p className="text-xl mb-8 opacity-90">
            Join thousands of institutions using ExamVerse for secure online examinations
          </p>
          <Link href="/register/student">
            <Button size="lg" variant="secondary" className="text-lg px-8">
              Start Free Trial
            </Button>
          </Link>
        </div>
      </section>

      {/* Footer */}
      <footer className="border-t py-12">
        <div className="container mx-auto px-4">
          <div className="grid md:grid-cols-4 gap-8">
            <div>
              <div className="flex items-center gap-2 mb-4">
                <GraduationCap className="h-6 w-6 text-primary" />
                <span className="text-xl font-bold">ExamVerse</span>
              </div>
              <p className="text-sm text-muted-foreground">
                AICTE compliant online examination platform with AI-powered features.
              </p>
            </div>
            <div>
              <h4 className="font-semibold mb-4">Product</h4>
              <ul className="space-y-2 text-sm text-muted-foreground">
                <li><a href="#features">Features</a></li>
                <li><a href="#pricing">Pricing</a></li>
                <li><a href="#security">Security</a></li>
              </ul>
            </div>
            <div>
              <h4 className="font-semibold mb-4">Company</h4>
              <ul className="space-y-2 text-sm text-muted-foreground">
                <li><a href="#about">About Us</a></li>
                <li><a href="#contact">Contact</a></li>
                <li><a href="#careers">Careers</a></li>
              </ul>
            </div>
            <div>
              <h4 className="font-semibold mb-4">Legal</h4>
              <ul className="space-y-2 text-sm text-muted-foreground">
                <li><a href="#privacy">Privacy Policy</a></li>
                <li><a href="#terms">Terms of Service</a></li>
                <li><a href="#compliance">AICTE Compliance</a></li>
              </ul>
            </div>
          </div>
          <div className="border-t mt-8 pt-8 text-center text-sm text-muted-foreground">
            <p>&copy; 2025 ExamVerse. All rights reserved.</p>
          </div>
        </div>
      </footer>
    </div>
  );
}

function FeatureCard({ icon, title, description }: { 
  icon: React.ReactNode; 
  title: string; 
  description: string;
}) {
  return (
    <div className="bg-card rounded-lg p-6 shadow-sm border hover:shadow-md transition-shadow">
      <div className="mb-4">{icon}</div>
      <h3 className="text-xl font-semibold mb-2">{title}</h3>
      <p className="text-muted-foreground">{description}</p>
    </div>
  );
}

function BenefitItem({ text }: { text: string }) {
  return (
    <div className="flex items-start gap-3">
      <CheckCircle2 className="h-6 w-6 text-primary flex-shrink-0 mt-0.5" />
      <span className="text-lg">{text}</span>
    </div>
  );
}

function StatCard({ number, label }: { number: string; label: string }) {
  return (
    <div className="text-center">
      <div className="text-3xl font-bold text-primary mb-1">{number}</div>
      <div className="text-sm text-muted-foreground">{label}</div>
    </div>
  );
}

function StepCard({ number, title, description }: { 
  number: string; 
  title: string; 
  description: string;
}) {
  return (
    <div className="text-center">
      <div className="w-16 h-16 rounded-full bg-primary text-primary-foreground flex items-center justify-center text-2xl font-bold mx-auto mb-4">
        {number}
      </div>
      <h3 className="text-xl font-semibold mb-2">{title}</h3>
      <p className="text-muted-foreground">{description}</p>
    </div>
  );
}
