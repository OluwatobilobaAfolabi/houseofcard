const formatter = new Intl.NumberFormat("en-NG", { maximumFractionDigits: 0 });
export const naira = (amount: number) => `₦${formatter.format(amount)}`;
