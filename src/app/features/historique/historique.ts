import { Component } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { RouterLink } from '@angular/router';
import { SavingsKind, SavingsService } from '../../core/services/savings';

interface SavingHistoryItem {
  id: string;
  savingName: string;
  kind: SavingsKind;
  amount: number;
  date: string;
  note?: string;
}

@Component({
  selector: 'app-historique',
  standalone: true,
  imports: [CommonModule, FormsModule, RouterLink],
  templateUrl: './historique.html',
  styleUrl: './historique.css'
})
export class HistoriqueComponent {
  filterKind: 'all' | SavingsKind = 'all';
  items: SavingHistoryItem[] = [];
  totalAmount = 0;

  constructor(private savingsService: SavingsService) {
    this.refresh();
  }

  refresh(): void {
    const savings = this.savingsService.getUserSavings();
    const flat: SavingHistoryItem[] = [];

    for (const s of savings) {
      if (this.filterKind !== 'all' && s.kind !== this.filterKind) continue;
      for (const c of s.contributions) {
        flat.push({
          id: c.id,
          savingName: s.name,
          kind: s.kind,
          amount: Number(c.amount || 0),
          date: c.date,
          note: c.note
        });
      }
    }

    flat.sort((a, b) => b.date.localeCompare(a.date));
    this.items = flat;
    this.totalAmount = flat.reduce((sum, i) => sum + i.amount, 0);
  }
}