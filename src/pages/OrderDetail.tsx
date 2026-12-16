import { Card, Chip, useToast } from '../components/ui';
import { useStore } from '../store';
import { money } from '../lib/money';

/* One order book: the store. Orders and Invoices both link here with store ids. */
type Detail = {
  id: string;
  customer: string;
  email: string;
  plan: string;
  item: string;
  channel: string;
  amount: number;
  status: string;
  date: string;
};

const fmtDate = (iso: string) =>
  new Date(iso).toLocaleDateString('en-GB', { day: '2-digit', month: 'short', year: 'numeric' });

const STEPS = ['Placed', 'Paid', 'Delivered'] as const;

export default function OrderDetail({ id }: { id: string }) {
  const { orders, products } = useStore();
  const toast = useToast();

  const storeOrder = orders.find((o) => o.id === id);
  const order: Detail | null = storeOrder
    ? {
        id: storeOrder.id,
        customer: storeOrder.customer,
        email: storeOrder.email,
        plan: storeOrder.plan,
        item: products.find((p) => p.id === storeOrder.productId)?.name ?? 'Removed product',
        channel: 'Web checkout',
        amount: storeOrder.amount,
        status: storeOrder.status,
        date: storeOrder.date,
      }
    : null;

  if (!order) {
    return (
      <div className="page">
        <div className="page-head">
          <div>
            <h1 className="page-title">Order not found</h1>
            <p className="page-sub">No order matches {id}.</p>
          </div>
          <a className="btn" href="#/orders">Back to orders</a>
        </div>
      </div>
    );
  }

  const subtotal = order.amount;
  const tax = Math.round(subtotal * 0.05 * 100) / 100;
  const total = Math.round((subtotal + tax) * 100) / 100;
  /* A refunded order was placed and paid before the money went back, so it keeps both
   * steps rather than reading as an order that never happened. */
  const refunded = order.status === 'refunded';
  const paid = order.status === 'paid' || refunded;
  const reached = paid ? 2 : order.status === 'pending' ? 1 : 0;
  /* Nothing is in flight on a refunded order, so the third step is simply not reached. */
  const stalled = refunded;
  const invoiceNo = order.id.replace('ORD', 'INV');

  return (
    <div className="page">
      <div className="detail-head">
        <div>
          <div className="detail-title-row">
            <h1 className="page-title">Order {order.id}</h1>
            <Chip tone={order.status}>{order.status}</Chip>
          </div>
          <p className="page-sub">
            {fmtDate(order.date)} · {order.item} · via {order.channel}
          </p>
        </div>
        <div className="detail-actions">
          <a className="btn" href="#/orders">Back</a>
          <button className="btn" onClick={() => window.print()}>Print invoice</button>
          <button className="btn primary" onClick={() => toast(`Invoice ${invoiceNo} queued for ${order.email || 'the customer'}. Nothing leaves this demo.`)}>
            Email invoice
          </button>
        </div>
      </div>

      <Card className="print-hide" title={refunded ? 'Progress · refunded' : 'Progress'}>
        <ol className="steps">
          {STEPS.map((s, i) => (
            <li key={s} className={i < reached ? 'done' : i === reached && !stalled ? 'current' : ''}>
              <span className="step-dot" aria-hidden="true">{i < reached ? '✓' : i + 1}</span>
              <span className="step-label">{s}</span>
            </li>
          ))}
        </ol>
        {refunded && (
          <p className="m-0 mt-2 text-[11.5px] text-muted">
            Paid on {fmtDate(order.date)} and refunded in full afterwards. The invoice keeps the payment because the
            payment really happened.
          </p>
        )}
      </Card>

      <div className="two-col">
        <Card className="invoice-card">
          <div className="invoice" id="invoice">
            <header className="invoice-head">
              <div>
                <div className="invoice-brand">GaberX</div>
                <p>Admin dashboard billing</p>
              </div>
              <div className="invoice-meta">
                <div><span>Invoice</span><strong>{invoiceNo}</strong></div>
                <div><span>Issued</span><strong>{fmtDate(order.date)}</strong></div>
                <div><span>Order</span><strong>{order.id}</strong></div>
              </div>
            </header>

            <div className="invoice-parties">
              <div>
                <span>Billed to</span>
                <strong>{order.customer}</strong>
                <p>{order.email || '—'}</p>
              </div>
              <div>
                <span>Payment</span>
                <strong>Card ending 4242</strong>
                <p>Status: {refunded ? 'paid, then refunded in full' : order.status}</p>
              </div>
            </div>

            <table className="invoice-table">
              <thead>
                <tr>
                  <th>Description</th>
                  <th className="num">Qty</th>
                  <th className="num">Unit</th>
                  <th className="num">Amount</th>
                </tr>
              </thead>
              <tbody>
                <tr>
                  <td>{order.item}</td>
                  <td className="num">1</td>
                  <td className="num">{money(subtotal)}</td>
                  <td className="num">{money(subtotal)}</td>
                </tr>
              </tbody>
            </table>

            <dl className="invoice-totals">
              <div><dt>Subtotal</dt><dd>{money(subtotal)}</dd></div>
              <div><dt>Tax (5%)</dt><dd>{money(tax)}</dd></div>
              <div className="grand"><dt>Total</dt><dd>{money(total)}</dd></div>
            </dl>

            <p className="invoice-foot">
              Thank you for your business. Questions about this invoice go to admin@gaberx.app.
            </p>
          </div>
        </Card>

        <div className="stack print-hide">
          <Card title="Customer">
            <dl className="deflist">
              <div><dt>Name</dt><dd>{order.customer}</dd></div>
              <div><dt>Account</dt><dd>{order.email}</dd></div>
              <div><dt>Plan</dt><dd>{order.plan}</dd></div>
            </dl>
            <a className="btn block" href="#/customers">Open customers</a>
          </Card>
          <Card title="Payment">
            <dl className="deflist">
              <div><dt>Method</dt><dd>Visa ending 4242</dd></div>
              <div><dt>Channel</dt><dd>{order.channel}</dd></div>
              <div><dt>Captured</dt><dd>{paid ? fmtDate(order.date) : 'Not yet'}</dd></div>
              {refunded && <div><dt>Refund</dt><dd>Full, back to the card</dd></div>}
            </dl>
            <button
              className="btn block"
              disabled={refunded}
              onClick={() => toast(order.status === 'paid' ? 'Refund request created.' : 'Nothing to refund on this order.')}
            >
              {refunded ? 'Refunded in full' : order.status === 'paid' ? 'Refund order' : 'Refund unavailable'}
            </button>
          </Card>
        </div>
      </div>
    </div>
  );
}
