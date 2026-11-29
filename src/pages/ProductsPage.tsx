import React, { useEffect, useState } from 'react';
import { Package, ShoppingBag, ShoppingCart } from 'lucide-react';
import { useApp } from '../context/AppContext.tsx';
import { apiRequest } from '../lib/api.ts';

const CATEGORIES = [
  'All',
  'Executive Business Package',
  'Daily Nutrition & Wellness',
  'Personal Care & Hygiene',
  'Essential Lifestyle Products',
  'Daily Video AdMob Package',
];

interface OrderRow {
  id: number;
  order_number: string;
  total_paid: number;
  total_bv: number;
  payment_status: string;
  delivery_status: string;
  tracking_code: string | null;
  created_at: string;
}

export const ProductsPage: React.FC = () => {
  const { lang, products, addToCart, setCartOpen, user } = useApp();
  const [selectedCat, setSelectedCat] = useState('All');
  const [orders, setOrders] = useState<OrderRow[]>([]);

  useEffect(() => {
    if (!user) return;
    apiRequest<{ orders: OrderRow[] }>('/api/orders/my')
      .then((res) => setOrders(res.orders || []))
      .catch(() => {});
  }, [user]);

  const filtered =
    selectedCat === 'All' ? products : products.filter((p) => p.category === selectedCat);

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 py-12 space-y-12">
      <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 border-b border-slate-200 pb-6">
        <div className="space-y-1.5">
          <p className="text-xs font-semibold text-[#B91C1C]">WVDH E-Commerce Storefront</p>
          <h1 className="font-display text-3xl font-bold text-slate-900">
            {lang === 'bn' ? 'পণ্য ও বিজনেস প্যাকেজ' : 'Consumer Products & Business Packages'}
          </h1>
          <p className="text-sm text-slate-600">
            Ordinary customers may purchase at MRP without joining the distributor network. Signed-in distributors receive Distributor Price and BV upon payment verification.
          </p>
        </div>

        <button
          type="button"
          onClick={() => setCartOpen(true)}
          className="inline-flex items-center gap-2 px-4 py-2.5 bg-[#0B162C] text-white text-xs font-semibold rounded whitespace-nowrap shrink-0"
        >
          <ShoppingCart className="w-4 h-4 text-amber-400" />
          <span>Open Cart &amp; Checkout</span>
        </button>
      </div>

      {/* Category Filter Tabs */}
      <div className="flex flex-wrap gap-2">
        {CATEGORIES.map((cat) => (
          <button
            key={cat}
            type="button"
            onClick={() => setSelectedCat(cat)}
            className={`px-3.5 py-2 rounded text-xs font-medium transition-colors whitespace-nowrap ${
              selectedCat === cat
                ? 'bg-[#0B162C] text-white'
                : 'bg-white border border-slate-200 text-slate-700 hover:border-slate-400'
            }`}
          >
            {cat}
          </button>
        ))}
      </div>

      {/* Product Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {filtered.map((product) => {
          const retailProfit = product.mrp - product.distributor_price;
          return (
            <div
              key={product.id}
              className="bg-white border border-slate-200 rounded-lg overflow-hidden flex flex-col justify-between"
            >
              <div>
                <div className="aspect-[4/3] bg-slate-100 overflow-hidden">
                  {product.image_url ? (
                    <img
                      src={product.image_url}
                      alt={product.name}
                      referrerPolicy="no-referrer"
                      className="w-full h-full object-cover"
                    />
                  ) : (
                    <div className="w-full h-full flex items-center justify-center text-slate-400 text-xs">
                      {product.category}
                    </div>
                  )}
                </div>
                <div className="p-5 space-y-2.5">
                  <div className="flex items-center justify-between text-xs text-slate-500">
                    <span>{product.category}</span>
                    <span className="font-mono-num">Stock: {product.stock}</span>
                  </div>
                  <h2 className="font-display text-lg font-bold text-slate-900">
                    {lang === 'bn' ? product.name_bn : product.name}
                  </h2>
                  <p className="text-xs text-slate-600 leading-relaxed">
                    {lang === 'bn' ? product.description_bn : product.description}
                  </p>
                  <div className="grid grid-cols-2 gap-2 pt-2 text-xs bg-slate-50 p-3 rounded border border-slate-100">
                    <div>
                      <span className="text-slate-500 block">Customer MRP</span>
                      <span className="font-mono-num font-bold text-slate-900">
                        ₹{product.mrp.toLocaleString('en-IN')}
                      </span>
                    </div>
                    <div>
                      <span className="text-slate-500 block">Distributor Price</span>
                      <span className="font-mono-num font-bold text-[#0B162C]">
                        ₹{product.distributor_price.toLocaleString('en-IN')}
                      </span>
                    </div>
                    <div>
                      <span className="text-slate-500 block">Business Volume</span>
                      <span className="font-mono-num font-semibold text-[#B91C1C]">
                        {product.bv} BV
                      </span>
                    </div>
                    <div>
                      <span className="text-slate-500 block">Retail Profit</span>
                      <span className="font-mono-num font-semibold text-emerald-700">
                        ₹{retailProfit.toLocaleString('en-IN')}
                      </span>
                    </div>
                  </div>
                </div>
              </div>

              <div className="px-5 pb-5 flex items-center gap-2">
                <button
                  type="button"
                  disabled={product.stock <= 0}
                  onClick={() => addToCart(product, 1)}
                  className="flex-1 inline-flex items-center justify-center gap-2 py-2.5 px-4 bg-[#B91C1C] hover:bg-[#991B1B] text-white text-xs font-semibold rounded transition-colors disabled:opacity-50"
                >
                  <ShoppingBag className="w-3.5 h-3.5" />
                  <span>{product.stock > 0 ? 'Buy Now / Add to Cart' : 'Out of Stock'}</span>
                </button>
              </div>
            </div>
          );
        })}
      </div>

      {/* Order History & Tracking */}
      {user && (
        <div className="bg-white border border-slate-200 rounded-lg p-6 space-y-4">
          <div className="flex items-center gap-2 border-b border-slate-200 pb-3">
            <Package className="w-5 h-5 text-[#0B162C]" />
            <h2 className="font-display text-lg font-bold text-slate-900">
              My Order History &amp; Delivery Tracking
            </h2>
          </div>

          {orders.length === 0 ? (
            <p className="text-xs text-slate-500 py-4">No orders placed yet.</p>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full text-xs">
                <thead className="bg-slate-50 text-slate-600 border-b border-slate-200">
                  <tr>
                    <th className="py-2.5 px-3 text-left">Order #</th>
                    <th className="py-2.5 px-3 text-right">Amount</th>
                    <th className="py-2.5 px-3 text-right">BV</th>
                    <th className="py-2.5 px-3 text-left">Payment</th>
                    <th className="py-2.5 px-3 text-left">Delivery</th>
                    <th className="py-2.5 px-3 text-left">Tracking Code</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {orders.map((ord) => (
                    <tr key={ord.id}>
                      <td className="py-2.5 px-3 font-mono-num font-semibold text-slate-900">
                        {ord.order_number}
                      </td>
                      <td className="py-2.5 px-3 text-right font-mono-num">
                        ₹{ord.total_paid.toLocaleString('en-IN')}
                      </td>
                      <td className="py-2.5 px-3 text-right font-mono-num">{ord.total_bv} BV</td>
                      <td className="py-2.5 px-3">{ord.payment_status}</td>
                      <td className="py-2.5 px-3">{ord.delivery_status}</td>
                      <td className="py-2.5 px-3 font-mono-num text-slate-600">
                        {ord.tracking_code || 'Pending Dispatch'}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>
      )}
    </div>
  );
};
