import { Lead } from '@/types';
import { Card } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { Users, Trash2 } from 'lucide-react';

interface LeadsPreviewProps {
  leads: Lead[];
  onClear: () => void;
}

export function LeadsPreview({ leads, onClear }: LeadsPreviewProps) {
  if (leads.length === 0) return null;

  return (
    <Card className="p-4 animate-fade-in">
      <div className="flex items-center justify-between mb-4">
        <div className="flex items-center gap-2">
          <Users className="w-5 h-5 text-primary" />
          <h3 className="font-medium">{leads.length} Leads Imported</h3>
        </div>
        <Button variant="ghost" size="sm" onClick={onClear}>
          <Trash2 className="w-4 h-4 mr-1" />
          Clear
        </Button>
      </div>

      <div className="rounded-lg border overflow-hidden">
        <div className="max-h-64 overflow-y-auto">
          <Table>
            <TableHeader>
              <TableRow className="bg-muted/50">
                <TableHead className="font-medium">Name</TableHead>
                <TableHead className="font-medium">Email</TableHead>
                <TableHead className="font-medium">Designation</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {leads.slice(0, 50).map((lead, index) => (
                <TableRow key={index}>
                  <TableCell className="font-medium">{lead.name || '-'}</TableCell>
                  <TableCell className="text-muted-foreground">{lead.email}</TableCell>
                  <TableCell className="text-muted-foreground">{lead.designation || '-'}</TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </div>
        {leads.length > 50 && (
          <div className="text-center py-2 text-sm text-muted-foreground bg-muted/30">
            Showing 50 of {leads.length} leads
          </div>
        )}
      </div>
    </Card>
  );
}
