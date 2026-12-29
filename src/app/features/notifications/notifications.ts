import { Component } from '@angular/core';
import { RouterLink } from '@angular/router';
import { NoodoNotification, SavingsService } from '../../core/services/savings';

@Component({
  selector: 'app-notifications',
  standalone: true,
  imports: [RouterLink],
  templateUrl: './notifications.html',
  styleUrl: './notifications.css'
})
export class NotificationsComponent {
  notifications: NoodoNotification[] = [];

  constructor(private savingsService: SavingsService) {
    this.savingsService.syncProfitNotifications();
    this.notifications = this.savingsService.getUserNotifications();
    this.savingsService.markAllNotificationsRead();
  }
}