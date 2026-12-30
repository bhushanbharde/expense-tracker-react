import { useState } from 'react';
import { generateExpenseReportPDF } from '../../reports/services/pdfReportService';

export function useProfilePdfReport({ expenses, budget, setError }) {
  const [showPdfOptions, setShowPdfOptions] = useState(false);
  const [pdfStartDate, setPdfStartDate] = useState('');
  const [pdfEndDate, setPdfEndDate] = useState('');
  const [pdfIncludeSummary, setPdfIncludeSummary] = useState(true);
  const [pdfIncludeBudget, setPdfIncludeBudget] = useState(true);
  const [pdfIncludeCategories, setPdfIncludeCategories] = useState(true);
  const [pdfIncludeTransactions, setPdfIncludeTransactions] = useState(true);
  const [pdfMessage, setPdfMessage] = useState('');

  function handleFullPdfExport() {
    setError('');
    setPdfMessage('');
    try {
      generateExpenseReportPDF({ expenses: expenses || [], budget: Number(budget) || 0 });
      setPdfMessage('Full PDF report downloaded successfully.');
    } catch (error) {
      setError(error.message || 'Unable to generate PDF report.');
    }
  }

  function handleCustomPdfExport(event) {
    event.preventDefault();
    setError('');
    setPdfMessage('');

    if (!pdfStartDate && !pdfEndDate) {
      setError('Please select at least one date for your custom report.');
      return;
    }
    if (pdfStartDate && pdfEndDate && pdfStartDate > pdfEndDate) {
      setError('Start date cannot be later than end date.');
      return;
    }
    if (!(pdfIncludeSummary || pdfIncludeBudget || pdfIncludeCategories || pdfIncludeTransactions)) {
      setError('Please select at least one report section.');
      return;
    }

    try {
      generateExpenseReportPDF({
        expenses: expenses || [],
        budget: Number(budget) || 0,
        startDate: pdfStartDate,
        endDate: pdfEndDate,
        includeSummary: pdfIncludeSummary,
        includeBudget: pdfIncludeBudget,
        includeCategories: pdfIncludeCategories,
        includeTransactions: pdfIncludeTransactions
      });
      setPdfMessage('Custom PDF report downloaded successfully.');
      setShowPdfOptions(false);
    } catch (error) {
      setError(error.message || 'Unable to generate custom PDF report.');
    }
  }

  return {
    showPdfOptions,
    setShowPdfOptions,
    pdfStartDate,
    setPdfStartDate,
    pdfEndDate,
    setPdfEndDate,
    pdfIncludeSummary,
    setPdfIncludeSummary,
    pdfIncludeBudget,
    setPdfIncludeBudget,
    pdfIncludeCategories,
    setPdfIncludeCategories,
    pdfIncludeTransactions,
    setPdfIncludeTransactions,
    pdfMessage,
    handleFullPdfExport,
    handleCustomPdfExport
  };
}
