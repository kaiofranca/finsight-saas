import fs from 'fs';
import csv from 'csv-parser';
import XLSX from 'xlsx';

/**
 * Lê um arquivo de planilha (.csv, .xlsx, .xls).
 * @param {string} filePath - O caminho do arquivo temporário
 * @param {Object} options - Opções adicionais de parsing
 * @returns {Promise<Array>} Array de objetos parseados
 */
export const parseCsvFile = async (filePath, options = {}) => {
  const fileExt = filePath.toLowerCase().split('.').pop();

  // Se for arquivo de Excel (.xlsx, .xls) ou upload temporário sem extensão específica que seja binário Excel
  if (fileExt === 'xlsx' || fileExt === 'xls' || isExcelFile(filePath)) {
    return parseExcelFile(filePath);
  }

  // Se for CSV padrão
  try {
    const csvRows = await parseStreamCsv(filePath, options);
    if (csvRows && csvRows.length > 0) {
      return csvRows;
    }
    // Se o stream retornou vazio, tenta parsear via XLSX (trata separadores alternativos como ponto-e-vírgula)
    return parseExcelFile(filePath);
  } catch (err) {
    return parseExcelFile(filePath);
  }
};

const isExcelFile = (filePath) => {
  try {
    const buffer = fs.readFileSync(filePath, { encoding: null });
    // Assinaturas de arquivo Excel: PK.. (zip para .xlsx) ou D0 CF 11 E0 (.xls)
    if (buffer.length > 4) {
      if (buffer[0] === 0x50 && buffer[1] === 0x4b) return true; // ZIP / XLSX
      if (buffer[0] === 0xd0 && buffer[1] === 0xcf) return true; // OLE / XLS
    }
  } catch (e) {
    // ignorar erro de leitura rápida
  }
  return false;
};

const parseExcelFile = (filePath) => {
  const workbook = XLSX.readFile(filePath);
  const sheetName = workbook.SheetNames[0];
  const sheet = workbook.Sheets[sheetName];
  const rawRows = XLSX.utils.sheet_to_json(sheet, { header: 1, defval: '' });

  return rawRows.map(row => {
    const obj = {};
    if (Array.isArray(row)) {
      row.forEach((val, idx) => {
        obj[idx.toString()] = val;
      });
    } else if (typeof row === 'object' && row !== null) {
      return row;
    }
    return obj;
  });
};

const parseStreamCsv = (filePath, options) => {
  return new Promise((resolve, reject) => {
    const results = [];
    fs.createReadStream(filePath)
      .pipe(csv(options))
      .on('data', (data) => {
        results.push(data);
      })
      .on('end', () => {
        resolve(results);
      })
      .on('error', (error) => {
        reject(error);
      });
  });
};
