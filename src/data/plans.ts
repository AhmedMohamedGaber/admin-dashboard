import { t } from '../i18n';
export type PlanId = 'starter' | 'growth' | 'business';

export type Plan = {
  id: PlanId;
  name: string;
  seat: number;
  blurb: string;
  perks: string[];
};

/* One catalogue, used by Billing and by Pricing so the two pages can never
 * quote different prices for the same plan. */
export const PLANS: Plan[] = [
  { id: 'starter', name: t('Starter'), seat: 9, blurb: 'For one shop finding its feet', perks: ['1 store', '10k orders a month', 'Email support'] },
  { id: 'growth', name: t('Growth'), seat: 24, blurb: 'For a team shipping weekly', perks: ['3 stores', '100k orders a month', 'Priority support', 'Custom reports'] },
  { id: 'business', name: t('Business'), seat: 79, blurb: 'For a group running several brands', perks: ['Unlimited stores', '1M orders a month', 'Dedicated manager', 'SSO and audit log'] },
];

export const COMPARISON: { group: string; rows: { label: string; values: [string, string, string] }[] }[] = [
  {
    group: 'Selling',
    rows: [
      { label: 'Stores', values: ['1', '3', 'Unlimited'] },
      { label: 'Orders a month', values: ['10k', '100k', '1M'] },
      { label: 'Products', values: ['500', '10k', 'Unlimited'] },
    ],
  },
  {
    group: t('Team'),
    rows: [
      { label: 'Seats', values: ['3', '25', 'Unlimited'] },
      { label: 'Roles and permissions', values: ['—', 'Yes', 'Yes'] },
      { label: 'SSO and audit log', values: ['—', '—', 'Yes'] },
    ],
  },
  {
    group: 'Support',
    rows: [
      { label: 'Email support', values: ['Yes', 'Yes', 'Yes'] },
      { label: 'Priority queue', values: ['—', 'Yes', 'Yes'] },
      { label: 'Dedicated manager', values: ['—', '—', 'Yes'] },
    ],
  },
];
