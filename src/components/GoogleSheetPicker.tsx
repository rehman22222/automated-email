import { useState, useEffect } from 'react';
import { Button } from '@/components/ui/button';
import { Card } from '@/components/ui/card';
import { listGoogleSheets, readGoogleSheet } from '@/lib/googleApi';
import { Lead } from '@/types';
import { useToast } from '@/hooks/use-toast';
import { FileSpreadsheet, RefreshCw, ChevronRight } from 'lucide-react';

interface GoogleSheetPickerProps {
  onLeadsImported: (leads: Lead[]) => void;
}

export function GoogleSheetPicker({ onLeadsImported }: GoogleSheetPickerProps) {
  const [sheets, setSheets] = useState<{ id: string; name: string }[]>([]);
  const [isLoading, setIsLoading] = useState(false);
  const [loadingSheetId, setLoadingSheetId] = useState<string | null>(null);
  const { toast } = useToast();

  const loadSheets = async () => {
    setIsLoading(true);
    try {
      const sheetList = await listGoogleSheets();
      setSheets(sheetList);
    } catch (error) {
      toast({
        title: 'Failed to load sheets',
        description: 'Please check your Google permissions.',
        variant: 'destructive',
      });
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    loadSheets();
  }, []);

  const handleSelectSheet = async (sheetId: string) => {
    setLoadingSheetId(sheetId);
    try {
      const leads = await readGoogleSheet(sheetId);
      if (leads.length === 0) {
        toast({
          title: 'No valid leads found',
          description: 'Make sure your sheet has name, email, and designation columns.',
          variant: 'destructive',
        });
        return;
      }
      onLeadsImported(leads);
      toast({
        title: 'Leads imported',
        description: `Successfully imported ${leads.length} leads from Google Sheet.`,
      });
    } catch (error) {
      toast({
        title: 'Import failed',
        description: error instanceof Error ? error.message : 'Failed to read sheet',
        variant: 'destructive',
      });
    } finally {
      setLoadingSheetId(null);
    }
  };

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between">
        <h3 className="font-medium">Your Google Sheets</h3>
        <Button variant="ghost" size="sm" onClick={loadSheets} disabled={isLoading}>
          <RefreshCw className={`w-4 h-4 ${isLoading ? 'animate-spin' : ''}`} />
        </Button>
      </div>

      {isLoading && sheets.length === 0 ? (
        <div className="text-center py-8 text-muted-foreground">
          Loading sheets...
        </div>
      ) : sheets.length === 0 ? (
        <div className="text-center py-8 text-muted-foreground">
          No Google Sheets found in your account.
        </div>
      ) : (
        <div className="space-y-2 max-h-64 overflow-y-auto">
          {sheets.map((sheet) => (
            <Card
              key={sheet.id}
              className="p-3 flex items-center justify-between hover:bg-muted/50 cursor-pointer transition-colors"
              onClick={() => !loadingSheetId && handleSelectSheet(sheet.id)}
            >
              <div className="flex items-center gap-3">
                <FileSpreadsheet className="w-5 h-5 text-accent" />
                <span className="text-sm truncate">{sheet.name}</span>
              </div>
              {loadingSheetId === sheet.id ? (
                <div className="w-4 h-4 border-2 border-primary border-t-transparent rounded-full animate-spin" />
              ) : (
                <ChevronRight className="w-4 h-4 text-muted-foreground" />
              )}
            </Card>
          ))}
        </div>
      )}
    </div>
  );
}
