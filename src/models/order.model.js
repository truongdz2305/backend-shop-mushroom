// models/order.model.js
const mongoose = require('mongoose');
const { Schema } = mongoose;

const OrderItemSchema = new Schema(
  {
    sku: { type: String, required: true },
    qty: { type: Number, required: true, min: 1 },
    price: { type: Number, required: true, min: 0 },
  },
  { _id: false }
);

const TotalsSchema = new Schema(
  {
    sub: { type: Number, required: true },
    discount: { type: Number, default: 0 },
    ship: { type: Number, default: 0 },
    tax: { type: Number, default: 0 },
    grand: { type: Number, required: true },
  },
  { _id: false }
);

const OrderSchema = new Schema(
  {
    userId: { type: Schema.Types.ObjectId, ref: 'User', index: true },
    items: { type: [OrderItemSchema], required: true },
    totals: { type: TotalsSchema, required: true },
    status: { type: String, required: true, index: true },
    payment: {
      provider: { type: String, required: true, default: 'stripe' },
      id: { type: String, default: null, index: true },
      status: {
        type: String,
        required: true,
        default: 'requires_payment',
      },
    },
    shipping: { type: Schema.Types.Mixed },
    idempotencyKey: { type: String, index: true },
  },
  { timestamps: true }
);

OrderSchema.index({ userId: 1, createdAt: -1 });
OrderSchema.index({ status: 1, createdAt: -1 });

const OrderModel =
  mongoose.models.Order || mongoose.model('Order', OrderSchema);

module.exports = { OrderModel };
