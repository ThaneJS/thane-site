/** Stands for a library that is large: a spreadsheet writer, a PDF maker, a chart */
export const toCsv = (rows: Record<string, string | number>[]): string => {
  const cell = (value: string | number) => `"${String(value).replaceAll('"', '""')}"`;
  const lines = rows.map((row) => Object.values(row).map(cell).join(','));
  return [Object.keys(rows[0] ?? {}).join(','), ...lines].join('\n');
};
