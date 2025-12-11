import Papa from 'papaparse';
import * as XLSX from 'xlsx';
import { Lead } from '@/types';

export function parseCSV(file: File): Promise<Lead[]> {
  return new Promise((resolve, reject) => {
    Papa.parse(file, {
      header: true,
      skipEmptyLines: true,
      complete: (results) => {
        const leads = results.data.map((row: any) => ({
          name: row.name || row.Name || '',
          email: row.email || row.Email || '',
          designation: row.designation || row.Designation || row.title || row.Title || '',
        })).filter((lead: Lead) => lead.email);
        resolve(leads);
      },
      error: (error) => reject(error),
    });
  });
}

export function parseXLSX(file: File): Promise<Lead[]> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = (e) => {
      try {
        const data = new Uint8Array(e.target?.result as ArrayBuffer);
        const workbook = XLSX.read(data, { type: 'array' });
        const firstSheet = workbook.Sheets[workbook.SheetNames[0]];
        const jsonData = XLSX.utils.sheet_to_json(firstSheet);
        
        const leads = jsonData.map((row: any) => ({
          name: row.name || row.Name || '',
          email: row.email || row.Email || '',
          designation: row.designation || row.Designation || row.title || row.Title || '',
        })).filter((lead: Lead) => lead.email);
        
        resolve(leads);
      } catch (error) {
        reject(error);
      }
    };
    reader.onerror = () => reject(new Error('Failed to read file'));
    reader.readAsArrayBuffer(file);
  });
}

export async function parseFile(file: File): Promise<Lead[]> {
  const extension = file.name.split('.').pop()?.toLowerCase();
  
  if (extension === 'csv') {
    return parseCSV(file);
  } else if (extension === 'xlsx' || extension === 'xls') {
    return parseXLSX(file);
  } else {
    throw new Error('Unsupported file format. Please use CSV or XLSX.');
  }
}
