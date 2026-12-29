import { Component } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { RouterLink } from '@angular/router';
import { MoneyRecord, RecordType, RecordsService } from '../../core/services/records';

@Component({
  selector: 'app-enregistrer',
  standalone: true,
  imports: [CommonModule, FormsModule, RouterLink],
  templateUrl: './enregistrer.html',
  styleUrl: './enregistrer.css'
})
export class EnregistrerComponent {
  mode: 'list' | 'form' = 'list';
  type: RecordType = 'vente';
  productName = '';
  price: number | null = null;
  date = new Date().toISOString().slice(0, 10);
  counterpartyName = '';
  feedback = '';

  records30Days: MoneyRecord[] = [];
  totalExpenses = 0;

  constructor(private recordsService: RecordsService) {
    this.refreshList();
  }

  switchToList(): void {
    this.mode = 'list';
    this.refreshList();
  }

  refreshList(): void {
    this.records30Days = this.recordsService.getLast30DaysRecords();
    this.totalExpenses = this.records30Days
      .filter(r => r.type === 'achat')
      .reduce((acc, r) => acc + Number(r.price || 0), 0);
  }

  submitRecord(): void {
    if (!this.productName.trim() || !this.price || this.price <= 0 || !this.counterpartyName.trim()) {
      return;
    }
    const res = this.recordsService.addRecord({
      type: this.type,
      productName: this.productName.trim(),
      price: Number(this.price),
      date: this.date,
      counterpartyName: this.counterpartyName.trim()
    });
    if (res.ok) {
      this.feedback = 'Enregistrement ajouté.';
      this.productName = '';
      this.price = null;
      this.counterpartyName = '';
      this.switchToList(); // <-- bascule directement vers "Mes enregistrements" et recharge la liste
      setTimeout(() => (this.feedback = ''), 2500);
    }
  }
}