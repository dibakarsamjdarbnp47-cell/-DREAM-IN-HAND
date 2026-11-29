import React, { useState } from 'react';
import { Minus, Plus, Printer, ShoppingBag, Trash2, X } from 'lucide-react';
import { useApp } from '../context/AppContext.tsx';
import { apiRequest } from '../lib/api.ts';

interface InvoiceData {
  order: {
    order_number: string;
    customer_name: string;
    customer_phone: string;
    customer_email: string;
    shipping_address: string;
    city: string;
    pin_code: string;
    total_mrp: number;
    total_paid: number;
    total_bv: number;
    payment_method: string;
    payment_status: string;
    delivery_status: string;
    created_at: string;
  };
  items: Array<{
    id: number;
    product_name: string;
    quantity: number;
    unit_price: number;
    unit_mrp: number;
    unit_bv: number;
    line_total: number;
    line_bv: number;
  }>;
}

export const CartDrawer: React.FC = () => {
  const { cart, cartOpen, setCartOpen, updateCartQty, clearCart, user, showToast } = useApp();
  const [customerName, setCustomerName] = useState(user?.full_name || '');
  const [customerPhone, setCustomerPhone] = useState(user?.mobile || '');
  const [customerEmail, setCustomerEmail] = useState(user?.email || '');
  const [shippingAddress, setShippingAddress] = useState('');
  const [city, setCity] = useState('');
  const [pinCode, setPinCode] = useState('');
  const [paymentMethod, setPaymentMethod] = useState<'bank_transfer_pending' | 'cod_request'>('bank_transfer_pending');
  const [submitting, setSubmitting] = useState(false);
  const [invoice, setInvoice] = useState<InvoiceData | null>(null);

  if (!cartOpen && !invoice) return null;

  const isDistributor = Boolean(user?.memberId);
  const subtotal = cart.reduce(
    (sum, item) =>
      sum + (isDistributor ? item.product.distributor_price : item.product.mrp) * item.quantity,
    0
  );
  const totalMrp = cart.reduce((sum, item) => sum + item.product.mrp * item.quantity, 0);
  const totalBv = isDistributor
    ? cart.reduce((sum, item) => sum + item.product.bv * item.quantity, 0)
    : 0;

  const handleCheckout = async (e: React.FormEvent) => {
    e.preventDefault();
    setSubmitting(true);
    try {
      const res = await apiRequest<{ order: { orderNumber: string }; message: string }>('/api/orders', {
        method: 'POST',
        body: JSON.stringify({
          items: cart.map((c) => ({ productId: c.product.id, quantity: c.quantity })),
          customerName: customerName || user?.full_name || '',
          customerPhone: customerPhone || user?.mobile || '',
          customerEmail: customerEmail || user?.email || '',
          shippingAddress,
          city,
          pinCode,
          paymentMethod,
        }),
      });
      clearCart();
      showToast(res.message, 'success');
      const inv = await apiRequest<InvoiceData>(`/api/orders/${res.order.orderNumber}/invoice`);
      setInvoice(inv);
      setCartOpen(false);
    } catch (err) {
      showToast(err instanceof Error ? err.message : 'Checkout failed.', 'error');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <>
      {cartOpen && (
        <div className="fixed inset-0 z-50 flex justify-end bg-black/50">
          <div className="w-full max-w-md bg-white h-full flex flex-col border-l border-slate-200 shadow-2xl">
            <div className="px-6 py-4 bg-[#0B162C] text-white flex items-center justify-between">
              <div className="flex items-center gap-2">
                <ShoppingBag className="w-5 h-5 text-amber-400" />
                <h2 className="font-display font-semibold text-base">Shopping Cart</h2>
              </div>
              <button
                type="button"
                onClick={() => setCartOpen(false)}
                className="p-1.5 rounded hover:bg-white/10"
                aria-label="Close Cart"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="flex-1 overflow-y-auto p-6 space-y-6">
              {cart.length === 0 ? (
                <div className="text-center py-12 space-y-2">
                  <p className="text-sm font-medium text-slate-700">Your shopping cart is empty.</p>
                  <p className="text-xs text-slate-500">
                    Ordinary customers and distributors can add products directly from the Product Portal.
                  </p>
                </div>
              ) : (
                <>
                  <div className="divide-y divide-slate-200">
                    {cart.map(({ product, quantity }) => {
                      const unitPrice = isDistributor ? product.distributor_price : product.mrp;
                      return (
                        <div key={product.id} className="py-3 flex items-start justify-between gap-3">
                          <div className="min-w-0">
                            <p className="text-sm font-semibold text-slate-900 truncate">{product.name}</p>
                            <p className="text-xs text-slate-500 font-mono-num">
                              ₹{unitPrice.toLocaleString('en-IN')} × {quantity}
                              {isDistributor ? ` · +${product.bv * quantity} BV` : ''}
                            </p>
                          </div>
                          <div className="flex items-center gap-1.5 shrink-0">
                            <button
                              type="button"
                              onClick={() => updateCartQty(product.id, quantity - 1)}
                              className="p-1 rounded border border-slate-200 hover:bg-slate-100"
                              aria-label="Decrease quantity"
                            >
                              <Minus className="w-3.5 h-3.5" />
                            </button>
                            <span className="w-6 text-center text-xs font-mono-num">{quantity}</span>
                            <button
                              type="button"
                              onClick={() => updateCartQty(product.id, quantity + 1)}
                              className="p-1 rounded border border-slate-200 hover:bg-slate-100"
                              aria-label="Increase quantity"
                            >
                              <Plus className="w-3.5 h-3.5" />
                            </button>
                            <button
                              type="button"
                              onClick={() => updateCartQty(product.id, 0)}
                              className="p-1 rounded text-slate-400 hover:text-[#B91C1C]"
                              aria-label="Remove item"
                            >
                              <Trash2 className="w-3.5 h-3.5" />
                            </button>
                          </div>
                        </div>
                      );
                    })}
                  </div>

                  <div className="p-4 rounded-lg bg-slate-50 border border-slate-200 space-y-1.5 text-sm">
                    <div className="flex justify-between text-slate-600">
                      <span>Total MRP</span>
                      <span className="font-mono-num">₹{totalMrp.toLocaleString('en-IN')}</span>
                    </div>
                    <div className="flex justify-between font-semibold text-slate-900">
                      <span>{isDistributor ? 'Distributor Payable' : 'Customer Payable'}</span>
                      <span className="font-mono-num">₹{subtotal.toLocaleString('en-IN')}</span>
                    </div>
                    {isDistributor && (
                      <div className="flex justify-between text-xs text-emerald-700 font-medium pt-1">
                        <span>Estimated BV (upon payment verification)</span>
                        <span className="font-mono-num">{totalBv} BV</span>
                      </div>
                    )}
                  </div>

                  <form onSubmit={handleCheckout} className="space-y-3">
                    <h3 className="text-xs font-semibold text-slate-500">Delivery & Payment Verification</h3>
                    <input
                      type="text"
                      required
                      placeholder="Full Name"
                      value={customerName || user?.full_name || ''}
                      onChange={(e) => setCustomerName(e.target.value)}
                      className="w-full px-3 py-2 text-sm border border-slate-300 rounded focus:outline-none focus:border-[#0B162C]"
                    />
                    <div className="grid grid-cols-2 gap-2">
                      <input
                        type="tel"
                        required
                        placeholder="10-digit Mobile"
                        value={customerPhone || user?.mobile || ''}
                        onChange={(e) => setCustomerPhone(e.target.value)}
                        className="w-full px-3 py-2 text-sm border border-slate-300 rounded focus:outline-none focus:border-[#0B162C]"
                      />
                      <input
                        type="email"
                        required
                        placeholder="Email Address"
                        value={customerEmail || user?.email || ''}
                        onChange={(e) => setCustomerEmail(e.target.value)}
                        className="w-full px-3 py-2 text-sm border border-slate-300 rounded focus:outline-none focus:border-[#0B162C]"
                      />
                    </div>
                    <input
                      type="text"
                      required
                      placeholder="Shipping Street Address"
                      value={shippingAddress}
                      onChange={(e) => setShippingAddress(e.target.value)}
                      className="w-full px-3 py-2 text-sm border border-slate-300 rounded focus:outline-none focus:border-[#0B162C]"
                    />
                    <div className="grid grid-cols-2 gap-2">
                      <input
                        type="text"
                        required
                        placeholder="City / District"
                        value={city}
                        onChange={(e) => setCity(e.target.value)}
                        className="w-full px-3 py-2 text-sm border border-slate-300 rounded focus:outline-none focus:border-[#0B162C]"
                      />
                      <input
                        type="text"
                        required
                        placeholder="PIN Code"
                        value={pinCode}
                        onChange={(e) => setPinCode(e.target.value)}
                        className="w-full px-3 py-2 text-sm border border-slate-300 rounded focus:outline-none focus:border-[#0B162C]"
                      />
                    </div>
                    <select
                      value={paymentMethod}
                      onChange={(e) =>
                        setPaymentMethod(e.target.value as 'bank_transfer_pending' | 'cod_request')
                      }
                      className="w-full px-3 py-2 text-sm border border-slate-300 rounded bg-white"
                    >
                      <option value="bank_transfer_pending">
                        Verified Corporate Bank Settlement (Admin Verification)
                      </option>
                      <option value="cod_request">Cash on Delivery Request</option>
                    </select>
                    <p className="text-[11px] text-slate-500">
                      Note: Online Razorpay gateway activates only after verified merchant credentials are configured by the administrator.
                    </p>
                    <button
                      type="submit"
                      disabled={submitting}
                      className="w-full py-2.5 px-4 bg-[#B91C1C] hover:bg-[#991B1B] text-white text-sm font-semibold rounded transition-colors disabled:opacity-50"
                    >
                      {submitting ? 'Placing Order...' : `Confirm Order · ₹${subtotal.toLocaleString('en-IN')}`}
                    </button>
                  </form>
                </>
              )}
            </div>
          </div>
        </div>
      )}

      {invoice && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 p-4">
          <div className="bg-white rounded-lg border border-slate-200 max-w-xl w-full p-6 space-y-4 max-h-[90vh] overflow-y-auto">
            <div className="flex items-start justify-between border-b border-slate-200 pb-4">
              <div>
                <p className="text-xs font-semibold text-[#B91C1C]">WVDH TAX / ORDER INVOICE</p>
                <h3 className="font-display text-lg font-bold text-slate-900">
                  {invoice.order.order_number}
                </h3>
                <p className="text-xs text-slate-500">
                  WATCH VIDEO, DREAM IN HAND PVT. LTD. · New Delhi - 110001
                </p>
              </div>
              <div className="no-print flex items-center gap-2">
                <button
                  type="button"
                  onClick={() => window.print()}
                  className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-semibold bg-[#0B162C] text-white rounded"
                >
                  <Printer className="w-3.5 h-3.5" />
                  Print
                </button>
                <button
                  type="button"
                  onClick={() => setInvoice(null)}
                  className="p-1.5 rounded text-slate-500 hover:bg-slate-100"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>
            </div>

            <div className="grid grid-cols-2 gap-4 text-xs text-slate-700">
              <div>
                <p className="font-semibold text-slate-900">Billed To</p>
                <p>{invoice.order.customer_name}</p>
                <p>{invoice.order.customer_phone} · {invoice.order.customer_email}</p>
                <p>
                  {invoice.order.shipping_address}, {invoice.order.city} - {invoice.order.pin_code}
                </p>
              </div>
              <div className="text-right">
                <p className="font-semibold text-slate-900">Status</p>
                <p>Payment: {invoice.order.payment_status}</p>
                <p>Delivery: {invoice.order.delivery_status}</p>
                <p className="font-mono-num">BV: {invoice.order.total_bv}</p>
              </div>
            </div>

            <table className="w-full text-xs border-t border-b border-slate-200">
              <thead>
                <tr className="text-left text-slate-500 border-b border-slate-200">
                  <th className="py-2">Product</th>
                  <th className="py-2 text-right">Qty</th>
                  <th className="py-2 text-right">Unit ₹</th>
                  <th className="py-2 text-right">Total ₹</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {invoice.items.map((item) => (
                  <tr key={item.id}>
                    <td className="py-2 font-medium text-slate-900">{item.product_name}</td>
                    <td className="py-2 text-right font-mono-num">{item.quantity}</td>
                    <td className="py-2 text-right font-mono-num">₹{item.unit_price}</td>
                    <td className="py-2 text-right font-mono-num">₹{item.line_total}</td>
                  </tr>
                ))}
              </tbody>
            </table>

            <div className="flex justify-between text-sm font-bold text-slate-900">
              <span>Total Payable</span>
              <span className="font-mono-num">₹{invoice.order.total_paid.toLocaleString('en-IN')}</span>
            </div>
          </div>
        </div>
      )}
    </>
  );
};
