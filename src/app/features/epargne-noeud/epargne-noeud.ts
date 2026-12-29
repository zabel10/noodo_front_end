import { Component } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { RouterLink } from '@angular/router';
import { NoodoSaving, SavingsKind, SavingsService } from '../../core/services/savings';

@Component({
  selector: 'app-epargne-noeud',
  standalone: true,
  imports: [CommonModule, FormsModule, RouterLink],
  templateUrl: './epargne-noeud.html',
  styleUrl: './epargne-noeud.css'
})
export class EpargneNoeudComponent {
  tab: 'list' | 'create' = 'list';
  kind: SavingsKind = 'cotisation';
  name = '';
  targetAmount: number | null = null;
  startDate = new Date().toISOString().slice(0, 10);
  endDate = '';
  recipient = '';
  initialAmount: number | null = null;

  savings: NoodoSaving[] = [];
  expandedId: string | null = null;
  addAmounts: Record<string, number | null> = {};
  feedback = '';
  error = '';

  constructor(private savingsService: SavingsService) {
    this.refresh();
  }

  openList(): void {
    this.tab = 'list';
    this.refresh();
  }

  refresh(): void {
    this.savings = this.savingsService.getUserSavings();
  }

  totalSaved(saving: NoodoSaving): number {
    return this.savingsService.getTotalSaved(saving);
  }

  isCompleted(saving: NoodoSaving): boolean {
    return this.savingsService.isCompleted(saving);
  }

  toggleExpand(id: string): void {
    this.expandedId = this.expandedId === id ? null : id;
  }

  createSaving(): void {
    this.feedback = '';
    this.error = '';
    if (!this.name.trim() || !this.targetAmount || this.targetAmount <= 0) {
      this.error = 'Veuillez renseigner le nom et le montant voulu.';
      return;
    }
    if (this.kind === 'depense' && !this.recipient.trim()) {
      this.error = 'Veuillez indiquer le bénéficiaire.';
      return;
    }

    const res = this.savingsService.createSaving({
      kind: this.kind,
      name: this.name,
      targetAmount: Number(this.targetAmount),
      startDate: this.startDate,
      endDate: this.endDate || undefined,
      recipient: this.recipient || undefined,
      initialAmount: this.initialAmount ? Number(this.initialAmount) : 0
    });

    if (!res.ok) {
      this.error = res.error ?? 'Erreur de création.';
      return;
    }

    this.feedback = 'Épargne créée.';
    this.name = '';
    this.targetAmount = null;
    this.endDate = '';
    this.recipient = '';
    this.initialAmount = null;
    this.tab = 'list';
    this.refresh();
    setTimeout(() => (this.feedback = ''), 2500);
  }

  addMoney(savingId: string): void {
    this.feedback = '';
    this.error = '';
    const amount = Number(this.addAmounts[savingId] || 0);
    const res = this.savingsService.addContribution(savingId, amount);
    if (!res.ok) {
      this.error = res.error ?? "Impossible d'ajouter ce montant.";
      return;
    }
    this.addAmounts[savingId] = null;
    this.feedback = 'Montant ajouté.';
    this.refresh();
  }

  removeSaving(savingId: string): void {
    this.feedback = '';
    this.error = '';
    const res = this.savingsService.deleteSaving(savingId);
    if (!res.ok) {
      this.error = res.error ?? 'Suppression impossible.';
      return;
    }
    this.feedback = 'Épargne supprimée.';
    this.refresh();
  }
}