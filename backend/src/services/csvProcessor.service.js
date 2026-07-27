import fs from 'fs';
import { parseCsvFile } from '../utils/csvParser.js';
import { insertTransactionsBatch } from '../repositories/transaction.repository.js';
import { updateStatementStatus } from '../repositories/statement.repository.js';

const parseDateValue = (val) => {
    if (!val) return null;
    
    if (val instanceof Date) {
        return isNaN(val.getTime()) ? null : val;
    }

    if (typeof val === 'number') {
        if (val > 40000 && val < 60000) {
            const utcDays = Math.floor(val - 25569);
            const tempDate = new Date(utcDays * 86400 * 1000);
            return new Date(Date.UTC(tempDate.getUTCFullYear(), tempDate.getUTCMonth(), tempDate.getUTCDate(), 12, 0, 0));
        }
        return null;
    }
    
    const str = val.toString().trim();
    if (!str || str === '-') return null;

    if (str.includes('/')) {
        const parts = str.split('/');
        if (parts.length === 3) {
            const day = parseInt(parts[0], 10);
            const month = parseInt(parts[1], 10) - 1;
            const year = parseInt(parts[2], 10);
            if (!isNaN(day) && !isNaN(month) && !isNaN(year)) {
                return new Date(Date.UTC(year, month, day, 12, 0, 0));
            }
        }
    }

    if (str.includes('-')) {
        const cleanStr = str.split('T')[0].split(' ')[0];
        const parts = cleanStr.split('-');
        if (parts.length === 3) {
            const year = parseInt(parts[0], 10);
            const month = parseInt(parts[1], 10) - 1;
            const day = parseInt(parts[2], 10);
            if (!isNaN(year) && !isNaN(month) && !isNaN(day)) {
                return new Date(Date.UTC(year, month, day, 12, 0, 0));
            }
        }
    }

    const d = new Date(str);
    if (isNaN(d.getTime())) return null;
    return new Date(Date.UTC(d.getUTCFullYear(), d.getUTCMonth(), d.getUTCDate(), 12, 0, 0));
};

const deleteTempFile = (p) => {
    try {
        if (!p) return;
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
        
        let headerIdx = -1;
        let headers = [];

        for (let i = 0; i < rawRows.length; i++) {
            const rowStr = Object.values(rawRows[i]).join(' ').toUpperCase();
            if (rowStr.includes('DATA') && (rowStr.includes('CRÉDITO') || rowStr.includes('CREDITO') || rowStr.includes('DÉBITO') || rowStr.includes('DEBITO'))) {
                headerIdx = i;
                headers = Object.values(rawRows[i]).map(c => c ? c.toString().toUpperCase().trim() : '');
                break;
            }
        }

        if (headerIdx === -1) {
            throw new Error('Não foi possível identificar as colunas (Data, Histórico, Crédito, Débito) na planilha.');
        }

        const dateCol = headers.findIndex(h => h.includes('DATA'));
        const descCol = headers.findIndex(h => h.includes('HISTÓRICO') || h.includes('HISTORICO') || h.includes('FORNECEDOR') || h.includes('DESCRIÇÃO'));
        const costCenterCol = headers.findIndex(h => h.includes('CENTRO') || h.includes('CUSTO'));
        const creditCol = headers.findIndex(h => h.includes('CRÉDITO') || h.includes('CREDITO'));
        const debitCol = headers.findIndex(h => h.includes('DÉBITO') || h.includes('DEBITO'));

        // Encontra a primeira data válida da planilha para uso como alinhamento da transferência de saldo
        let fallbackDate = null;
        for (let i = headerIdx + 1; i < rawRows.length; i++) {
            const row = Object.values(rawRows[i] || {});
            const candidateDate = dateCol !== -1 ? (row[dateCol + 1] || row[dateCol]) : null;
            const pDate = parseDateValue(candidateDate);
            if (pDate) {
                fallbackDate = pDate;
                break;
            }
        }
        if (!fallbackDate) fallbackDate = new Date();

        const transactionsToInsert = [];
        let rowsRejected = 0;

        for (let i = headerIdx + 1; i < rawRows.length; i++) {
            const rowObj = rawRows[i];
            if (!rowObj) continue;

            const row = Object.values(rowObj);
            if (row.length === 0) continue;

            const rawDate = dateCol !== -1 ? (row[dateCol + 1] || row[dateCol]) : null;
            const rawDesc = descCol !== -1 ? (row[descCol + 2] || row[descCol + 1] || row[descCol]) : '';
            const rawCostCenterCandidate = costCenterCol !== -1 ? (row[costCenterCol + 1] || row[costCenterCol]) : '';
            const rawCredit = creditCol !== -1 ? (row[creditCol + 1] || row[creditCol]) : 0;
            const rawDebit = debitCol !== -1 ? (row[debitCol + 1] || row[debitCol]) : 0;

            const creditVal = typeof rawCredit === 'number' ? rawCredit : parseFloat((rawCredit || '0').toString().replace(',', '.').replace(/[^\d.-]/g, ''));
            const debitVal = typeof rawDebit === 'number' ? rawDebit : parseFloat((rawDebit || '0').toString().replace(',', '.').replace(/[^\d.-]/g, ''));

            const isCredit = !isNaN(creditVal) && creditVal > 0;
            const isDebit = !isNaN(debitVal) && debitVal > 0;

            if (isCredit || isDebit) {
                let parsedDate = parseDateValue(rawDate);
                if (!parsedDate) {
                    parsedDate = fallbackDate;
                }

                const type = isCredit ? 'receita' : 'despesa';
                const amount = isCredit ? creditVal : debitVal;

                let notesVal = 'Geral';
                if (rawCostCenterCandidate && typeof rawCostCenterCandidate === 'string' && isNaN(parseFloat(rawCostCenterCandidate)) && rawCostCenterCandidate !== '-') {
                    notesVal = rawCostCenterCandidate.trim();
                }

                transactionsToInsert.push({
                    user_id: userId,
                    statement_id: statementId,
                    transaction_date: parsedDate,
                    description: rawDesc ? rawDesc.toString().substring(0, 255) : 'Sem descrição',
                    amount: amount,
                    type: type,
                    notes: notesVal
                });
            } else {
                rowsRejected++;
            }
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
        
        let headerIdx = -1;
        let headers = [];

        for (let i = 0; i < rawRows.length; i++) {
            const rowStr = Object.values(rawRows[i]).join(' ').toUpperCase();
            if ((rowStr.includes('MÊS') || rowStr.includes('MES')) && rowStr.includes('TOTAL NOTAS')) {
                headerIdx = i;
                headers = Object.values(rawRows[i]).map(c => c ? c.toString().toUpperCase().trim() : '');
                break;
            }
        }

        if (headerIdx === -1) {
            throw new Error('Não foi possível identificar as colunas (Mês, Total Notas, Notas Acertadas) na planilha de Faturamento.');
        }

        const monthCol = headers.findIndex(h => h.includes('MÊS') || h.includes('MES'));
        const totalCol = headers.findIndex(h => h.includes('TOTAL NOTAS'));
        const elimCol = headers.findIndex(h => h.includes('TOTAL ELIMINADAS') || h.includes('ELIMINADAS TOTAL'));
        const succCol = headers.findIndex(h => h.includes('NOTAS ACERTADAS'));

        const reportsToInsert = [];
        let rowsRejected = 0;

        for (let i = headerIdx + 1; i < rawRows.length; i++) {
            const rowObj = rawRows[i];
            if (!rowObj) continue;

            const row = Object.values(rowObj);
            if (row.length === 0) continue;

            const rawMonth = monthCol !== -1 ? row[monthCol] : row[0];
            const rawTotal = totalCol !== -1 ? row[totalCol] : 0;
            const rawElim = elimCol !== -1 ? row[elimCol] : 0;
            const rawSuccess = succCol !== -1 ? row[succCol] : 0;

            if (!rawMonth || rawMonth.toString().toUpperCase() === 'STATUS' || rawMonth.toString().toUpperCase() === 'TOTAL' || rawMonth === 'NaN') {
                continue;
            }

            const totalVal = parseInt(rawTotal || 0, 10);
            const elimVal = parseInt(rawElim || 0, 10);
            const successVal = parseInt(rawSuccess || 0, 10);

            const hasData = (!isNaN(totalVal) && totalVal > 0) || (!isNaN(elimVal) && elimVal > 0) || (!isNaN(successVal) && successVal > 0);

            if (hasData) {
                reportsToInsert.push({
                    user_id: userId,
                    statement_id: statementId,
                    month_reference: rawMonth.toString().trim().substring(0, 50),
                    total_notes: totalVal > 0 ? totalVal : (elimVal + Math.max(0, successVal)),
                    eliminated_notes: elimVal,
                    success_notes: Math.max(0, successVal)
                });
            } else {
                rowsRejected++;
            }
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
