import { VoucherModel } from "../models/voucherModel.js";
export class VoucherController {
    static async getAvailable(req, res) {
        try {
           const userId = req.user.id;
            const vouchers = await VoucherModel.getAvailableVouchers(userId);
            res.status(200).json({ success: true, data: vouchers });
        } catch (error) {
            res.status(500).json({ success: false, message: error.message });
        }
    }


    static async applyVoucher(req, res) {
        try {
            const { code, totalOrderValue } = req.body;
            const voucher = await VoucherModel.getVoucherByCode(code);

            if (!voucher) {
                return res.status(404).json({ success: false, message: "Mã voucher không tồn tại hoặc đã hết hạn!" });
            }

            const isUsed = await VoucherModel.hasUserUsedVoucher(req.user.id, voucher.id);
            if (isUsed) {
                return res.status(400).json({ success: false, message: "Bạn đã sử dụng mã này rồi!" });
            }

            // Kiểm tra điều kiện giá trị đơn hàng tối thiểu
            if (totalOrderValue < voucher.minOrderValue) {
                return res.status(400).json({ 
                    success: false, 
                    message: `Đơn hàng tối thiểu phải là ${voucher.minOrderValue} để áp dụng mã này!` 
                });
            }

            // Tính số tiền giảm
            let discountAmount = 0;
            if (voucher.discountType === 'PERCENT') {
                discountAmount = (totalOrderValue * voucher.discountValue) / 100;
                if (discountAmount > voucher.maxDiscountAmount) {
                    discountAmount = voucher.maxDiscountAmount;
                }
            } else {
                discountAmount = voucher.discountValue;
            }

            res.status(200).json({ 
                success: true, 
                data: {
                    voucherId: voucher.id,
                    discountAmount: discountAmount.toFixed(2)
                }
            });
        } catch (error) {
            res.status(500).json({ success: false, message: error.message });
        }
    }
}