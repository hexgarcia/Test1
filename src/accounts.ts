export type AccountType =
  | "Asset"
  | "Liability"
  | "Equity"
  | "Income"
  | "Expense";

export interface Account {
  id: string;
  number: string;
  name: string;
  type: AccountType;
}

// A realistic sample chart of accounts for the prototype.
export const ACCOUNTS: Account[] = [
  { id: "1000", number: "1000", name: "Cash - Operating", type: "Asset" },
  { id: "1010", number: "1010", name: "Cash - Payroll", type: "Asset" },
  { id: "1200", number: "1200", name: "Accounts Receivable", type: "Asset" },
  { id: "1300", number: "1300", name: "Prepaid Expenses", type: "Asset" },
  { id: "1400", number: "1400", name: "Inventory", type: "Asset" },
  { id: "1500", number: "1500", name: "Fixed Assets - Equipment", type: "Asset" },
  { id: "1510", number: "1510", name: "Accumulated Depreciation", type: "Asset" },
  { id: "2000", number: "2000", name: "Accounts Payable", type: "Liability" },
  { id: "2100", number: "2100", name: "Credit Card Payable", type: "Liability" },
  { id: "2200", number: "2200", name: "Sales Tax Payable", type: "Liability" },
  { id: "2300", number: "2300", name: "Payroll Liabilities", type: "Liability" },
  { id: "2700", number: "2700", name: "Notes Payable", type: "Liability" },
  { id: "3000", number: "3000", name: "Owner's Equity", type: "Equity" },
  { id: "3100", number: "3100", name: "Retained Earnings", type: "Equity" },
  { id: "3200", number: "3200", name: "Owner's Draw", type: "Equity" },
  { id: "4000", number: "4000", name: "Sales Revenue", type: "Income" },
  { id: "4100", number: "4100", name: "Service Revenue", type: "Income" },
  { id: "4900", number: "4900", name: "Other Income", type: "Income" },
  { id: "5000", number: "5000", name: "Cost of Goods Sold", type: "Expense" },
  { id: "6000", number: "6000", name: "Advertising & Marketing", type: "Expense" },
  { id: "6100", number: "6100", name: "Bank Fees", type: "Expense" },
  { id: "6200", number: "6200", name: "Depreciation Expense", type: "Expense" },
  { id: "6300", number: "6300", name: "Insurance", type: "Expense" },
  { id: "6400", number: "6400", name: "Office Supplies", type: "Expense" },
  { id: "6500", number: "6500", name: "Payroll Expense", type: "Expense" },
  { id: "6600", number: "6600", name: "Rent Expense", type: "Expense" },
  { id: "6700", number: "6700", name: "Repairs & Maintenance", type: "Expense" },
  { id: "6800", number: "6800", name: "Travel & Meals", type: "Expense" },
  { id: "6900", number: "6900", name: "Utilities", type: "Expense" },
];

export const accountById = new Map(ACCOUNTS.map((a) => [a.id, a]));

export function searchAccounts(query: string, limit = 8): Account[] {
  const q = query.trim().toLowerCase();
  if (!q) return ACCOUNTS.slice(0, limit);
  return ACCOUNTS.filter(
    (a) =>
      a.name.toLowerCase().includes(q) || a.number.toLowerCase().includes(q)
  ).slice(0, limit);
}
