import { useState } from 'react';
import { Card } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import { Label } from '@/components/ui/label';
import { Badge } from '@/components/ui/badge';
import { useApp } from '@/context/AppContext';
import { sendEmail } from '@/lib/googleApi';
import { incrementEmailCount } from '@/lib/analytics';
import { EmailStatus, Lead } from '@/types';
import { Send, CheckCircle2, XCircle, Clock, AlertCircle } from 'lucide-react';
import { useToast } from '@/hooks/use-toast';

function replacePlaceholders(template: string, lead: Lead): string {
  return template
    .replace(/\{\{name\}\}/gi, lead.name || '')
    .replace(/\{\{email\}\}/gi, lead.email)
    .replace(/\{\{designation\}\}/gi, lead.designation || '');
}

export function EmailComposer() {
  const { leads, refreshAnalytics } = useApp();
  const { toast } = useToast();
  const [subject, setSubject] = useState('');
  const [body, setBody] = useState('Hi {{name}},\n\nI see you\'re working as a {{designation}}. I wanted to reach out and share what services we offer...\n\nBest regards');
  const [isSending, setIsSending] = useState(false);
  const [emailStatuses, setEmailStatuses] = useState<EmailStatus[]>([]);

  const handleSend = async () => {
    if (!subject.trim() || !body.trim()) {
      toast({
        title: 'Missing fields',
        description: 'Please fill in both subject and body.',
        variant: 'destructive',
      });
      return;
    }

    if (leads.length === 0) {
      toast({
        title: 'No leads',
        description: 'Please import leads first.',
        variant: 'destructive',
      });
      return;
    }

    setIsSending(true);
    setEmailStatuses(leads.map((lead) => ({ email: lead.email, status: 'pending' })));

    let successCount = 0;

    for (let i = 0; i < leads.length; i++) {
      const lead = leads[i];
      try {
        const personalizedSubject = replacePlaceholders(subject, lead);
        const personalizedBody = replacePlaceholders(body, lead);
        
        await sendEmail(lead.email, personalizedSubject, personalizedBody);
        
        setEmailStatuses((prev) =>
          prev.map((s) => s.email === lead.email ? { ...s, status: 'sent' } : s)
        );
        successCount++;
        incrementEmailCount(1);
      } catch (error) {
        setEmailStatuses((prev) =>
          prev.map((s) =>
            s.email === lead.email
              ? { ...s, status: 'failed', error: error instanceof Error ? error.message : 'Unknown error' }
              : s
          )
        );
      }

      // Small delay to avoid rate limiting
      if (i < leads.length - 1) {
        await new Promise((resolve) => setTimeout(resolve, 500));
      }
    }

    setIsSending(false);
    refreshAnalytics();
    
    toast({
      title: 'Sending complete',
      description: `Successfully sent ${successCount} of ${leads.length} emails.`,
    });
  };

  const placeholders = ['{{name}}', '{{email}}', '{{designation}}'];

  return (
    <div className="space-y-6">
      <Card className="p-5">
        <h3 className="font-medium mb-4 flex items-center gap-2">
          <Send className="w-5 h-5 text-primary" />
          Compose Email
        </h3>

        <div className="space-y-4">
          <div>
            <Label htmlFor="subject">Subject</Label>
            <Input
              id="subject"
              placeholder="Enter email subject..."
              value={subject}
              onChange={(e) => setSubject(e.target.value)}
              disabled={isSending}
              className="mt-1"
            />
          </div>

          <div>
            <div className="flex items-center justify-between mb-1">
              <Label htmlFor="body">Body</Label>
              <div className="flex gap-1">
                {placeholders.map((p) => (
                  <Badge key={p} variant="secondary" className="text-xs cursor-pointer hover:bg-secondary/80">
                    {p}
                  </Badge>
                ))}
              </div>
            </div>
            <Textarea
              id="body"
              placeholder="Write your email body..."
              value={body}
              onChange={(e) => setBody(e.target.value)}
              disabled={isSending}
              className="mt-1 min-h-[200px] font-mono text-sm"
            />
          </div>

          <Button
            onClick={handleSend}
            disabled={isSending || leads.length === 0}
            className="w-full"
            size="lg"
          >
            {isSending ? (
              <>
                <div className="w-4 h-4 border-2 border-primary-foreground border-t-transparent rounded-full animate-spin mr-2" />
                Sending...
              </>
            ) : (
              <>
                <Send className="w-4 h-4 mr-2" />
                Send to {leads.length} Recipients
              </>
            )}
          </Button>

          {leads.length === 0 && (
            <div className="flex items-center gap-2 text-sm text-muted-foreground justify-center">
              <AlertCircle className="w-4 h-4" />
              Import leads first to enable sending
            </div>
          )}
        </div>
      </Card>

      {emailStatuses.length > 0 && (
        <Card className="p-5 animate-fade-in">
          <h3 className="font-medium mb-4">Send Progress</h3>
          <div className="space-y-2 max-h-64 overflow-y-auto">
            {emailStatuses.map((status, index) => (
              <div
                key={index}
                className="flex items-center justify-between py-2 px-3 rounded-lg bg-muted/30"
              >
                <span className="text-sm truncate flex-1">{status.email}</span>
                {status.status === 'pending' && (
                  <Clock className="w-4 h-4 text-muted-foreground animate-pulse-soft" />
                )}
                {status.status === 'sent' && (
                  <CheckCircle2 className="w-4 h-4 text-success" />
                )}
                {status.status === 'failed' && (
                  <div className="flex items-center gap-2">
                    <span className="text-xs text-destructive truncate max-w-32">
                      {status.error}
                    </span>
                    <XCircle className="w-4 h-4 text-destructive" />
                  </div>
                )}
              </div>
            ))}
          </div>
        </Card>
      )}
    </div>
  );
}
