import { apiClient } from '../../../shared/lib/api-client';
import { Transaction } from '../../transactions/types';
import { getCurrencyInfo } from '../../../shared/constants/currencies';

function sanitizeCsvValue(value: string): string {
  const safe = value.replace(/\r?\n/g, ' ');
  const needsFormulaGuard = /^[=+\-@\t\r]/.test(safe);
  const guarded = needsFormulaGuard ? `'${safe}` : safe;
  return `"${guarded.replace(/"/g, '""')}"`;
}

export interface ReportFilter {
  period: 'THIS_MONTH' | 'LAST_MONTH' | 'LAST_3_MONTHS' | 'THIS_YEAR' | 'ALL' | 'CUSTOM';
  startDate?: string;
  endDate?: string;
  accountId?: string;
  type?: 'ALL' | 'INCOME' | 'EXPENSE' | 'TRANSFER';
}

export interface PeriodAnalytics {
  totalIncome: number;
  totalExpenses: number;
  totalTransfers: number;
  netSavings: number;
  savingsRate: number; // percentage (0 - 100)
  dailyAverageExpense: number;
  transactionsCount: number;
  highestExpenseTransaction?: Transaction;
  categoryBreakdown: {
    categoryName: string;
    categoryColor: string;
    total: number;
    count: number;
    percentage: number;
  }[];
  paymentMethodBreakdown: {
    method: string;
    label: string;
    total: number;
    count: number;
    percentage: number;
  }[];
  monthlyTrend: {
    monthLabel: string;
    income: number;
    expense: number;
    savings: number;
  }[];
  dailyTrend: {
    date: string;
    dayLabel: string;
    income: number;
    expense: number;
    net: number;
    count: number;
  }[];
  cumulativeTrend: {
    label: string;
    income: number;
    expense: number;
    net: number;
    cumulativeSavings: number;
  }[];
  rule503020: {
    needsAmount: number;
    needsPercentage: number;
    wantsAmount: number;
    wantsPercentage: number;
    savingsAmount: number;
    savingsPercentage: number;
    baseIncome: number;
  };
}

export const reportService = {
  // Resolve dates for standard period presets
  getDateRangeForPeriod(period: ReportFilter['period']): { startDate: string; endDate: string } {
    const now = new Date();
    const year = now.getFullYear();
    const month = now.getMonth();

    const formatDate = (d: Date) => d.toISOString().split('T')[0] || '';

    switch (period) {
      case 'THIS_MONTH': {
        const start = new Date(year, month, 1);
        const end = new Date(year, month + 1, 0);
        return { startDate: formatDate(start), endDate: formatDate(end) };
      }
      case 'LAST_MONTH': {
        const start = new Date(year, month - 1, 1);
        const end = new Date(year, month, 0);
        return { startDate: formatDate(start), endDate: formatDate(end) };
      }
      case 'LAST_3_MONTHS': {
        const start = new Date(year, month - 2, 1);
        const end = new Date(year, month + 1, 0);
        return { startDate: formatDate(start), endDate: formatDate(end) };
      }
      case 'THIS_YEAR': {
        const start = new Date(year, 0, 1);
        const end = new Date(year, 11, 31);
        return { startDate: formatDate(start), endDate: formatDate(end) };
      }
      case 'ALL':
      default:
        return { startDate: '2020-01-01', endDate: '2030-12-31' };
    }
  },

  computeAnalytics(transactions: Transaction[], startDate: string, endDate: string): PeriodAnalytics {
    let totalIncome = 0;
    let totalExpenses = 0;
    let totalTransfers = 0;
    let highestExpenseTx: Transaction | undefined;

    const catMap = new Map<string, { categoryName: string; categoryColor: string; total: number; count: number }>();
    const pmMap = new Map<string, { label: string; total: number; count: number }>();
    const monthMap = new Map<string, { monthLabel: string; income: number; expense: number }>();

    const paymentMethodLabels: Record<string, string> = {
      CASH: 'Efectivo',
      DEBIT_CARD: 'Tarjeta Débito',
      CREDIT_CARD: 'Tarjeta Crédito',
      TRANSFER: 'Transferencia',
      OTHER: 'Otro',
    };

    const dailyMap = new Map<string, { date: string; dayLabel: string; income: number; expense: number; count: number }>();

    for (const tx of transactions) {
      // Daily tracking
      const dateKey = tx.date;
      const dateObj = new Date(tx.date + 'T00:00:00');
      const dayLabel = !isNaN(dateObj.getTime())
        ? dateObj.toLocaleDateString('es-ES', { day: '2-digit', month: 'short' })
        : dateKey;

      const dailyData = dailyMap.get(dateKey) || {
        date: dateKey,
        dayLabel,
        income: 0,
        expense: 0,
        count: 0,
      };
      if (tx.type === 'INCOME') dailyData.income += tx.amount;
      if (tx.type === 'EXPENSE') dailyData.expense += tx.amount;
      dailyData.count += 1;
      dailyMap.set(dateKey, dailyData);

      if (tx.type === 'INCOME') {
        totalIncome += tx.amount;
      } else if (tx.type === 'EXPENSE') {
        totalExpenses += tx.amount;
        if (!highestExpenseTx || tx.amount > highestExpenseTx.amount) {
          highestExpenseTx = tx;
        }

        // Category breakdown for expenses
        const catName = tx.category?.name || 'General';
        const catColor = tx.category?.color || '#16A34A';
        const catData = catMap.get(catName) || {
          categoryName: catName,
          categoryColor: catColor,
          total: 0,
          count: 0,
        };
        catData.total += tx.amount;
        catData.count += 1;
        catMap.set(catName, catData);
      } else if (tx.type === 'TRANSFER') {
        totalTransfers += tx.amount;
      }

      // Payment method breakdown
      const pm = tx.paymentMethod || 'OTHER';
      const pmData = pmMap.get(pm) || {
        label: paymentMethodLabels[pm] || pm,
        total: 0,
        count: 0,
      };
      pmData.total += tx.amount;
      pmData.count += 1;
      pmMap.set(pm, pmData);

      // Monthly trend grouping (YYYY-MM)
      const monthKey = tx.date.substring(0, 7);
      const monthData = monthMap.get(monthKey) || {
        monthLabel: monthKey,
        income: 0,
        expense: 0,
      };
      if (tx.type === 'INCOME') monthData.income += tx.amount;
      if (tx.type === 'EXPENSE') monthData.expense += tx.amount;
      monthMap.set(monthKey, monthData);
    }

    const netSavings = totalIncome - totalExpenses;
    const savingsRate =
      totalIncome > 0 ? Math.max(0, Math.min(100, Math.round((netSavings / totalIncome) * 100))) : 0;

    // Calculate days between start and end
    const d1 = new Date(startDate);
    const d2 = new Date(endDate);
    const dayCount = Math.max(1, Math.round((d2.getTime() - d1.getTime()) / (1000 * 60 * 60 * 24)) + 1);
    const dailyAverageExpense = totalExpenses > 0 ? Math.round((totalExpenses / dayCount) * 100) / 100 : 0;

    // Format category breakdown with percentages
    const categoryBreakdown = Array.from(catMap.values())
      .map((c) => ({
        ...c,
        total: Math.round(c.total * 100) / 100,
        percentage: totalExpenses > 0 ? Math.round((c.total / totalExpenses) * 100) : 0,
      }))
      .sort((a, b) => b.total - a.total);

    // Format payment method breakdown with percentages
    const totalTransactionsAmount = totalIncome + totalExpenses + totalTransfers;
    const paymentMethodBreakdown = Array.from(pmMap.entries())
      .map(([method, p]) => ({
        method,
        label: p.label,
        total: Math.round(p.total * 100) / 100,
        count: p.count,
        percentage: totalTransactionsAmount > 0 ? Math.round((p.total / totalTransactionsAmount) * 100) : 0,
      }))
      .sort((a, b) => b.total - a.total);

    // Format monthly trend sorted chronologically
    const monthlyTrend = Array.from(monthMap.values())
      .map((m) => ({
        monthLabel: m.monthLabel,
        income: Math.round(m.income * 100) / 100,
        expense: Math.round(m.expense * 100) / 100,
        savings: Math.round((m.income - m.expense) * 100) / 100,
      }))
      .sort((a, b) => a.monthLabel.localeCompare(b.monthLabel));

    // Format daily trend sorted chronologically
    const dailyTrend = Array.from(dailyMap.values())
      .map((d) => ({
        date: d.date,
        dayLabel: d.dayLabel,
        income: Math.round(d.income * 100) / 100,
        expense: Math.round(d.expense * 100) / 100,
        net: Math.round((d.income - d.expense) * 100) / 100,
        count: d.count,
      }))
      .sort((a, b) => a.date.localeCompare(b.date));

    // Cumulative trend
    let runningCumulative = 0;
    const trendSource = monthlyTrend.length > 1
      ? monthlyTrend.map((m) => ({
          label: m.monthLabel,
          income: m.income,
          expense: m.expense,
          net: m.savings,
        }))
      : dailyTrend.map((d) => ({
          label: d.dayLabel,
          income: d.income,
          expense: d.expense,
          net: d.net,
        }));

    const cumulativeTrend = trendSource.map((pt) => {
      runningCumulative += pt.net;
      return {
        label: pt.label,
        income: pt.income,
        expense: pt.expense,
        net: pt.net,
        cumulativeSavings: Math.round(runningCumulative * 100) / 100,
      };
    });

    // 50/30/20 Rule Analysis
    const needsRegex = /aliment|comid|supermerc|viviend|renta|alquiler|hogar|servicio|luz|agua|gas|internet|electric|salud|medic|farmac|transport|gasolin|combustibl|educac|colegio|impuesto|seguro/i;
    let needsAmount = 0;
    for (const cat of categoryBreakdown) {
      if (needsRegex.test(cat.categoryName)) {
        needsAmount += cat.total;
      }
    }
    const wantsAmount = Math.max(0, totalExpenses - needsAmount);
    const savingsAmount = Math.max(0, netSavings);
    const baseIncome = totalIncome > 0 ? totalIncome : (totalExpenses > 0 ? totalExpenses : 1);

    const rule503020 = {
      needsAmount: Math.round(needsAmount * 100) / 100,
      needsPercentage: Math.min(100, Math.round((needsAmount / baseIncome) * 100)),
      wantsAmount: Math.round(wantsAmount * 100) / 100,
      wantsPercentage: Math.min(100, Math.round((wantsAmount / baseIncome) * 100)),
      savingsAmount: Math.round(savingsAmount * 100) / 100,
      savingsPercentage: Math.min(100, Math.round((savingsAmount / baseIncome) * 100)),
      baseIncome: Math.round(baseIncome * 100) / 100,
    };

    return {
      totalIncome: Math.round(totalIncome * 100) / 100,
      totalExpenses: Math.round(totalExpenses * 100) / 100,
      totalTransfers: Math.round(totalTransfers * 100) / 100,
      netSavings: Math.round(netSavings * 100) / 100,
      savingsRate,
      dailyAverageExpense,
      transactionsCount: transactions.length,
      highestExpenseTransaction: highestExpenseTx,
      categoryBreakdown,
      paymentMethodBreakdown,
      monthlyTrend,
      dailyTrend,
      cumulativeTrend,
      rule503020,
    };
  },

  // Export structured CSV compatible with Microsoft Excel and Google Sheets
  exportToCSV(transactions: Transaction[], fileNamePrefix = 'reporte_financiero'): void {
    const headers = [
      'Fecha',
      'Descripción',
      'Tipo',
      'Categoría',
      'Monto',
      'Moneda',
      'Cuenta Origen',
      'Cuenta Destino',
      'Método de Pago',
      'Notas',
    ];

    const typeLabels: Record<string, string> = {
      INCOME: 'Ingreso',
      EXPENSE: 'Gasto',
      TRANSFER: 'Transferencia',
    };

    const paymentMethodLabels: Record<string, string> = {
      CASH: 'Efectivo',
      DEBIT_CARD: 'Tarjeta de Débito',
      CREDIT_CARD: 'Tarjeta de Crédito',
      TRANSFER: 'Transferencia',
      OTHER: 'Otro',
    };

    const rows = transactions.map((t) => [
      sanitizeCsvValue(t.date || ''),
      sanitizeCsvValue(t.description || ''),
      sanitizeCsvValue(typeLabels[t.type] || t.type),
      sanitizeCsvValue(t.category?.name || 'General'),
      t.amount.toFixed(2),
      sanitizeCsvValue(t.account?.currency || 'USD'),
      sanitizeCsvValue(t.account?.name || 'Cuenta'),
      sanitizeCsvValue(t.destinationAccount?.name || ''),
      sanitizeCsvValue(paymentMethodLabels[t.paymentMethod || 'OTHER'] || t.paymentMethod || ''),
      sanitizeCsvValue(t.notes || ''),
    ]);

    // Use semicolon as delimiter for Excel compatibility in Spanish locales
    const csvContent =
      '\uFEFF' +
      [headers.join(';'), ...rows.map((r) => r.join(';'))].join('\r\n');

    const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    const todayStr = new Date().toISOString().split('T')[0];

    link.setAttribute('href', url);
    link.setAttribute('download', `${fileNamePrefix}_caudal_${todayStr}.csv`);
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    URL.revokeObjectURL(url);
  },

  // Export structured PDF with executive design and auto-download
  async exportToPDF(
    transactions: Transaction[],
    analytics: PeriodAnalytics,
    user: { name?: string; email?: string } | null,
    startDate: string,
    endDate: string,
    fileNamePrefix = 'reporte_financiero',
    currencyCode = 'USD'
  ): Promise<void> {
    const [{ default: jsPDF }, { default: autoTable }] = await Promise.all([
      import('jspdf'),
      import('jspdf-autotable'),
    ]);

    const curr = getCurrencyInfo(currencyCode);
    const sym = curr.symbol;

    const doc = new jsPDF({
      orientation: 'portrait',
      unit: 'mm',
      format: 'a4',
    });

    const primaryColor = [17, 24, 28]; // #11181C Obsidian
    const limeColor = [163, 247, 50]; // #A3F732 Electric Lime
    const darkColor = [17, 24, 28]; // #11181C
    const grayColor = [104, 112, 118]; // #687076

    // Header Accent Bar
    doc.setFillColor(primaryColor[0], primaryColor[1], primaryColor[2]);
    doc.rect(0, 0, 210, 6, 'F');
    doc.setFillColor(limeColor[0], limeColor[1], limeColor[2]);
    doc.rect(0, 6, 210, 2, 'F');

    // Header Title
    doc.setFont('helvetica', 'bold');
    doc.setFontSize(20);
    doc.setTextColor(darkColor[0], darkColor[1], darkColor[2]);
    doc.text('Caudal', 14, 20);

    doc.setFont('helvetica', 'normal');
    doc.setFontSize(9.5);
    doc.setTextColor(grayColor[0], grayColor[1], grayColor[2]);
    doc.text('Informe Financiero & Análisis Contable', 14, 26);

    // Meta details on the right
    doc.setFontSize(8);
    doc.text(`Fecha de Emisión: ${new Date().toLocaleDateString('es-ES')}`, 196, 18, { align: 'right' });
    doc.text(`Periodo: ${startDate} al ${endDate}`, 196, 23, { align: 'right' });
    doc.text(`Usuario: ${user?.name || 'Usuario'} (${user?.email || 'N/A'})`, 196, 28, { align: 'right' });

    // Decorative line
    doc.setDrawColor(234, 237, 235);
    doc.setLineWidth(0.4);
    doc.line(14, 32, 196, 32);

    // KPI Summary Section
    doc.setFont('helvetica', 'bold');
    doc.setFontSize(10.5);
    doc.setTextColor(darkColor[0], darkColor[1], darkColor[2]);
    doc.text('Resumen Ejecutivo del Periodo', 14, 39);

    autoTable(doc, {
      startY: 42,
      head: [['Total Ingresos', 'Total Gastos', 'Ahorro Neto', 'Tasa Ahorro', 'Gasto Prom. Diario']],
      body: [[
        `+${sym} ${analytics.totalIncome.toFixed(2)}`,
        `-${sym} ${analytics.totalExpenses.toFixed(2)}`,
        `${sym} ${analytics.netSavings.toFixed(2)}`,
        `${analytics.savingsRate}%`,
        `${sym} ${analytics.dailyAverageExpense.toFixed(2)}`,
      ]],
      theme: 'grid',
      headStyles: {
        fillColor: [246, 248, 247],
        textColor: [17, 24, 28],
        fontStyle: 'bold',
        fontSize: 8,
        halign: 'center',
      },
      bodyStyles: {
        textColor: [17, 24, 28],
        fontSize: 8.5,
        fontStyle: 'bold',
        halign: 'center',
      },
      margin: { left: 14, right: 14 },
    });

    let currentY = (doc as any).lastAutoTable.finalY + 7;

    // Category Breakdown (if any)
    if (analytics.categoryBreakdown.length > 0) {
      doc.setFont('helvetica', 'bold');
      doc.setFontSize(10);
      doc.setTextColor(darkColor[0], darkColor[1], darkColor[2]);
      doc.text('Distribución de Gastos por Categoría', 14, currentY);

      const catRows = analytics.categoryBreakdown.slice(0, 8).map((c) => [
        c.categoryName,
        c.count.toString(),
        `${sym} ${c.total.toFixed(2)}`,
        `${c.percentage}%`,
      ]);

      autoTable(doc, {
        startY: currentY + 3,
        head: [['Categoría', 'N° Movimientos', 'Monto Total', 'Porcentaje']],
        body: catRows,
        theme: 'striped',
        headStyles: {
          fillColor: [17, 24, 28],
          textColor: [163, 247, 50],
          fontStyle: 'bold',
          fontSize: 7.5,
        },
        bodyStyles: {
          fontSize: 7.5,
          textColor: [51, 65, 85],
        },
        columnStyles: {
          1: { halign: 'center' },
          2: { halign: 'right', fontStyle: 'bold' },
          3: { halign: 'right' },
        },
        margin: { left: 14, right: 14 },
      });

      currentY = (doc as any).lastAutoTable.finalY + 7;
    }

    // 50/30/20 Budget Methodology Table
    doc.setFont('helvetica', 'bold');
    doc.setFontSize(10);
    doc.setTextColor(darkColor[0], darkColor[1], darkColor[2]);
    doc.text('Evaluación Metodológica 50/30/20', 14, currentY);

    autoTable(doc, {
      startY: currentY + 3,
      head: [['Pilar Financiero', 'Meta Sugerida', 'Monto Real', 'Porcentaje Real', 'Estado']],
      body: [
        [
          'Necesidades Básicas (Vivienda, Servicios, Comida)',
          '50%',
          `${sym} ${analytics.rule503020.needsAmount.toFixed(2)}`,
          `${analytics.rule503020.needsPercentage}%`,
          analytics.rule503020.needsPercentage <= 50 ? 'Óptimo' : 'Superado',
        ],
        [
          'Deseos & Estilo de Vida (Ocio, Compras)',
          '30%',
          `${sym} ${analytics.rule503020.wantsAmount.toFixed(2)}`,
          `${analytics.rule503020.wantsPercentage}%`,
          analytics.rule503020.wantsPercentage <= 30 ? 'Controlado' : 'Excedido',
        ],
        [
          'Ahorro & Inversión (Superávit, Fondos)',
          '20%',
          `${sym} ${analytics.rule503020.savingsAmount.toFixed(2)}`,
          `${analytics.rule503020.savingsPercentage}%`,
          analytics.rule503020.savingsPercentage >= 20 ? 'Excelente' : 'A Mejorar',
        ],
      ],
      theme: 'grid',
      headStyles: {
        fillColor: [30, 41, 59],
        textColor: [255, 255, 255],
        fontStyle: 'bold',
        fontSize: 7.5,
      },
      bodyStyles: {
        fontSize: 7.5,
        textColor: [51, 65, 85],
      },
      columnStyles: {
        1: { halign: 'center' },
        2: { halign: 'right', fontStyle: 'bold' },
        3: { halign: 'center' },
        4: { halign: 'center', fontStyle: 'bold' },
      },
      margin: { left: 14, right: 14 },
    });

    currentY = (doc as any).lastAutoTable.finalY + 7;

    // Detailed Transactions Ledger
    doc.setFont('helvetica', 'bold');
    doc.setFontSize(10);
    doc.setTextColor(darkColor[0], darkColor[1], darkColor[2]);
    doc.text(`Libro Diario de Movimientos (${transactions.length} registros)`, 14, currentY);

    const typeLabels: Record<string, string> = {
      INCOME: 'Ingreso',
      EXPENSE: 'Gasto',
      TRANSFER: 'Transferencia',
    };

    const tableRows = transactions.map((t) => [
      t.date,
      t.description || '',
      typeLabels[t.type] || t.type,
      t.category?.name || 'General',
      t.account?.name || 'Cuenta',
      `${t.type === 'INCOME' ? '+' : t.type === 'TRANSFER' ? '⇄ ' : '-'} ${t.account?.currency ? getCurrencyInfo(t.account.currency).symbol : sym} ${t.amount.toFixed(2)}`,
    ]);

    autoTable(doc, {
      startY: currentY + 3,
      head: [['Fecha', 'Descripción', 'Tipo', 'Categoría', 'Cuenta', 'Monto']],
      body: tableRows,
      theme: 'striped',
      headStyles: {
        fillColor: [30, 41, 59],
        textColor: [255, 255, 255],
        fontStyle: 'bold',
        fontSize: 7.5,
      },
      bodyStyles: {
        fontSize: 7,
        textColor: [51, 65, 85],
      },
      columnStyles: {
        0: { cellWidth: 22 },
        2: { cellWidth: 24 },
        3: { cellWidth: 32 },
        4: { cellWidth: 28 },
        5: { halign: 'right', fontStyle: 'bold', cellWidth: 26 },
      },
      margin: { left: 14, right: 14 },
      didDrawPage: (data) => {
        const pageCount = (doc as any).internal.getNumberOfPages();
        doc.setFontSize(7.5);
        doc.setTextColor(148, 163, 184);
        doc.text(
          `Caudal © ${new Date().getFullYear()} • Documento Contable de Uso Personal • Página ${data.pageNumber} de ${pageCount}`,
          105,
          290,
          { align: 'center' }
        );
      },
    });

    const todayStr = new Date().toISOString().split('T')[0];
    doc.save(`${fileNamePrefix}_${todayStr}.pdf`);
  },

  // Trigger printer / PDF export dialog fallback
  printReport(): void {
    window.print();
  },
};
