import { Injectable } from '@angular/core';
import { AuthService } from './auth';
import { RecordsService } from './records';

export type SavingsKind = 'cotisation' | 'depense';

export interface SavingsContribution {
  id: string;
  amount: number;
  date: string; // YYYY-MM-DD
  note?: string;
}

export interface NoodoSaving {
  id: string;
  username: string;
  kind: SavingsKind;
  name: string;
  targetAmount: number;
  startDate: string; // YYYY-MM-DD
  endDate?: string; // YYYY-MM-DD
  recipient?: string; // pour "épargne pour dépense"
  contributions: SavingsContribution[];
  notifiedGoalOrEnd: boolean;
  createdAt: number;
}

export interface NoodoNotification {
  id: string;
  username: string;
  title: string;
  message: string;
  date: string;
  read: boolean;
}

@Injectable({ providedIn: 'root' })
export class SavingsService {
  private readonly SAVINGS_KEY = 'noodo_savings';
  private readonly NOTIFS_KEY = 'noodo_notifications';

  constructor(private auth: AuthService, private recordsService: RecordsService) {}

  


syncProfitNotifications(): void {
  const user = this.auth.getCurrentUser();
  if (!user) return;

  const allRecords = this.recordsService.getAllUserRecords();
  const todayStr = new Date().toISOString().slice(0, 10);

  const todayRecords = allRecords.filter(r => r.date === todayStr);
  const sales = todayRecords
    .filter(r => r.type === 'vente')
    .reduce((sum, r) => sum + Number(r.price || 0), 0);
  const expenses = todayRecords
    .filter(r => r.type === 'achat')
    .reduce((sum, r) => sum + Number(r.price || 0), 0);
  const profit = sales - expenses;

  if (profit <= 0) return;

  const notifs = this.readNotifs();
  const notifKey = `profit-${user.username.toLowerCase()}-${todayStr}-${profit}`;
  const alreadyExists = notifs.some(n => n.id === notifKey);
  if (alreadyExists) return;

  notifs.unshift({
    id: notifKey,
    username: user.username,
    title: 'Bénéfice réalisé !',
    message: `Bravo ! Tu as réalisé un bénéfice de ${profit.toLocaleString('fr-FR')} FCFA aujourd'hui. Continue sur cette belle lancée !`,
    date: todayStr,
    read: false
  });

  this.writeNotifs(notifs);
}

  private readSavings(): NoodoSaving[] {
    const raw = localStorage.getItem(this.SAVINGS_KEY);
    return raw ? JSON.parse(raw) : [];
  }

  private writeSavings(items: NoodoSaving[]): void {
    localStorage.setItem(this.SAVINGS_KEY, JSON.stringify(items));
  }

  private readNotifs(): NoodoNotification[] {
    const raw = localStorage.getItem(this.NOTIFS_KEY);
    return raw ? JSON.parse(raw) : [];
  }

  private writeNotifs(items: NoodoNotification[]): void {
    localStorage.setItem(this.NOTIFS_KEY, JSON.stringify(items));
  }

  getTotalSaved(saving: NoodoSaving): number {
    return saving.contributions.reduce((sum, c) => sum + Number(c.amount || 0), 0);
  }

  isCompleted(saving: NoodoSaving): boolean {
    const total = this.getTotalSaved(saving);
    const today = new Date().toISOString().slice(0, 10);
    const reachedTarget = saving.targetAmount > 0 && total >= saving.targetAmount;
    const reachedEnd = Boolean(saving.endDate && today >= saving.endDate);
    return reachedTarget || reachedEnd;
  }

  getUserSavings(): NoodoSaving[] {
    const user = this.auth.getCurrentUser();
    if (!user) return [];
    const list = this.readSavings().filter(
      s => s.username.toLowerCase() === user.username.toLowerCase()
    );
    return list.map(s => this.checkAndNotify(s));
  }

  createSaving(input: {
    kind: SavingsKind;
    name: string;
    targetAmount: number;
    startDate: string;
    endDate?: string;
    recipient?: string;
    initialAmount?: number;
  }): { ok: boolean; error?: string } {
    const user = this.auth.getCurrentUser();
    if (!user) return { ok: false, error: 'Utilisateur non connecté.' };

    const contributions: SavingsContribution[] = [];
    if (input.initialAmount && input.initialAmount > 0) {
      contributions.push({
        id: this.uid(),
        amount: Number(input.initialAmount),
        date: new Date().toISOString().slice(0, 10),
        note: 'Dépôt initial'
      });
    }

    const saving: NoodoSaving = {
      id: this.uid(),
      username: user.username,
      kind: input.kind,
      name: input.name.trim(),
      targetAmount: Number(input.targetAmount),
      startDate: input.startDate,
      endDate: input.endDate || undefined,
      recipient: input.recipient?.trim() || undefined,
      contributions,
      notifiedGoalOrEnd: false,
      createdAt: Date.now()
    };

    const all = this.readSavings();
    all.unshift(saving);
    this.writeSavings(all);
    this.checkAndNotify(saving);
    return { ok: true };
  }

  addContribution(savingId: string, amount: number, note?: string): { ok: boolean; error?: string } {
    if (amount <= 0) return { ok: false, error: 'Le montant doit être supérieur à 0.' };
    const all = this.readSavings();
    const idx = all.findIndex(s => s.id === savingId);
    if (idx === -1) return { ok: false, error: 'Épargne introuvable.' };

    all[idx].contributions.unshift({
      id: this.uid(),
      amount: Number(amount),
      date: new Date().toISOString().slice(0, 10),
      note: note?.trim() || undefined
    });

    this.writeSavings(all);
    this.checkAndNotify(all[idx]);
    return { ok: true };
  }

  deleteSaving(savingId: string): { ok: boolean; error?: string } {
    const all = this.readSavings();
    const target = all.find(s => s.id === savingId);
    if (!target) return { ok: false, error: 'Épargne introuvable.' };

    if (!this.isCompleted(target)) {
      return {
        ok: false,
        error: "Vous ne pouvez supprimer cette épargne que lorsqu'elle est arrivée à terme."
      };
    }

    const remaining = all.filter(s => s.id !== savingId);
    this.writeSavings(remaining);
    return { ok: true };
  }

  getUserNotifications(): NoodoNotification[] {
    const user = this.auth.getCurrentUser();
    if (!user) return [];
    return this.readNotifs().filter(
      n => n.username.toLowerCase() === user.username.toLowerCase()
    );
  }

  getUnreadCount(): number {
    return this.getUserNotifications().filter(n => !n.read).length;
  }

  markAllNotificationsRead(): void {
    const user = this.auth.getCurrentUser();
    if (!user) return;
    const all = this.readNotifs().map(n =>
      n.username.toLowerCase() === user.username.toLowerCase() ? { ...n, read: true } : n
    );
    this.writeNotifs(all);
  }

  private checkAndNotify(saving: NoodoSaving): NoodoSaving {
    if (saving.notifiedGoalOrEnd) return saving;

    const total = this.getTotalSaved(saving);
    const today = new Date().toISOString().slice(0, 10);
    const reachedTarget = saving.targetAmount > 0 && total >= saving.targetAmount;
    const reachedEnd = Boolean(saving.endDate && today >= saving.endDate);

    if (!reachedTarget && !reachedEnd) return saving;

    const allNotifs = this.readNotifs();
    allNotifs.unshift({
      id: this.uid(),
      username: saving.username,
      title: saving.kind === 'cotisation' ? 'Cotisation terminée' : 'Épargne arrivée à terme',
      message: reachedTarget
        ? `Montant voulu atteint pour "${saving.name}".`
        : `Date de fin atteinte pour "${saving.name}".`,
      date: today,
      read: false
    });
    this.writeNotifs(allNotifs);

    const allSavings = this.readSavings();
    const idx = allSavings.findIndex(s => s.id === saving.id);
    if (idx !== -1) {
      allSavings[idx].notifiedGoalOrEnd = true;
      this.writeSavings(allSavings);
      return allSavings[idx];
    }
    return saving;
  }

  private uid(): string {
    return typeof crypto !== 'undefined' && crypto.randomUUID
      ? crypto.randomUUID()
      : `${Date.now()}-${Math.random().toString(36).slice(2, 8)}`;
  }
}

