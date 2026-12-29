import { Component } from '@angular/core';
import { Router } from '@angular/router';
import { AuthService, NoodoUser } from '../../core/services/auth';

@Component({
  selector: 'app-accueil',
  standalone: true,
  template: `
    <div class="container-mobile">
      <div class="card">
        <h2 style="color: var(--noodo-navy)">Bienvenue {{ user?.fullName }}</h2>
        <p style="margin: 12px 0">Connexion réussie ! Cette page sera complétée à l'étape suivante.</p>
        <button class="btn-secondary" (click)="logout()">Se déconnecter</button>
      </div>
    </div>
  `
})
export class AccueilComponent {
  user: NoodoUser | null;

  constructor(private auth: AuthService, private router: Router) {
    this.user = this.auth.getCurrentUser();
    if (!this.user) {
      this.router.navigate(['/login']);
    }
  }

  logout(): void {
    this.auth.logout();
    this.router.navigate(['/login']);
  }
}