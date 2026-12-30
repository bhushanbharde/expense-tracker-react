
import { jsPDF } from 'jspdf';
import autoTable from 'jspdf-autotable';

const CURRENCY_FORMATTER = new Intl.NumberFormat('en-IN', {
    style: 'currency',
    currency: 'INR',
    maximumFractionDigits: 2
});

// function formatCurrency(amount) {
//   return CURRENCY_FORMATTER.format(Number(amount) || 0);
// }

function formatCurrency(amount) {
  const number = Number(amount) || 0;
  const [integer, decimal] = number.toFixed(2).split('.');

  const formattedInteger = integer.replace(/\B(?=(\d{3})+(?!\d))/g, ',');

  return `${formattedInteger}.${decimal}`;
}

function formatDate(dateString) {
    if (!dateString) return '—';

    const date = new Date(`${dateString}T00:00:00`);

    if (Number.isNaN(date.getTime())) return dateString;

    return new Intl.DateTimeFormat('en-IN', {
        day: '2-digit',
        month: 'short',
        year: 'numeric'
    }).format(date);
}

function getFilteredExpenses(expenses, startDate, endDate) {
    return (Array.isArray(expenses) ? expenses : [])
        .filter((expense) => {
            if (!expense || !Number.isFinite(Number(expense.amount))) {
                return false;
            }

            if (startDate && expense.date < startDate) return false;
            if (endDate && expense.date > endDate) return false;

            return true;
        })
        .sort((a, b) => b.date.localeCompare(a.date));
}

function getCategorySummary(expenses) {
    const totals = new Map();

    expenses.forEach((expense) => {
        const category = expense.category || 'Other';
        const current = totals.get(category) || {
            name: category,
            amount: 0,
            count: 0
        };

        current.amount += Number(expense.amount);
        current.count += 1;

        totals.set(category, current);
    });

    const totalSpent = expenses.reduce(
        (sum, expense) => sum + Number(expense.amount),
        0
    );

    return [...totals.values()]
        .map((item) => ({
            ...item,
            percentage: totalSpent > 0
                ? (item.amount / totalSpent) * 100
                : 0
        }))
        .sort((a, b) => b.amount - a.amount);
}

function addPageFooters(doc) {
    const pageCount = doc.internal.getNumberOfPages();

    for (let page = 1; page <= pageCount; page += 1) {
        doc.setPage(page);
        doc.setFontSize(8);
        doc.setTextColor(120, 120, 120);

        doc.text(
            `Expense Tracker | Page ${page} of ${pageCount}`,
            14,
            doc.internal.pageSize.height - 8
        );
    }
}

export function generateExpenseReportPDF({
    expenses = [],
    budget = 0,
    startDate = '',
    endDate = '',
    includeSummary = true,
    includeBudget = true,
    includeCategories = true,
    includeTransactions = true
}) {
    if (startDate && endDate && startDate > endDate) {
        throw new Error('Start date cannot be after end date.');
    }

    const filteredExpenses = getFilteredExpenses(
        expenses,
        startDate,
        endDate
    );

    const totalSpent = filteredExpenses.reduce(
        (sum, expense) => sum + Number(expense.amount),
        0
    );

    const transactionCount = filteredExpenses.length;

    const averageExpense = transactionCount > 0
        ? totalSpent / transactionCount
        : 0;

    const categorySummary = getCategorySummary(filteredExpenses);

    const doc = new jsPDF();

    const reportTitle = startDate || endDate
        ? 'Custom Expense Report'
        : 'Full Expense Report';

    const generatedAt = new Date().toLocaleString('en-IN');

    doc.setProperties({
        title: reportTitle,
        subject: 'Expense Tracker Financial Report',
        author: 'Expense Tracker',
        creator: 'Expense Tracker'
    });

    // Report heading
    doc.setFont('helvetica', 'bold');
    doc.setFontSize(20);
    doc.setTextColor(20, 20, 50);
    doc.text('Expense Tracker', 14, 20);

    doc.setFontSize(13);
    doc.setTextColor(91, 76, 245);
    doc.text(reportTitle, 14, 29);

    doc.setFont('helvetica', 'normal');
    doc.setFontSize(9);
    doc.setTextColor(100, 100, 120);

    const dateRange = startDate || endDate
        ? `${startDate ? formatDate(startDate) : 'Beginning'} to ${endDate ? formatDate(endDate) : 'Present'
        }`
        : 'All recorded transactions';

    doc.text(`Period: ${dateRange}`, 14, 37);
    doc.text(`Generated: ${generatedAt}`, 14, 43);

    let currentY = 53;

    // Spending summary
    if (includeSummary) {
        doc.setFont('helvetica', 'bold');
        doc.setFontSize(12);
        doc.setTextColor(20, 20, 50);
        doc.text('Spending Summary', 14, currentY);

        autoTable(doc, {
            startY: currentY + 4,
            theme: 'grid',
            head: [['Metric', 'Value']],
            body: [
                ['Total expenses', formatCurrency(totalSpent)],
                ['Number of transactions', String(transactionCount)],
                ['Average expense', formatCurrency(averageExpense)]
            ],
            styles: {
                font: 'helvetica',
                fontSize: 9,
                cellPadding: 3
            },
            headStyles: {
                fillColor: [91, 76, 245],
                textColor: [255, 255, 255]
            },
            margin: { left: 14, right: 14 }
        });

        currentY = doc.lastAutoTable.finalY + 12;
    }

    // Budget information
    if (includeBudget) {
        doc.setFont('helvetica', 'bold');
        doc.setFontSize(12);
        doc.setTextColor(20, 20, 50);
        doc.text('Budget Information', 14, currentY);

        autoTable(doc, {
            startY: currentY + 4,
            theme: 'grid',
            head: [['Metric', 'Value']],
            body: [
                ['Configured monthly budget', formatCurrency(budget)],
                ['Total expenses in report', formatCurrency(totalSpent)]
            ],
            styles: {
                font: 'helvetica',
                fontSize: 9,
                cellPadding: 3
            },
            headStyles: {
                fillColor: [91, 76, 245],
                textColor: [255, 255, 255]
            },
            margin: { left: 14, right: 14 }
        });

        currentY = doc.lastAutoTable.finalY + 12;
    }

    // Category breakdown
    if (includeCategories) {
        if (currentY > 235) {
            doc.addPage();
            currentY = 20;
        }

        doc.setFont('helvetica', 'bold');
        doc.setFontSize(12);
        doc.setTextColor(20, 20, 50);
        doc.text('Category-wise Spending', 14, currentY);

        autoTable(doc, {
            startY: currentY + 4,
            theme: 'striped',
            head: [['Category', 'Transactions', 'Amount', 'Share']],
            body: categorySummary.length > 0
                ? categorySummary.map((item) => [
                    item.name,
                    String(item.count),
                    formatCurrency(item.amount),
                    `${item.percentage.toFixed(1)}%`
                ])
                : [['No expenses found', '0', formatCurrency(0), '0%']],
            styles: {
                font: 'helvetica',
                fontSize: 8,
                cellPadding: 3
            },
            headStyles: {
                fillColor: [91, 76, 245],
                textColor: [255, 255, 255]
            },
            margin: { left: 14, right: 14 }
        });

        currentY = doc.lastAutoTable.finalY + 12;
    }

    // Transaction details
    if (includeTransactions) {
        if (currentY > 225) {
            doc.addPage();
            currentY = 20;
        }

        doc.setFont('helvetica', 'bold');
        doc.setFontSize(12);
        doc.setTextColor(20, 20, 50);
        doc.text('Transaction Details', 14, currentY);

        autoTable(doc, {
            startY: currentY + 4,
            theme: 'striped',
            head: [['Date', 'Category', 'Description', 'Amount']],
            body: filteredExpenses.length > 0
                ? filteredExpenses.map((expense) => [
                    formatDate(expense.date),
                    expense.category || 'Other',
                    expense.note || '—',
                    formatCurrency(expense.amount)
                ])
                : [['—', '—', 'No expenses found', formatCurrency(0)]],
            styles: {
                font: 'helvetica',
                fontStyle: 'normal',
                fontSize: 9,
                cellPadding: 5,
                overflow: 'linebreak',
                valign: 'middle',
            },
            headStyles: {
                fillColor: [91, 76, 245],
                textColor: [255, 255, 255]
            },
            columnStyles: {
                0: { cellWidth: 27 },
                1: { cellWidth: 35 },
                2: { cellWidth: 'auto' },
                3: { halign: 'right' }
            },
            margin: { left: 14, right: 14 }
        });

        doc.setFont('helvetica', 'normal');
        doc.setCharSpace(0);
    }

    addPageFooters(doc);

    const filenameDate = new Date().toISOString().slice(0, 10);
    const filename = `expense-report-${filenameDate}.pdf`;

    doc.save(filename);
}