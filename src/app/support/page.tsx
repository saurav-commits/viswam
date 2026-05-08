
import { TopNav } from '@/components/Navigation';
import { SidebarNav, MobileNav } from '@/components/Navigation';
import { 
  Accordion, 
  AccordionContent, 
  AccordionItem, 
  AccordionTrigger 
} from '@/components/ui/accordion';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Mail, MessageCircle, Phone, Search, LifeBuoy } from 'lucide-react';
import { Input } from '@/components/ui/input';

export default function SupportPage() {
  const faqs = [
    { q: "How do I join a live session?", a: "To join a live session, go to your dashboard and look for sessions with the 'Live' badge. Click on the session card or the 'Join' button that appears during the scheduled time." },
    { q: "Can I watch recorded sessions later?", a: "Yes, all live sessions are recorded and made available in the 'Recorded' tab of the Sessions library within 24 hours of the live broadcast." },
    { q: "What should I do if I forget my login OTP?", a: "Your OTP is sent to your registered mobile number for every login attempt. If you aren't receiving it, ensure you have network coverage or try resending after 60 seconds." },
    { q: "How are the AI reports generated?", a: "Our proprietary AI engine analyzes your performance in mock tests and your consistency in attending sessions to provide personalized study tracks." },
  ];

  return (
    <div className="flex min-h-screen bg-background text-foreground">
      <SidebarNav />
      <main className="flex-1 flex flex-col pb-20 md:pb-0">
        <TopNav title="Support & Help Center" />
        <div className="p-6 max-w-4xl mx-auto w-full space-y-12">
          
          <div className="text-center space-y-4">
            <h1 className="text-4xl font-headline font-bold">How can we help?</h1>
            <div className="relative max-w-xl mx-auto">
              <Search className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-muted-foreground" />
              <Input placeholder="Search for help articles..." className="h-14 pl-12 rounded-2xl bg-white/5 border-white/10" />
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            <Card className="frosted-glass border-white/5 text-center p-6 space-y-4">
              <div className="w-12 h-12 bg-primary/10 rounded-full flex items-center justify-center mx-auto">
                <Mail className="w-6 h-6 text-primary" />
              </div>
              <div>
                <CardTitle className="text-lg">Email Us</CardTitle>
                <p className="text-xs text-muted-foreground">Response within 24 hours</p>
              </div>
              <Button variant="link" className="text-primary p-0">support@viswam.edu</Button>
            </Card>

            <Card className="frosted-glass border-white/5 text-center p-6 space-y-4">
              <div className="w-12 h-12 bg-accent/10 rounded-full flex items-center justify-center mx-auto">
                <MessageCircle className="w-6 h-6 text-accent" />
              </div>
              <div>
                <CardTitle className="text-lg">Chat Support</CardTitle>
                <p className="text-xs text-muted-foreground">Available 9am - 9pm</p>
              </div>
              <Button variant="link" className="text-accent p-0">Start Live Chat</Button>
            </Card>

            <Card className="frosted-glass border-white/5 text-center p-6 space-y-4">
              <div className="w-12 h-12 bg-tertiary/10 rounded-full flex items-center justify-center mx-auto">
                <Phone className="w-6 h-6 text-tertiary" />
              </div>
              <div>
                <CardTitle className="text-lg">Call Us</CardTitle>
                <p className="text-xs text-muted-foreground">Technical Emergencies</p>
              </div>
              <Button variant="link" className="text-tertiary p-0">+91 1800-VISWAM</Button>
            </Card>
          </div>

          <section>
            <h3 className="text-2xl font-headline font-bold mb-6 flex items-center gap-2">
              <LifeBuoy className="w-6 h-6 text-primary" /> Frequently Asked Questions
            </h3>
            <div className="rounded-2xl border border-white/5 bg-card overflow-hidden">
              <Accordion type="single" collapsible className="w-full">
                {faqs.map((faq, idx) => (
                  <AccordionItem key={idx} value={`item-${idx}`} className="px-6 border-white/5">
                    <AccordionTrigger className="text-left font-medium hover:no-underline hover:text-primary py-6">
                      {faq.q}
                    </AccordionTrigger>
                    <AccordionContent className="text-muted-foreground text-sm pb-6 leading-relaxed">
                      {faq.a}
                    </AccordionContent>
                  </AccordionItem>
                ))}
              </Accordion>
            </div>
          </section>

          <Card className="bg-primary/10 border-primary/20 p-8 rounded-3xl overflow-hidden relative">
            <div className="absolute top-0 right-0 w-32 h-32 bg-primary/20 blur-3xl rounded-full" />
            <div className="relative z-10 flex flex-col md:flex-row items-center justify-between gap-6">
              <div className="space-y-2 text-center md:text-left">
                <h3 className="text-2xl font-headline font-bold">Still need help?</h3>
                <p className="text-muted-foreground">Can't find what you're looking for? Our team is here to help.</p>
              </div>
              <Button size="lg" className="rounded-xl bg-primary px-8">Contact Support</Button>
            </div>
          </Card>
        </div>
      </main>
      <MobileNav />
    </div>
  );
}
