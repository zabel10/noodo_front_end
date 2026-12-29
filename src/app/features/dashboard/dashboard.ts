import { Component } from '@angular/core';
import { Router } from '@angular/router';
import { AuthService, NoodoUser } from '../../core/services/auth';
import { SavingsService } from '../../core/services/savings';

@Component({
  selector: 'app-dashboard',
  standalone: true,
  templateUrl: './dashboard.html',
  styleUrl: './dashboard.css'
})
export class DashboardComponent {
  user: NoodoUser | null;
  unreadCount = 0;

constructor(
  private auth: AuthService,
  private router: Router,
  private savingsService: SavingsService
) {
  this.user = this.auth.getCurrentUser();
  if (!this.user) {
    this.router.navigate(['/login']);
    return;
  }
  this.unreadCount = this.savingsService.getUnreadCount();
}

  goTo(path: string): void {
    this.router.navigate([path]);
  }

  // logout(): void {
  //   this.auth.logout();
  //   this.router.navigate(['/login']);
  // }
}