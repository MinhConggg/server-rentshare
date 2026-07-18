import { execute } from '../config/db.js';

export class VoucherModel {
    static async getAvailableVouchers(userId) {
        const query = `
            SELECT v.* FROM voucher v
            WHERE v.quantity > 0 
            AND v.endDate >= NOW()
            AND v.id NOT IN (SELECT voucherId FROM user_voucher WHERE userId = ?)
        `;
        const [rows] = await execute(query, [userId]);
        return rows;
    }


    static async getVoucherByCode(code) {
        const [rows] = await execute(
            "SELECT * FROM voucher WHERE code = ? AND endDate >= NOW() AND quantity > 0", 
            [code]
        );
        return rows.length > 0 ? rows[0] : null;
    }


    static async markVoucherAsUsed(userId, voucherId) {
        const connection = await beginTransaction();
        try {
            await connection.execute(
                "INSERT INTO user_voucher (userId, voucherId) VALUES (?, ?)",
                [userId, voucherId]
            );
            await connection.execute(
                "UPDATE voucher SET quantity = quantity - 1 WHERE id = ? AND quantity > 0",
                [voucherId]
            );
            
            await commitTransaction(connection);
            return true;
        } catch (error) {
            await rollbackTransaction(connection);
            throw error;
        }
    }

    static async hasUserUsedVoucher(userId, voucherId) {
        const [rows] = await execute(
            "SELECT 1 FROM user_voucher WHERE userId = ? AND voucherId = ?",
            [userId, voucherId]
        );
        return rows.length > 0;
    }
}