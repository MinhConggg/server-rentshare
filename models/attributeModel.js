import { execute } from '../config/db.js';
export default class attributeModel {
    static async getUnitsByAttributeId(attributeId) {
        try {
            const query = `
                SELECT id, unitName 
                FROM attribute_unit 
                WHERE attributeId = ?
            `;
            const [rows] = await execute(query, [attributeId]);
            return rows;
        } catch (error) {
            console.error("Lỗi tại attributeModel.getUnitsByAttributeId:", error);
            throw error; 
        }
    }
}