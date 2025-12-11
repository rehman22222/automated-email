import { useCallback, useState } from 'react';
import { Upload, FileSpreadsheet } from 'lucide-react';
import { parseFile } from '@/lib/fileParser';
import { Lead } from '@/types';
import { useToast } from '@/hooks/use-toast';

interface FileUploadProps {
  onLeadsImported: (leads: Lead[]) => void;
}

export function FileUpload({ onLeadsImported }: FileUploadProps) {
  const [isDragging, setIsDragging] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const { toast } = useToast();

  const handleFile = useCallback(async (file: File) => {
    setIsLoading(true);
    try {
      const leads = await parseFile(file);
      if (leads.length === 0) {
        toast({
          title: 'No valid leads found',
          description: 'Make sure your file has name, email, and designation columns.',
          variant: 'destructive',
        });
        return;
      }
      onLeadsImported(leads);
      toast({
        title: 'Leads imported',
        description: `Successfully imported ${leads.length} leads.`,
      });
    } catch (error) {
      toast({
        title: 'Import failed',
        description: error instanceof Error ? error.message : 'Failed to parse file',
        variant: 'destructive',
      });
    } finally {
      setIsLoading(false);
    }
  }, [onLeadsImported, toast]);

  const handleDrop = useCallback((e: React.DragEvent) => {
    e.preventDefault();
    setIsDragging(false);
    const file = e.dataTransfer.files[0];
    if (file) handleFile(file);
  }, [handleFile]);

  const handleFileInput = useCallback((e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) handleFile(file);
  }, [handleFile]);

  return (
    <div
      className={`relative border-2 border-dashed rounded-lg p-8 text-center transition-all ${
        isDragging ? 'border-primary bg-primary/5' : 'border-border hover:border-primary/50'
      }`}
      onDragOver={(e) => { e.preventDefault(); setIsDragging(true); }}
      onDragLeave={() => setIsDragging(false)}
      onDrop={handleDrop}
    >
      <input
        type="file"
        accept=".csv,.xlsx,.xls"
        onChange={handleFileInput}
        className="absolute inset-0 w-full h-full opacity-0 cursor-pointer"
        disabled={isLoading}
      />
      <div className="flex flex-col items-center gap-3">
        {isLoading ? (
          <div className="w-12 h-12 rounded-full border-2 border-primary border-t-transparent animate-spin" />
        ) : (
          <div className="w-12 h-12 rounded-full bg-primary/10 flex items-center justify-center">
            <FileSpreadsheet className="w-6 h-6 text-primary" />
          </div>
        )}
        <div>
          <p className="font-medium">
            {isLoading ? 'Parsing file...' : 'Drop your file here'}
          </p>
          <p className="text-sm text-muted-foreground mt-1">
            CSV or Excel files with name, email, designation columns
          </p>
        </div>
        <div className="flex items-center gap-2 text-sm text-muted-foreground">
          <Upload className="w-4 h-4" />
          <span>or click to browse</span>
        </div>
      </div>
    </div>
  );
}
