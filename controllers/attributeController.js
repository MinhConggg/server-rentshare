import attributeModel from "../models/attributeModel.js";

export default class attributeController {
    static async getUnitsByAttribute(req, res) {
        try {
            const { attributeId } = req.params;
            const units = await attributeModel.getUnitsByAttributeId(attributeId);
            res.status(200).json({ succeeded: true, data: units });
        } catch (error) {
            console.error("Lỗi tại attributeController.getUnitsByAttribute:", error);
            res.status(500).json({ succeeded: false, message: 'Lỗi lấy danh sách đơn vị: ' + error.message });
        }
    }
}