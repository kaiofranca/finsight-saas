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
        
        console.log(`Processamento de Fluxo concluído. ${transactionsToInsert.length} inseridas, ${rowsRejected} rejeitadas.`);
        
    } catch (error) {
        console.error('Erro processando arquivo CSV:', error);
        await updateStatementStatus(statementId, 'failed', error.message);
    }
};

export const processBillingAsync = async (statementId, userId, filePath) => {
    try {
        const rawRows = await parseCsvFile(filePath, { headers: false });
        
        const reportsToInsert = [];
        let rowsRejected = 0;
        let headerMap = null;
        
        for (const row of rawRows) {
            if (!headerMap) {
                const tempMap = {};
                let score = 0;
                
                for (const [key, value] of Object.entries(row)) {
                    if (!value) continue;
                    const valStr = value.toString().toUpperCase().trim();
                    
                    if (valStr.includes('MÊS') || valStr.includes('MES')) { tempMap.month = key; score++; }
                    else if (valStr === 'TOTAL NOTAS') { tempMap.total = key; score++; }
                    else if (valStr === 'TOTAL ELIMINADAS') { tempMap.eliminated = key; score++; }
                    else if (valStr === 'NOTAS ACERTADAS') { tempMap.success = key; score++; }
                }
                
                if (tempMap.month && tempMap.total && tempMap.success) {
                    headerMap = tempMap;
                }
                continue;
            }

            const rawMonth = row[headerMap.month];
            const rawTotal = row[headerMap.total];
            const rawElim = headerMap.eliminated ? row[headerMap.eliminated] : 0;
            const rawSuccess = row[headerMap.success];
            
            if (!rawMonth || rawMonth.toUpperCase() === 'STATUS' || rawMonth === 'NaN') {
                continue;
            }
            
            const totalVal = parseInt(rawTotal || 0, 10);
            const elimVal = parseInt(rawElim || 0, 10);
            const successVal = parseInt(rawSuccess || 0, 10);
            
            if (!isNaN(totalVal) && totalVal > 0) {
                reportsToInsert.push({
                    user_id: userId,
                    statement_id: statementId,
                    month_reference: rawMonth.substring(0, 50),
                    total_notes: totalVal,
                    eliminated_notes: elimVal,
                    success_notes: successVal
                });
            } else {
                rowsRejected++;
            }
        }
        
        if (!headerMap) {
            throw new Error('Não foi possível identificar as colunas (Mês, Total Notas, Notas Acertadas) na planilha de Faturamento.');
        }

        if (reportsToInsert.length > 0) {
            const { insertBillingReportsBatch } = await import('../repositories/billing.repository.js');
            await insertBillingReportsBatch(reportsToInsert);
        }
        
        await updateStatementStatus(statementId, 'completed');
        fs.unlinkSync(filePath);
        
        console.log(`Processamento de Faturamento concluído. ${reportsToInsert.length} inseridas, ${rowsRejected} rejeitadas.`);
        
    } catch (error) {
        console.error('Erro processando arquivo CSV (Faturamento):', error);
        await updateStatementStatus(statementId, 'failed', error.message);
    }
};
