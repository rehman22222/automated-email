import { useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { useApp } from '@/context/AppContext';
import { Header } from '@/components/Header';
import { FileUpload } from '@/components/FileUpload';
import { GoogleSheetPicker } from '@/components/GoogleSheetPicker';
import { LeadsPreview } from '@/components/LeadsPreview';
import { EmailComposer } from '@/components/EmailComposer';
import { AnalyticsCard } from '@/components/AnalyticsCard';
import { Card } from '@/components/ui/card';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Upload, Table } from 'lucide-react';

export default function DashboardPage() {
  const { isAuthenticated, leads, setLeads } = useApp();
  const navigate = useNavigate();

  useEffect(() => {
    if (!isAuthenticated) {
      navigate('/');
    }
  }, [isAuthenticated, navigate]);

  if (!isAuthenticated) return null;

  return (
    <div className="min-h-screen bg-background">
      <Header />
      
      <main className="container mx-auto px-4 py-8">
        <div className="grid lg:grid-cols-2 gap-8">
          {/* Left Column: Import */}
          <div className="space-y-6">
            <div>
              <h2 className="text-2xl font-semibold mb-1">Import Leads</h2>
              <p className="text-muted-foreground text-sm">
                Upload a file or select from Google Sheets
              </p>
            </div>

            <Card className="p-5">
              <Tabs defaultValue="upload" className="space-y-4">
                <TabsList className="grid grid-cols-2">
                  <TabsTrigger value="upload" className="flex items-center gap-2">
                    <Upload className="w-4 h-4" />
                    Upload File
                  </TabsTrigger>
                  <TabsTrigger value="sheets" className="flex items-center gap-2">
                    <Table className="w-4 h-4" />
                    Google Sheets
                  </TabsTrigger>
                </TabsList>
                
                <TabsContent value="upload" className="mt-4">
                  <FileUpload onLeadsImported={setLeads} />
                </TabsContent>
                
                <TabsContent value="sheets" className="mt-4">
                  <GoogleSheetPicker onLeadsImported={setLeads} />
                </TabsContent>
              </Tabs>
            </Card>

            <LeadsPreview leads={leads} onClear={() => setLeads([])} />
            
            <AnalyticsCard />
          </div>

          {/* Right Column: Email Composer */}
          <div className="space-y-6">
            <div>
              <h2 className="text-2xl font-semibold mb-1">Send Emails</h2>
              <p className="text-muted-foreground text-sm">
                Compose your email template and send to all leads
              </p>
            </div>

            <EmailComposer />
          </div>
        </div>
      </main>
    </div>
  );
}
