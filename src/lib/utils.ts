import { clsx, type ClassValue } from 'clsx';
import { twMerge } from 'tailwind-merge';

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}

export const API_BASE = '/api/v1';

export const RISK_COLORS: Record<string, string> = {
  SAFE: 'bg-safe text-white',
  LOW: 'bg-low text-white',
  MEDIUM: 'bg-medium text-white',
  HIGH: 'bg-high text-white',
  CRITICAL: 'bg-critical text-white',
};

export const RISK_BORDER_COLORS: Record<string, string> = {
  SAFE: 'border-safe',
  LOW: 'border-low',
  MEDIUM: 'border-medium',
  HIGH: 'border-high',
  CRITICAL: 'border-critical',
};

export const RISK_TEXT_COLORS: Record<string, string> = {
  SAFE: 'text-safe',
  LOW: 'text-low',
  MEDIUM: 'text-medium',
  HIGH: 'text-high',
  CRITICAL: 'text-critical',
};

export function formatDate(dateStr: string): string {
  return new Date(dateStr).toLocaleDateString('en-US', {
    month: 'short',
    day: 'numeric',
    year: 'numeric',
  });
}

export function formatDateTime(dateStr: string): string {
  return new Date(dateStr).toLocaleString('en-US', {
    month: 'short',
    day: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
  });
}

export function sleep(ms: number) {
  return new Promise((resolve) => setTimeout(resolve, ms));
}
