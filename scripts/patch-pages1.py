import re

def patch(path, pairs):
    s = open(path, encoding='utf-8').read()
    for old, new in pairs:
        if old not in s:
            print('MISS %s: %s' % (path, old[:70]))
            continue
        s = s.replace(old, new, 1)
    open(path, 'w', encoding='utf-8').write(s)


# ---------- Orders ----------
patch('src/pages/Orders.tsx', [
    ("if (!d.customer.trim()) return 'Customer name is required.';",
     "if (!d.customer.trim()) return t('Customer name is required.');"),
    ("return 'Enter a valid email address.';",
     "return t('Enter a valid email address.');"),
    ("if (!(d.amount > 0)) return 'Amount must be greater than zero.';",
     "if (!(d.amount > 0)) return t('Amount must be greater than zero.');"),
    ("{editing ? 'Save changes' : 'Create order'}",
     "{editing ? t('Save changes') : t('Create order')}"),
    ("{s === 'all' ? 'All' : s}",
     "{s === 'all' ? t('All') : t(s)}"),
    ("title={orders.length === 0 ? 'No orders yet' : 'No orders match that filter'}",
     "title={orders.length === 0 ? t('No orders yet') : t('No orders match that filter')}"),
    ("? 'Create the first order and it will show up here and in the overview numbers.'",
     "? t('Create the first order and it will show up here and in the overview numbers.')"),
    (": 'Try a different search term or switch the status filter back to All.'",
     ": t('Try a different search term or switch the status filter back to All.')"),
    ("title={editing ? `Edit ${editing.id}` : 'New order'}",
     "title={editing ? tp('Edit {name}', { name: editing.id }) : t('New order')}"),
    ("{pendingDelete ? `${pendingDelete.id} for ${pendingDelete.customer} will be removed. This cannot be undone.` : ''}",
     "{pendingDelete ? tp('{id} for {customer} will be removed. This cannot be undone.', { id: pendingDelete.id, customer: pendingDelete.customer }) : ''}"),
    ("name: p?.name ?? 'Removed product'",
     "name: p?.name ?? t('Removed product')"),
])

# ---------- Customers ----------
patch('src/pages/Customers.tsx', [
    ("const fail = `Clipboard is blocked here. Copy this link yourself: ${text}`;",
     "const fail = tp('Clipboard is blocked here. Copy this link yourself: {link}', { link: text });"),
    ("{ key: 'plan', header: 'Plan', value: (c) => c.plan, mobileHide: true },",
     "{ key: 'plan', header: t('Plan'), value: (c) => c.plan, mobileHide: true, render: (c) => t(c.plan) },"),
    ("render: (c) => `$${c.mrr}` }", "render: (c) => money(c.mrr) }"),
    ("{ key: 'purchases', header: 'Purchases'", "{ key: 'purchases', header: t('Purchases')"),
    ("{s === 'all' ? 'All' : s.replace('_', ' ')}", "{s === 'all' ? t('All') : t(s).replace('_', ' ')}"),
    ("render: (c) => <Chip tone={c.status}>{c.status.replace('_', ' ')}</Chip>",
     "render: (c) => <Chip tone={c.status}>{t(c.status)}</Chip>"),
])

# ---------- Invoices ----------
patch('src/pages/Invoices.tsx', [
    ("{s === 'all' ? 'All' : s}", "{s === 'all' ? t('All') : t(s)}"),
    ("render: (i) => <Chip tone={i.status}>{i.status}</Chip>",
     "render: (i) => <Chip tone={i.status}>{t(i.status)}</Chip>"),
])

# ---------- Products ----------
patch('src/pages/Products.tsx', [
    ("name: p?.name ?? 'Removed product'", "name: p?.name ?? t('Removed product')"),
    ("return setError('A product needs a name.');", "return setError(t('A product needs a name.'));"),
    ("return setError('Price cannot be negative.');", "return setError(t('Price cannot be negative.'));"),
    ("draft.category.trim() || 'Uncategorised'", "draft.category.trim() || t('Uncategorised')"),
    ("header: 'Product',", "header: t('Product'),"),
    ("{ key: 'price', header: 'Price'", "{ key: 'price', header: t('Price')"),
    ("aria-label={`Edit ${p.name}`}", "aria-label={tp('Edit {name}', { name: p.name })}"),
    ("aria-label={`Delete ${p.name}`}", "aria-label={tp('Delete {name}', { name: p.name })}"),
    ("{editing ? 'Save product' : 'Add product'}", "{editing ? t('Save product') : t('Add product')}"),
    ("{s === 'all' ? 'All' : s}", "{s === 'all' ? t('All') : t(s)}"),
    ("title={editing ? `Edit ${editing.name}` : 'New product'}",
     "title={editing ? tp('Edit {name}', { name: editing.name }) : t('New product')}"),
    ("render: (p) => <Chip tone={p.status}>{p.status}</Chip>",
     "render: (p) => <Chip tone={p.status}>{t(p.status)}</Chip>"),
])

# ---------- shared: status chips elsewhere ----------
for path, old, new in [
    ('src/pages/Orders.tsx', "<Chip tone={o.status}>{o.status}</Chip>", "<Chip tone={o.status}>{t(o.status)}</Chip>"),
    ('src/pages/OrderDetail.tsx', "<Chip tone={order.status}>{order.status}</Chip>", "<Chip tone={order.status}>{t(order.status)}</Chip>"),
    ('src/pages/CustomerDetail.tsx', "<Chip tone={customer.status}>{customer.status.replace('_', ' ')}</Chip>", "<Chip tone={customer.status}>{t(customer.status)}</Chip>"),
    ('src/pages/CustomerDetail.tsx', "<td><Chip tone={o.status}>{o.status}</Chip></td>", "<td><Chip tone={o.status}>{t(o.status)}</Chip></td>"),
    ('src/pages/Team.tsx', "<Chip tone={u.status}>{u.status}</Chip>", "<Chip tone={u.status}>{t(u.status)}</Chip>"),
    ('src/pages/Team.tsx', "<Chip tone={u.role.toLowerCase()}>{u.role}</Chip>", "<Chip tone={u.role.toLowerCase()}>{t(u.role)}</Chip>"),
    ('src/pages/Activity.tsx', "<Chip tone={KIND_TONE[a.kind] ?? 'churned'}>{a.kind}</Chip>", "<Chip tone={KIND_TONE[a.kind] ?? 'churned'}>{t(a.kind)}</Chip>"),
]:
    s = open(path, encoding='utf-8').read()
    if old in s:
        open(path, 'w', encoding='utf-8').write(s.replace(old, new, 1))
    else:
        print('MISS %s: %s' % (path, old[:60]))

print('done')
