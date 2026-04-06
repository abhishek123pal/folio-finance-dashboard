export function useExport() {
  const download = (filename, content, mimeType) => {
    const blob = new Blob([content], { type: mimeType });
    const url  = URL.createObjectURL(blob);
    const a    = document.createElement('a');
    a.href     = url;
    a.download = filename;
    a.click();
    URL.revokeObjectURL(url);
  };

  const exportCSV = (transactions) => {
    if (!transactions.length) return false;
    const header = 'Date,Description,Category,Type,Amount\n';
    const rows   = transactions
      .map(t => `${t.date},"${t.desc}",${t.cat},${t.type},${t.amount}`)
      .join('\n');
    download('folio_transactions.csv', header + rows, 'text/csv;charset=utf-8;');
    return true;
  };

  const exportJSON = (transactions) => {
    if (!transactions.length) return false;
    download(
      'folio_transactions.json',
      JSON.stringify(transactions, null, 2),
      'application/json'
    );
    return true;
  };

  return { exportCSV, exportJSON };
}
