import { Component } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { Router, RouterLink } from '@angular/router';
import { AuthService } from '../../core/services/auth';

@Component({
  selector: 'app-register',
  standalone: true,
  imports: [FormsModule, RouterLink],
  templateUrl: './register.html',
  styleUrl: './register.css'
})
export class RegisterComponent {
  fullName = '';
  username = '';
  gender: 'F' | 'M' = 'F';
  phone = '';
  password = '';
  confirmPassword = '';
  errorMessage = '';
  successMessage = '';

  constructor(private auth: AuthService, private router: Router) {}

  onSubmit(): void {
    this.errorMessage = '';
    this.successMessage = '';

    if (this.gender === 'M') {
      this.errorMessage = "Désolé, la création de compte NOODO est réservée aux femmes.";
      return;
    }

    if (this.password !== this.confirmPassword) {
      this.errorMessage = "Les mots de passe ne correspondent pas.";
      return;
    }

    const res = this.auth.register({
      fullName: this.fullName.trim(),
      username: this.username.trim(),
      gender: this.gender,
      phone: this.phone.trim(),
      password: this.password
    });

    if (!res.ok) {
      this.errorMessage = res.error ?? 'Impossible de créer le compte.';
      return;
    }

    this.successMessage = 'Compte créé avec succès ! Redirection...';
    setTimeout(() => this.router.navigate(['/login']), 1200);
  }
}