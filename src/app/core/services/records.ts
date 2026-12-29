import { Injectable } from '@angular/core';
import { AuthService } from './auth';

export type RecordType = 'vente' | 'achat';

export interface MoneyRecord {
  id: string;
  username: string;
  type: RecordType;
  productName: string;
  price: number;
  date: string; // YYYY-MM-DD
  counterpartyName: string; // acheteur ou vendeur
  createdAt: number;
}

@Injectable({ providedIn: 'root' })
export class RecordsService {
  private readonly STORAGE_KEY = 'noodo_records';

  constructor(private auth: AuthService) {}

  private readAll(): MoneyRecord[] {
    const raw = localStorage.getItem(this.STORAGE_KEY);
    return raw ? JSON.parse(raw) : [];
  }

  private writeAll(items: MoneyRecord[]): void {
    localStorage.setItem(this.STORAGE_KEY, JSON.stringify(items));
  }

  addRecord(input: Omit<MoneyRecord, 'id' | 'username' | 'createdAt'>): { ok: boolean; error?: string } {
    const user = this.auth.getCurrentUser();
    if (!user) {
      return { ok: false, error: 'Utilisateur non connecté.' };
    }

    const record: MoneyRecord = {
      ...input,
      id: crypto.randomUUID ? crypto.randomUUID() : String(Date.now()),
      username: user.username,
      createdAt: Date.now()
    };

    const all = this.readAll();
    all.unshift(record);
    this.writeAll(all);
    return { ok: true };
  }

  getLast30DaysRecords(): MoneyRecord[] {
    const user = this.auth.getCurrentUser();
    if (!user) return [];

    const cutoff = new Date();
    cutoff.setHours(0, 0, 0, 0);
    cutoff.setDate(cutoff.getDate() - 30);

    return this.readAll().filter(item => {
      if (item.username.toLowerCase() !== user.username.toLowerCase()) return false;
      const itemDate = new Date(item.date + 'T00:00:00');
      return itemDate >= cutoff;
    });
  }

  getAllUserRecords(): MoneyRecord[] {
    const user = this.auth.getCurrentUser();
    if (!user) return [];
    return this.readAll().filter(
      item => item.username.toLowerCase() === user.username.toLowerCase()
    );
  }
}