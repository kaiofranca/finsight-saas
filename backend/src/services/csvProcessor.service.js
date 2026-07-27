import fs from 'fs';
import { parseCsvFile } from '../utils/csvParser.js';
import { insertTransactionsBatch } from '../repositories/transaction.repository.js';
import { updateStatementStatus } from '../repositories/statement.repository.js';

const parseDateValue = (val) => {
    if (!val) return null;
    
    // Se for número serial do Excel (ex: 46206)
    if (typeof val === 'number') {
        return new Date(Math.round((val - 25569) * 86400 * 1000));
    }
    
    const str = val.toString().trim();
    if (!str || str === '-') return null;

    // Se for data no formato brasileiro DD/MM/YYYY
    if (str.includes('/')) {
        const parts = str.split('/');
        if (parts.length === 3) {
            const day = parseInt(parts[0], 10);
            const month = parseInt(parts[1], 10) - 1;
            const year = parseInt(parts[2], 10);
            if (!isNaN(day) && !isNaN(month) && !isNaN(year)) {
                return new Date(year, month, day);
            }
        }
    }

    const d = new Date(str);
    return isNaN(d.getTime()) ? null : d;
};

const deleteTempFile = (p) => {
    try {
        if (!p) return;
        // Apaga apenas arquivos armazenados no diretório temporário de uploads
        if ((p.includes('/tmp') || p.includes('uploads') || p.includes('multer')) && fs.existsSync(p)) {
            fs.unlinkSync(p);
        }
    } catch (e) {
        console.error('Erro ao remover arquivo temporário:', e.message);
    }
};

export const processCashFlowAsync = async (statementId, userId, filePath) => {
    try {
        const rawRows = await parseCsvFile(filePath, { headers: false });
        
        const transactionsToInsert = [];
        let rowsRejected = 0;
        let headerMap = null;
        
        for (const row of rawRows) {
            // Procura pela linha de cabeçalho
            if (!headerMap) {
                const tempMap = {};
                
                for (const [key, value] of Object.entries(row)) {
                    if (!value) continue;
                    const valStr = value.toString().toUpperCase().trim();
                    
                    if (valStr.includes('DATA')) {
                        tempMap.date = key;
                    } else if (valStr.includes('HISTÓRICO') || valStr.includes('HISTORICO') || valStr.includes('FORNECEDOR') || valStr.includes('DESCRIÇÃO') || valStr.includes('DESCRICAO')) { 
                        if (!tempMap.desc) tempMap.desc = key;
                    } else if (valStr.includes('CRÉDITO') || valStr.includes('CREDITO') || valStr.includes('ENTRADA')) {
                        tempMap.credit = key;
                    } else if (valStr.includes('DÉBITO') || valStr.includes('DEBITO') || valStr.includes('SAÍDA') || valStr.includes('SAIDA')) {
                        tempMap.debit = key;
                    }
                }
                
                if (tempMap.date && (tempMap.credit || tempMap.debit)) {
                    headerMap = tempMap;
                }
                continue;
            }

            // Extração dos dados usando headerMap
            const rawDate = row[headerMap.date];
            const rawDesc = headerMap.desc ? row[headerMap.desc] : ''; 
            const rawCredit = headerMap.credit ? row[headerMap.credit] : 0;
            const rawDebit = headerMap.debit ? row[headerMap.debit] : 0;
            
            const parsedDate = parseDateValue(rawDate);
            if (!parsedDate) {
                continue;
            }
            
            const creditVal = typeof rawCredit === 'number' ? rawCredit : parseFloat((rawCredit || '0').toString().replace(',', '.').replace(/[^\d.-]/g, ''));
            const debitVal = typeof rawDebit === 'number' ? rawDebit : parseFloat((rawDebit || '0').toString().replace(',', '.').replace(/[^\d.-]/g, ''));
            
            const hasAmount = !isNaN(creditVal) || !isNaN(debitVal);
            const isAmountZero = (isNaN(creditVal) || creditVal === 0) && (isNaN(debitVal) || debitVal === 0);
            
            if (hasAmount && !isAmountZero) {
                const type = (debitVal && debitVal > 0) ? 'expense' : 'income';
                const amount = (debitVal && debitVal > 0) ? debitVal : creditVal;
                
                transactionsToInsert.push({
                    user_id: userId,
                    statement_id: statementId,
                    transaction_date: parsedDate,
                    description: rawDesc ? rawDesc.toString().substring(0, 255) : 'Sem descrição',
                    amount: amount,
                    type: type
                });
            } else {
                rowsRejected++;
            }
        }
        
        if (!headerMap) {
            throw new Error('Não foi possível identificar as colunas (Data, Histórico, Crédito, Débito) na planilha.');
        }

        if (transactionsToInsert.length > 0) {
            await insertTransactionsBatch(transactionsToInsert);
        }
        
        await updateStatementStatus(statementId, 'completed');
        deleteTempFile(filePath);
        
        console.log(`Processamento de Fluxo concluído. ${transactionsToInsert.length} inseridas, ${rowsRejected} rejeitadas.`);
        
    } catch (error) {
        console.error('Erro processando arquivo CSV:', error);
        await updateStatementStatus(statementId, 'failed', error.message);
        deleteTempFile(filePath);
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
                
                for (const [key, value] of Object.entries(row)) {
                    if (!value) continue;
                    const valStr = value.toString().toUpperCase().trim();
                    
                    if (valStr.includes('MÊS') || valStr.includes('MES')) {
                        tempMap.month = key;
                    } else if (valStr.includes('TOTAL NOTAS')) {
                        tempMap.total = key;
                    } else if (valStr.includes('TOTAL ELIMINADAS') || valStr.includes('ELIMINADAS TOTAL')) {
                        tempMap.eliminated = key;
                    } else if (valStr.includes('NOTAS ACERTADAS') || valStr.includes('ACERTADAS')) {
                        tempMap.success = key;
                    }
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
            
            if (!rawMonth || rawMonth.toString().toUpperCase() === 'STATUS' || rawMonth.toString().toUpperCase() === 'TOTAL' || rawMonth === 'NaN') {
                continue;
            }
            
            const totalVal = parseInt(rawTotal || 0, 10);
            const elimVal = parseInt(rawElim || 0, 10);
            const successVal = parseInt(rawSuccess || 0, 10);
            
            if (!isNaN(totalVal) && totalVal > 0) {
                reportsToInsert.push({
                    user_id: userId,
                    statement_id: statementId,
                    month_reference: rawMonth.toString().substring(0, 50),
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
        deleteTempFile(filePath);
        
        console.log(`Processamento de Faturamento concluído. ${reportsToInsert.length} inseridas, ${rowsRejected} rejeitadas.`);
        
    } catch (error) {
        console.error('Erro processando arquivo CSV (Faturamento):', error);
        await updateStatementStatus(statementId, 'failed', error.message);
        deleteTempFile(filePath);
    }
};
