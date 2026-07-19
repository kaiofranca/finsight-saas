import fs from 'fs';
import csv from 'csv-parser';

/**
 * Lê um arquivo CSV de forma transacional usando Streams.
 * Retorna uma Promise que resolve quando o stream terminar, passando as linhas processadas.
 * 
 * NOTA: Esta função carrega as linhas em memória para validação/formatação.
 * Em um cenário de altíssimo volume, as inserções no DB deveriam ocorrer em chunks dentro
 * do evento `data` ou usando pg-copy-streams.
 * Para 10.000 linhas de CSV simples, processar num array e fazer batch insert será extremamente rápido e não esgotará RAM.
 * 
 * @param {string} filePath - O caminho do arquivo temporário
 * @param {Object} options - Opções do csv-parser (ex: separador)
 * @returns {Promise<Array>} Array de objetos parseados
 */
export const parseCsvFile = (filePath, options = {}) => {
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
