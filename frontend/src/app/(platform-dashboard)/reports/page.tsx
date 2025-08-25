'use client';

import { useState } from 'react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { usePlatformExport } from '@/services/api/platformExport';
import { Download, FileText, BarChart3, TrendingUp, Users, CreditCard, Activity } from 'lucide-react';

export default function ReportsPage() {
  const [isExporting, setIsExporting] = useState(false);
  const [exportType, setExportType] = useState<string>('');
  const { 
    generateTenantReport, 
    generatePaymentReport, 
    generateRevenueReport, 
    generateActivityReport, 
    generateComprehensiveReport 
  } = usePlatformExport();

  const handleExport = async (exportFunction: () => Promise<void>, type: string) => {
    try {
      setIsExporting(true);
      setExportType(type);
      await exportFunction();
    } catch (error) {
      console.error('Export failed:', error);
    } finally {
      setIsExporting(false);
      setExportType('');
    }
  };

  const exportOptions = {
    format: 'csv' as const,
    dateRange: {
      start: new Date(new Date().getFullYear(), 0, 1).toISOString().split('T')[0], // Start of year
      end: new Date().toISOString().split('T')[0], // Today
    },
  };

  const reportTypes = [
    {
      title: 'Tenants Report',
      description: 'Detailed information about all registered schools and their status',
      icon: Users,
      action: () => handleExport(() => generateTenantReport(exportOptions), 'tenants'),
    },
    {
      title: 'Payments Report',
      description: 'Complete payment history and transaction details',
      icon: CreditCard,
      action: () => handleExport(() => generatePaymentReport(exportOptions), 'payments'),
    },
    {
      title: 'Revenue Report',
      description: 'Revenue analytics and financial performance metrics',
      icon: TrendingUp,
      action: () => handleExport(() => generateRevenueReport(exportOptions), 'revenue'),
    },
    {
      title: 'Activity Report',
      description: 'Platform activity logs and user engagement data',
      icon: Activity,
      action: () => handleExport(() => generateActivityReport(exportOptions), 'activity'),
    },
    {
      title: 'Comprehensive Report',
      description: 'Complete platform overview with all data types',
      icon: FileText,
      action: () => handleExport(() => generateComprehensiveReport(exportOptions), 'comprehensive'),
    },
  ];

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-3xl font-bold tracking-tight">Reports & Exports</h1>
        <p className="text-muted-foreground">
          Generate detailed reports and export platform data in various formats.
        </p>
      </div>

      <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
        {reportTypes.map((report) => {
          const Icon = report.icon;
          const isExportingThis = isExporting && exportType === report.title.toLowerCase().replace(' ', '-');
          
          return (
            <Card key={report.title} className="hover:shadow-md transition-shadow">
              <CardHeader>
                <div className="flex items-center space-x-2">
                  <Icon className="h-5 w-5 text-primary" />
                  <CardTitle className="text-lg">{report.title}</CardTitle>
                </div>
                <CardDescription>{report.description}</CardDescription>
              </CardHeader>
              <CardContent>
                <Button 
                  onClick={report.action}
                  disabled={isExporting}
                  className="w-full"
                >
                  {isExportingThis ? (
                    <>
                      <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-white mr-2"></div>
                      Exporting...
                    </>
                  ) : (
                    <>
                      <Download className="h-4 w-4 mr-2" />
                      Export CSV
                    </>
                  )}
                </Button>
              </CardContent>
            </Card>
          );
        })}
      </div>

      <Card>
        <CardHeader>
          <CardTitle>Export Options</CardTitle>
          <CardDescription>
            Configure export settings and date ranges for your reports.
          </CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="grid gap-4 md:grid-cols-2">
            <div>
              <label className="text-sm font-medium">Date Range</label>
              <p className="text-sm text-muted-foreground">
                Current: {exportOptions.dateRange.start} to {exportOptions.dateRange.end}
              </p>
            </div>
            <div>
              <label className="text-sm font-medium">Export Format</label>
              <p className="text-sm text-muted-foreground">CSV (Excel compatible)</p>
            </div>
          </div>
          
          <div className="flex items-center space-x-2 text-sm text-muted-foreground">
            <FileText className="h-4 w-4" />
            <span>Reports include all relevant data within the specified date range</span>
          </div>
        </CardContent>
      </Card>
    </div>
  );
} 