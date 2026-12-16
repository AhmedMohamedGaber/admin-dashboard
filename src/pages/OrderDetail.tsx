import { Card, Chip, useToast } from '../components/ui';
import { customers, orders as mockOrders } from '../data/mock';
import { useStore } from '../store';

/* Two sources feed this page: the store, which is what the Orders list and the
 * seeded dashboard use, and the older mock dataset that Invoices still bills from.
 * Resolving both here means neither list can link to an order that reads as missing. */
type Detail = {
  id: string;
  customer: string;
  customerId: string | null;
  email: string;
  plan: string;
  item: string;
  channel: string;
  amount: number;
  status: string;
  date: string;
};

const fmtMoney = (n: number) => `$${n.toFixed(2)}`;
const fmtDate = (iso: string) =>
  new Date(iso).toLocaleDateString('en-GB', { day: '2-digit', month: 'short', year: 'numeric' });

const STEPS = ['Placed', 'Paid', 'Delivered'] as const;

export default function OrderDetail({
  id,
  onOpenCustomer,
}: {
  id: string;
  onOpenCustomer: (id: string) => void;
}) {
  const { orders: storeOrders } = useStore();
  const toast = useToast();

  const storeOrder = storeOrders.find((o) => o.id === id);
  const mockOrder = storeOrder ? undefined : mockOrders.find((o) => o.id === id);

  const order: Detail | null = storeOrder
    ? {
        id: storeOrder.id,
        customer: storeOrder.customer,
        customerId: null,
        email: storeOrder.email,
        plan: storeOrder.plan,
        item: `${storeOrder.plan} plan, one seat`,
        channel: 'Web checkout',
        amount: storeOrder.amount,
        status: storeOrder.status,
        date: storeOrder.date,
      }
    : mockOrder
      ? {
          id: mockOrder.id,
          customer: mockOrder.customer,
          customerId: mockOrder.customerId,
          email: customers.find((c) => c.id === mockOrder.customerId)?.email ?? '',
          plan: customers.find((c) => c.id === mockOrder.customerId)?.plan ?? '—',
          item: mockOrder.item,
          channel: mockOrder.channel,
          amount: mockOrder.amount,
          status: mockOrder.status,
          date: mockOrder.date,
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

  const customer = order.customerId ? customers.find((c) => c.id === order.customerId) : undefined;
  const subtotal = order.amount;
  const tax = Math.round(subtotal * 0.05 * 100) / 100;
  const total = Math.round((subtotal + tax) * 100) / 100;
  const reached = order.status === 'paid' ? 2 : order.status === 'pending' ? 1 : 0;
  const stalled = order.status === 'failed' || order.status === 'refunded';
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
          <button className="btn primary" onClick={() => toast(`Invoice ${invoiceNo} emailed to ${customer?.email ?? 'the customer'}.`)}>
            Email invoice
          </button>
        </div>
      </div>

      <Card className="print-hide" title="Progress">
        <ol className="steps">
          {STEPS.map((s, i) => (
            <li key={s} className={i < reached ? 'done' : i === reached && !stalled ? 'current' : ''}>
              <span className="step-dot" aria-hidden="true">{i < reached ? '✓' : i + 1}</span>
              <span className="step-label">{s}</span>
            </li>
          ))}
        </ol>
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
                <p>{order.email || customer?.email || '—'}</p>
                {customer?.country && <p>{customer.country}</p>}
              </div>
              <div>
                <span>Payment</span>
                <strong>Card ending 4242</strong>
                <p>Status: {order.status}</p>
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
                  <td className="num">{fmtMoney(subtotal)}</td>
                  <td className="num">{fmtMoney(subtotal)}</td>
                </tr>
              </tbody>
            </table>

            <dl className="invoice-totals">
              <div><dt>Subtotal</dt><dd>{fmtMoney(subtotal)}</dd></div>
              <div><dt>Tax (5%)</dt><dd>{fmtMoney(tax)}</dd></div>
              <div className="grand"><dt>Total</dt><dd>{fmtMoney(total)}</dd></div>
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
              <div><dt>Account</dt><dd>{order.customerId ?? order.email}</dd></div>
              <div><dt>Plan</dt><dd>{order.plan}</dd></div>
            </dl>
            {order.customerId ? (
              <button className="btn block" onClick={() => onOpenCustomer(order.customerId as string)}>Open customer profile</button>
            ) : (
              <a className="btn block" href="#/customers">Open customers</a>
            )}
          </Card>
          <Card title="Payment">
            <dl className="deflist">
              <div><dt>Method</dt><dd>Visa ending 4242</dd></div>
              <div><dt>Channel</dt><dd>{order.channel}</dd></div>
              <div><dt>Captured</dt><dd>{order.status === 'paid' ? fmtDate(order.date) : 'Not yet'}</dd></div>
            </dl>
            <button className="btn block" onClick={() => toast(order.status === 'paid' ? 'Refund request created.' : 'Nothing to refund on this order.')}>
              {order.status === 'paid' ? 'Refund order' : 'Refund unavailable'}
            </button>
          </Card>
        </div>
      </div>
    </div>
  );
}
