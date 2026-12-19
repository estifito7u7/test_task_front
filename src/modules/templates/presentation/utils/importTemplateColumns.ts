import * as XLSX from "xlsx";

const SEPARATORS = [
  ",",
  ".",
  ";",
  ":",
  "|",
  "\\",
  "/",
  " ",
  "\t",
  "\n",
  "\r\n",
  "\n\r",
  " | ",
  " ; ",
  " : ",
  ", ",
  ". ",
  "\t,",
  ",,",
  ";;",
];

export function parseTextColumns(content: string): string[] {
  let bestColumns: string[] = [];
  let bestScore = 0;

  SEPARATORS.forEach((separator) => {
    const split = content
      .split(separator)
      .map((name) => name.trim())
      .filter((name) => name.length > 0);
    const score =
      split.length * (split.every((name) => name.length > 1) ? 2 : 1);
    if (score > bestScore) {
      bestScore = score;
      bestColumns = split;
    }
  });

  const verticalSplit = content
    .split("\n")
    .map((name) => name.trim())
    .filter((name) => name.length > 0);
  if (verticalSplit.length > bestScore) bestColumns = verticalSplit;

  return [...new Set(bestColumns)]
    .map((name) => name.replace(/[^\w\sáéíóúñ]/g, "").trim())
    .filter((name) => name.length > 0 && name.length < 50);
}

export function parseSpreadsheetColumns(data: ArrayBuffer): string[] {
  const workbook = XLSX.read(new Uint8Array(data), {
    type: "array",
    cellDates: true,
    cellNF: false,
  });
  const allColumns: string[] = [];

  workbook.SheetNames.forEach((sheetName) => {
    const worksheet = workbook.Sheets[sheetName];
    const rows: (string | number | boolean | Date | null)[][] =
      XLSX.utils.sheet_to_json(worksheet, {
        header: 1,
        blankrows: false,
        defval: "",
      });
    if (rows.length === 0) return;

    const horizontal = rows[0]
      .map((cell) => String(cell || "").trim())
      .filter((name) => name.length > 0);
    const vertical = rows
      .map((row) => String(row[0] || "").trim())
      .filter((name) => name.length > 0);

    let selected: string[];
    if (horizontal.length > vertical.length && horizontal.length > 1) {
      selected = horizontal;
    } else if (vertical.length > 1) {
      selected = vertical;
    } else {
      return;
    }

    selected.forEach((name) => {
      if (!allColumns.includes(name)) allColumns.push(name);
    });
  });

  return [...new Set(allColumns)]
    .map((name) => name.replace(/[^\w\sáéíóúñ]/g, " ").trim())
    .filter((name) => name.length > 0 && name.length < 50);
}
