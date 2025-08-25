import { usePlatformAuth } from '@/hooks/authentication/usePlatformAuth';

interface ExportOptions {
  format: 'csv' | 'pdf' | 'excel';
  dateRange?: {
    start: string;
    end: string;
  };
  filters?: Record<string, any>;
}

interface ExportData {
  tenants?: boolean;
  payments?: boolean;
  subscriptions?: boolean;
  analytics?: boolean;
  revenue?: boolean;
  activity?: boolean;
}

export const usePlatformExport = () => {
  const { getAuthHeaders } = usePlatformAuth();

  const exportData = async (
    dataTypes: ExportData,
    options: ExportOptions
  ): Promise<Blob> => {
    const headers = getAuthHeaders();
    
    const response = await fetch('/api/platform/export/', {
      method: 'POST',
      headers: {
        ...headers,
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        data_types: dataTypes,
        format: options.format,
        date_range: options.dateRange,
        filters: options.filters,
      }),
    });

    if (!response.ok) {
      throw new Error('Export failed');
    }

    return response.blob();
  };

  const downloadReport = async (
    dataTypes: ExportData,
    options: ExportOptions,
    filename?: string
  ) => {
    try {
      const blob = await exportData(dataTypes, options);
      const url = window.URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = filename || `platform-report-${new Date().toISOString().split('T')[0]}.${options.format}`;
      document.body.appendChild(a);
      a.click();
      window.URL.revokeObjectURL(url);
      document.body.removeChild(a);
    } catch (error) {
      console.error('Download failed:', error);
      throw error;
    }
  };

  const generateTenantReport = async (options: ExportOptions) => {
    return downloadReport(
      { tenants: true },
      options,
      `tenants-report-${new Date().toISOString().split('T')[0]}.${options.format}`
    );
  };

  const generatePaymentReport = async (options: ExportOptions) => {
    return downloadReport(
      { payments: true },
      options,
      `payments-report-${new Date().toISOString().split('T')[0]}.${options.format}`
    );
  };

  const generateRevenueReport = async (options: ExportOptions) => {
    return downloadReport(
      { revenue: true, analytics: true },
      options,
      `revenue-report-${new Date().toISOString().split('T')[0]}.${options.format}`
    );
  };

  const generateActivityReport = async (options: ExportOptions) => {
    return downloadReport(
      { activity: true },
      options,
      `activity-report-${new Date().toISOString().split('T')[0]}.${options.format}`
    );
  };

  const generateComprehensiveReport = async (options: ExportOptions) => {
    return downloadReport(
      { tenants: true, payments: true, subscriptions: true, analytics: true, revenue: true, activity: true },
      options,
      `comprehensive-report-${new Date().toISOString().split('T')[0]}.${options.format}`
    );
  };

  return {
    exportData,
    downloadReport,
    generateTenantReport,
    generatePaymentReport,
    generateRevenueReport,
    generateActivityReport,
    generateComprehensiveReport,
  };
}; 