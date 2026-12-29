import { Routes } from '@angular/router';
import { LoginComponent } from './features/login/login';
import { RegisterComponent } from './features/register/register';
import { DashboardComponent } from './features/dashboard/dashboard';
import { ProfilComponent } from './features/profil/profil';
import { NotificationsComponent } from './features/notifications/notifications';
import { EnregistrerComponent } from './features/enregistrer/enregistrer';
import { BeneficeComponent } from './features/benefice/benefice';
import { EpargneNoeudComponent } from './features/epargne-noeud/epargne-noeud';
import { HistoriqueComponent } from './features/historique/historique';

export const routes: Routes = [
  { path: '', redirectTo: 'login', pathMatch: 'full' },
  { path: 'login', component: LoginComponent },
  { path: 'register', component: RegisterComponent },
  { path: 'dashboard', component: DashboardComponent },
  { path: 'profil', component: ProfilComponent },
  { path: 'notifications', component: NotificationsComponent },
  { path: 'enregistrer', component: EnregistrerComponent },
  { path: 'benefice', component: BeneficeComponent },
  { path: 'epargne-noeud', component: EpargneNoeudComponent },
  { path: 'historique', component: HistoriqueComponent },
  { path: '**', redirectTo: 'login' }
];