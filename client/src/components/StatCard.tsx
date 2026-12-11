import type { ReactNode } from 'react';

interface StatCardProps {
  label: string;
  value: number;
  subtitle?: string;
  icon: ReactNode;
  testId: string;
}

export function StatCard({ label, value, subtitle, icon, testId }: StatCardProps) {
  return (
    <div
      data-testid={testId}
      className="rounded-lg border border-slate-200 bg-white p-5 shadow-sm"
    >
      <div className="flex items-center justify-between gap-3">
        <p className="text-sm font-medium text-slate-600">{label}</p>
        <div className="rounded-md bg-slate-100 p-2 text-slate-600" aria-hidden="true">
          {icon}
        </div>
      </div>
      <p className="mt-3 text-3xl font-semibold tracking-tight text-slate-900" data-testid={`${testId}-value`}>
        {value}
      </p>
      {subtitle ? <p className="mt-1 text-xs text-slate-500">{subtitle}</p> : null}
    </div>
  );
}
