import { Injectable } from '@angular/core';

export interface NoodoUser {
  fullName: string;
  username: string;
  gender: 'F' | 'M';
  phone: string;
  password: string;
}

@Injectable({ providedIn: 'root' })
export class AuthService {
  private readonly USERS_KEY = 'noodo_users';
  private readonly SESSION_KEY = 'noodo_current_user';

  private getUsers(): NoodoUser[] {
    const raw = localStorage.getItem(this.USERS_KEY);
    return raw ? JSON.parse(raw) : [];
  }

  register(user: NoodoUser): { ok: boolean; error?: string } {
    if (user.gender === 'M') {
      return {
        ok: false,
        error: "Désolé, la création de compte NOODO est réservée aux femmes."
      };
    }

    const users = this.getUsers();
    const usernameExists = users.some(
      u => u.username.toLowerCase() === user.username.toLowerCase()
    );
    if (usernameExists) {
      return { ok: false, error: "Ce nom d'utilisateur est déjà utilisé." };
    }

    const phoneExists = users.some(u => u.phone === user.phone);
    if (phoneExists) {
      return { ok: false, error: "Ce numéro de téléphone est déjà utilisé." };
    }

    users.push(user);
    localStorage.setItem(this.USERS_KEY, JSON.stringify(users));
    return { ok: true };
  }

  login(username: string, password: string): { ok: boolean; error?: string } {
    const users = this.getUsers();
    const found = users.find(
      u => u.username.toLowerCase() === username.toLowerCase() && u.password === password
    );

    if (!found) {
      return { ok: false, error: "Nom d'utilisateur ou mot de passe incorrect." };
    }

    

    localStorage.setItem(this.SESSION_KEY, JSON.stringify(found));
    return { ok: true };
  }

  updateProfile(updated: Omit<NoodoUser, 'password'>): { ok: boolean; error?: string } {
  const current = this.getCurrentUser();
  if (!current) return { ok: false, error: 'Session expirée.' };

  if (updated.gender === 'M') {
    return { ok: false, error: 'Le compte NOODO est réservé aux femmes.' };
  }

  const users = this.getUsers();
  const usernameTaken = users.some(
    u =>
      u.username.toLowerCase() === updated.username.toLowerCase() &&
      u.username.toLowerCase() !== current.username.toLowerCase()
  );
  if (usernameTaken) {
    return { ok: false, error: "Ce nom d'utilisateur est déjà utilisé." };
  }

  const phoneTaken = users.some(
    u => u.phone === updated.phone && u.username.toLowerCase() !== current.username.toLowerCase()
  );
  if (phoneTaken) {
    return { ok: false, error: 'Ce numéro de téléphone est déjà utilisé.' };
  }

  const idx = users.findIndex(u => u.username.toLowerCase() === current.username.toLowerCase());
  if (idx === -1) return { ok: false, error: 'Compte introuvable.' };

  const merged: NoodoUser = {
    ...users[idx],
    fullName: updated.fullName,
    username: updated.username,
    gender: updated.gender,
    phone: updated.phone
  };

  users[idx] = merged;
  localStorage.setItem(this.USERS_KEY, JSON.stringify(users));
  localStorage.setItem(this.SESSION_KEY, JSON.stringify(merged));
  return { ok: true };
}

deleteAccount(): void {
  const current = this.getCurrentUser();
  if (!current) return;

  const users = this.getUsers().filter(
    u => u.username.toLowerCase() !== current.username.toLowerCase()
  );
  localStorage.setItem(this.USERS_KEY, JSON.stringify(users));
  this.logout();
}

  getCurrentUser(): NoodoUser | null {
    const raw = localStorage.getItem(this.SESSION_KEY);
    return raw ? JSON.parse(raw) : null;
  }

  logout(): void {
    localStorage.removeItem(this.SESSION_KEY);
  }
}