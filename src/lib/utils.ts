import { clsx, type ClassValue } from 'clsx';
import { twMerge } from 'tailwind-merge';

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}

export function formatCurrency(amount: number) {
  return new Intl.NumberFormat('es-MX', {
    style: 'currency',
    currency: 'MXN',
  }).format(amount);
}

export function calculatePrice(cost: number, margin: number) {
  return cost + (cost * margin / 100);
}

export function calculateMargin(cost: number, price: number) {
  if (cost === 0) return 0;
  return ((price - cost) / cost) * 100;
}
