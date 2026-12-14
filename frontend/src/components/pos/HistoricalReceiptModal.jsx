import '../../styles/ReceiptModal.css'
import { Printer } from 'lucide-react'
import { orderTypeLabel } from '../../services/transactionAPI'

const money = value => `₱${(Number(value) || 0).toFixed(2)}`

export default function HistoricalReceiptModal({ order, onClose }) {
  if (!order) return null
  const unpaid = order.payment_status === 'UNPAID'
  const items = Array.isArray(order.cart) ? order.cart : []
  const date = order.created_at && Number.isFinite(new Date(order.created_at).getTime())
    ? new Date(order.created_at).toLocaleString('en-PH', { year: 'numeric', month: 'short', day: 'numeric', hour: '2-digit', minute: '2-digit' })
    : 'Not recorded'

  return <div className="modal-overlay" onClick={onClose} data-testid="historical-receipt-modal">
    <div className="modal-content card receipt-modal" onClick={event => event.stopPropagation()}>
      <div className="receipt-paper" data-testid="historical-receipt">
        <div className="receipt-header"><h3>Jowen's Cafe</h3><p className="receipt-subhead">Order Receipt</p></div>
        <div className="receipt-meta">
          <div className="receipt-meta-row"><span>Transaction #</span><span>{order.transaction_number || 'Not recorded'}</span></div>
          <div className="receipt-meta-row"><span>Date</span><span>{date}</span></div>
          <div className="receipt-meta-row"><span>Cashier</span><span>{order.cashier_name || order.created_by || 'Cashier'}</span></div>
          <div className="receipt-meta-row"><span>Customers</span><span>{order.customer_count ?? 'Not recorded'}{[order.male_count, order.female_count, order.unspecified_count].some(value => value != null) ? ` (M${order.male_count ?? 0}/F${order.female_count ?? 0}${order.unspecified_count != null ? `/U${order.unspecified_count}` : ''})` : ''}</span></div>
        </div>
        <div className="receipt-divider" />
        <div className="receipt-items">{items.map((item, index) => {
          const quantity = item.qty ?? item.quantity
          const price = Number(item.price ?? item.unit_price) || 0
          const lineTotal = Number(item.subtotal ?? price * (Number(quantity) || 0)) || 0
          return <div key={item.cartItemId || item.id || index} className="receipt-item">
            <div className="receipt-item-row"><span className="receipt-item-name">{item.name || item.product_name || 'Item name not recorded'}</span><span className="receipt-item-total">{money(lineTotal)}</span></div>
            <div className="receipt-item-qty">{quantity ?? '—'} x {money(price)}{item.note && ` — ${item.note}`}</div>
          </div>
        })}</div>
        <div className="receipt-divider" />
        {order.special_instructions && <><div className="receipt-instructions"><p className="receipt-instructions-label">Special Instructions:</p><p className="receipt-instructions-text">{order.special_instructions}</p></div><div className="receipt-divider" /></>}
        <div className="receipt-totals">
          <div className="receipt-total-row"><span>Subtotal</span><span>{money(order.subtotal)}</span></div>
          {Number(order.discount) > 0 && <div className="receipt-total-row discount"><span>Discount{order.discount_label ? ` (${order.discount_label})` : ''}</span><span>-{money(order.discount)}</span></div>}
          <div className="receipt-total-row grand-total"><span>Total</span><span>{money(order.total)}</span></div>
          <div className="receipt-total-row"><span>Order type</span><span>{orderTypeLabel(order.order_type)}</span></div>
          <div className="receipt-total-row"><span>Payment status</span><span>{unpaid ? 'Unpaid' : 'Paid'}</span></div>
          <div className="receipt-total-row"><span>Payment</span><span>{unpaid ? 'Awaiting payment' : order.payment_method === 'GCASH' ? 'GCash' : order.payment_method || 'Cash'}</span></div>
          {!unpaid && order.payment_method !== 'GCASH' && <><div className="receipt-total-row"><span>Cash received</span><span>{money(order.cash_received ?? order.total)}</span></div><div className="receipt-total-row"><span>Change</span><span>{money(order.change_amount)}</span></div></>}
        </div>
        <div className="receipt-divider" /><div className="receipt-footer"><p className="receipt-thankyou">Thank you!</p><p>Please keep this receipt for reference.</p></div>
      </div>
      <div className="receipt-actions no-print"><button className="btn btn-primary w-full" onClick={() => window.print()} data-testid="historical-print-receipt-btn"><Printer size={16} aria-hidden="true" /> Print Receipt</button><button className="btn btn-secondary w-full mt-2" onClick={onClose}>Close</button></div>
    </div>
  </div>
}
