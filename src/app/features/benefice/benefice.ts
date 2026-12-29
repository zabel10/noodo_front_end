import { Component } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterLink } from '@angular/router';
import { MoneyRecord, RecordsService } from '../../core/services/records';

interface PeriodSummary {
  label: string;
  sales: number;
  expenses: number;
  profit: number;
}

@Component({
  selector: 'app-benefice',
  standalone: true,
  imports: [CommonModule, RouterLink],
  templateUrl: './benefice.html',
  styleUrl: './benefice.css'
})
export class BeneficeComponent {
  period: 'week' | 'month' = 'week';
  weekSummary: PeriodSummary;
  monthSummary: PeriodSummary;

  constructor(private recordsService: RecordsService) {
    const all = this.recordsService.getAllUserRecords();
    this.weekSummary = this.computeSummary(all, 7, 'Semaine');
    this.monthSummary = this.computeSummary(all, 30, 'Mois');
  }

  private computeSummary(records: MoneyRecord[], days: number, label: string): PeriodSummary {
    const cutoff = new Date();
    cutoff.setHours(0, 0, 0, 0);
    cutoff.setDate(cutoff.getDate() - days);

    const filtered = records.filter(r => new Date(r.date + 'T00:00:00') >= cutoff);
    const sales = filtered
      .filter(r => r.type === 'vente')
      .reduce((sum, r) => sum + Number(r.price || 0), 0);
    const expenses = filtered
      .filter(r => r.type === 'achat')
      .reduce((sum, r) => sum + Number(r.price || 0), 0);

    return { label, sales, expenses, profit: sales - expenses };
  }

  barWidth(value: number, summary: PeriodSummary): number {
    const max = Math.max(summary.sales, summary.expenses, 1);
    return Math.min(100, Math.round((value / max) * 100));
  }
}