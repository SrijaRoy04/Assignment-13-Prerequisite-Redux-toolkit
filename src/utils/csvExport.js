/**
 * Safe CSV export helper with proper RFC 4180 escaping.
 */

export function escapeCsvCell(value) {
  if (value === null || value === undefined) return '';
  const str = String(value);
  if (str.includes('"') || str.includes(',') || str.includes('\n') || str.includes('\r')) {
    return `"${str.replace(/"/g, '""')}"`;
  }
  return str;
}

export function buildCsvContent(headers, rows) {
  const headerLine = headers.map((h) => escapeCsvCell(h.label)).join(',');
  const dataLines = rows.map((row) =>
    headers
      .map((h) => {
        const raw = typeof h.accessor === 'function' ? h.accessor(row) : row[h.key];
        return escapeCsvCell(raw);
      })
      .join(',')
  );
  // Prepend UTF-8 BOM for clean Excel opening
  return '\uFEFF' + [headerLine, ...dataLines].join('\r\n');
}

export function sanitizeFilename(name) {
  return String(name || 'export')
    .trim()
    .replace(/[^a-zA-Z0-9_-]+/g, '_')
    .replace(/_+/g, '_')
    .replace(/^_|_$/g, '');
}

export function exportToCsv({ filename, headers, rows }) {
  const csv = buildCsvContent(headers, rows);
  const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
  const url = URL.createObjectURL(blob);
  const cleanName = sanitizeFilename(filename).replace(/\.csv$/i, '') || 'export';
  const link = document.createElement('a');
  link.href = url;
  link.setAttribute('download', `${cleanName}.csv`);
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
  URL.revokeObjectURL(url);
  return `${cleanName}.csv`;
}
