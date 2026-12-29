import { Component } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { Router, RouterLink } from '@angular/router';
import { AuthService, NoodoUser } from '../../core/services/auth';

@Component({
  selector: 'app-profil',
  standalone: true,
  imports: [FormsModule, RouterLink],
  templateUrl: './profil.html',
  styleUrl: './profil.css'
})
export class ProfilComponent {
  user: NoodoUser | null;
  form = { fullName: '', username: '', gender: 'F' as 'F' | 'M', phone: '' };
  message = '';
  error = '';

  constructor(private auth: AuthService, private router: Router) {
    this.user = this.auth.getCurrentUser();
    if (!this.user) {
      this.router.navigate(['/login']);
      return;
    }
    this.form = {
      fullName: this.user.fullName,
      username: this.user.username,
      gender: this.user.gender,
      phone: this.user.phone
    };
  }

  save(): void {
    this.message = '';
    this.error = '';
    const res = this.auth.updateProfile(this.form);
    if (!res.ok) {
      this.error = res.error ?? 'Erreur lors de la mise à jour.';
      return;
    }
    this.user = this.auth.getCurrentUser();
    this.message = 'Informations mises à jour.';
  }

  logout(): void {
    this.auth.logout();
    this.router.navigate(['/login']);
  }

  deleteProfile(): void {
    if (!confirm('Voulez-vous vraiment supprimer votre compte et vos informations ?')) return;
    this.auth.deleteAccount();
    this.router.navigate(['/login']);
  }
}