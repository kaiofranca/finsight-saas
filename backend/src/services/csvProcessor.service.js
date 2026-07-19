import fs from 'fs';
import { parseCsvFile } from '../utils/csvParser.js';
import { insertTransactionsBatch } from '../repositories/transaction.repository.js';
import { updateStatementStatus } from '../repositories/statement.repository.js';

export const processCashFlowAsync = async (statementId, userId, filePath) => {
    try {
        const rawRows = await parseCsvFile(filePath, { headers: false });
        
        const transactionsToInsert = [];
        let rowsRejected = 0;
        let headerMap = null;
        
        for (const row of rawRows) {
            // Se ainda não achou a linha de cabeçalho, procura por ela
            if (!headerMap) {
                const tempMap = {};
                let score = 0; // Quantas colunas importantes achamos
                
                for (const [key, value] of Object.entries(row)) {
                    if (!value) continue;
                    const valStr = value.toString().toUpperCase().trim();
                    
                    if (valStr.includes('DATA')) { tempMap.date = key; score++; }
                    else if (valStr.includes('HISTÓRICO') || valStr.includes('HISTORICO') || valStr.includes('FORNECEDOR') || valStr.includes('DESCRIÇÃO')) { 
                        if (!tempMap.desc) { tempMap.desc = key; score++; }
                    }
                    else if (valStr.includes('CRÉDITO') || valStr.includes('CREDITO') || valStr.includes('ENTRADA')) { tempMap.credit = key; score++; }
                    else if (valStr.includes('DÉBITO') || valStr.includes('DEBITO') || valStr.includes('SAÍDA') || valStr.includes('SAIDA')) { tempMap.debit = key; score++; }
                }
                
                // Se achou Data e pelo menos uma coluna de Valor (Crédito ou Débito), assume que achou o cabeçalho
                if (tempMap.date && (tempMap.credit || tempMap.debit)) {
                    headerMap = tempMap;
                }
                continue; // Pula a linha que contém o cabeçalho
            }

            // A partir daqui, usamos o mapeamento dinâmico para extrair os dados
            const rawDate = row[headerMap.date];
            const rawDesc = headerMap.desc ? row[headerMap.desc] : ''; 
            const rawCredit = headerMap.credit ? row[headerMap.credit] : null;
            const rawDebit = headerMap.debit ? row[headerMap.debit] : null;
            
            // Pula linhas vazias
            if (!rawDate || rawDate === '-') {
                continue;
            }
            
            const creditVal = parseFloat((rawCredit || '0').toString().replace(',', '.').replace(/[^\d.-]/g, ''));
            const debitVal = parseFloat((rawDebit || '0').toString().replace(',', '.').replace(/[^\d.-]/g, ''));
            
            const hasAmount = !isNaN(creditVal) || !isNaN(debitVal);
            const isAmountZero = creditVal === 0 && debitVal === 0;
            
            if (hasAmount && !isAmountZero) {
                const type = debitVal > 0 ? 'expense' : 'income';
                const amount = debitVal > 0 ? debitVal : creditVal;
                
                transactionsToInsert.push({
                    user_id: userId,
                    statement_id: statementId,
                    transaction_date: new Date(rawDate),
                    description: rawDesc ? rawDesc.substring(0, 255) : 'Sem descrição',
                    amount: amount,
                    type: type
                });
            } else {
                rowsRejected++;
            }
        }
        
        // Se após ler tudo não encontrou cabeçalho válido, falha o processamento
        if (!headerMap) {
            throw new Error('Não foi possível identificar as colunas (Data, Histórico, Crédito, Débito) na planilha.');
        }

        if (transactionsToInsert.length > 0) {
            await insertTransactionsBatch(transactionsToInsert);
        }
        
        await updateStatementStatus(statementId, 'completed');
        fs.unlinkSync(filePath);
        
        console.log(`Processamento concluído. ${transactionsToInsert.length} inseridas, ${rowsRejected} rejeitadas.`);
        
    } catch (error) {
        console.error('Erro processando arquivo CSV:', error);
        await updateStatementStatus(statementId, 'failed', error.message);
    }
};
