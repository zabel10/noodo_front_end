# NOODO — Application Web de Gestion et d'Épargne pour les Femmes

> **« Nouez aujourd'hui. Prospérez demain. »**

NOODO transforme le nœud de pagne traditionnel en une identité financière digitale simple, légère et accessible. Cette application web (Angular, mobile-first) permet aux commerçantes, femmes actives et femmes au foyer de suivre leurs ventes et dépenses au quotidien, de visualiser leur bénéfice réel et de sécuriser leur épargne grâce aux **Nœuds**.

---

## Fonctionnalités implémentées

### Authentification & Profil
- **Connexion (`/login`)** : authentification par nom d'utilisateur et mot de passe.
- **Inscription (`/register`)** : création de compte avec contrôle d'unicité (nom d'utilisateur et numéro de téléphone) et restriction d'accès (plateforme réservée aux femmes).
- **Profil (`/profil`)** : consultation, modification des informations personnelles, déconnexion et suppression de compte.

### Tableau de bord (`/dashboard`)
- Navigation épurée mobile-first autour de **4 grandes cartes** (Enregistrer, Bénéfice, Épargne/Nœud, Historique).
- Barre supérieure avec accès rapide au **Profil** et aux **Notifications** (avec compteur de messages non lus).

### Enregistrer (`/enregistrer`)
- Saisie d'opérations (**Vendu / Acheté**) : produit, prix (FCFA), date, nom et prénom de l'acheteur ou du vendeur.
- Redirection automatique vers **Mes enregistrements** après validation.
- Affichage des opérations des **30 derniers jours** et calcul du **total des dépenses**.

### Bénéfice (`/benefice`)
- Visualisation du bénéfice net sur la **semaine** (7 jours) et le **mois** (30 jours).
- Comparaison visuelle entre les **Acquis (Ventes)** et les **Dépenses (Achats)** issus des enregistrements.

### Épargne / Nœuds (`/epargne-noeud`)
- Deux modes d'épargne :
  - **Cotisation** : date de début, date de fin (ou montant total voulu), dépôts progressifs.
  - **Épargne pour dépense** : nom du projet, montant voulu, bénéficiaire / fournisseur, dépôts progressifs.
- Détail des différents versements au clic sur une épargne.
- **Suppression autorisée uniquement lorsqu'une épargne est arrivée à terme** (date de fin ou montant cible atteint).

### Historique (`/historique`)
- Journal de toutes les transactions liées aux épargnes (nom, catégorie *Cotisation* ou *Épargne pour dépense*, montant, date).
- Filtrage par catégorie et calcul du montant total affiché.

### Notifications (`/notifications`)
- Alerte automatique lorsqu'une **cotisation ou épargne atteint son terme** (montant cible ou date de fin).
- **Notification de bénéfice** avec message d'encouragement lorsqu'un bénéfice positif est réalisé sur la journée.

---

## Architecture du projet

```text
src/app/
├── core/
│   └── services/
│       ├── auth.ts        # Gestion utilisateurs, session, unicité
│       ├── records.ts     # Ventes / achats sur 30 jours
│       └── savings.ts     # Épargnes, cotisations, notifications
├── features/
│   ├── login/                     # Page de connexion
│   ├── register/                  # Page d'inscription
│   ├── dashboard/                 # Accueil après connexion (4 cartes)
│   ├── profil/                    # Gestion du profil utilisateur
│   ├── enregistrer/               # Saisie & liste des ventes/achats
│   ├── benefice/                  # Bénéfices semaine / mois
│   ├── epargne-noeud/             # Cotisations & épargnes pour dépenses
│   ├── historique/                # Historique filtrable des épargnes
│   └── notifications/             # Alertes de terme & encouragements
├── app.routes.ts                  # Configuration du routage
└── styles.css                     # Charte graphique NOODO
```

---

## Identité visuelle

| Rôle | Couleur | Code |
| :--- | :--- | :--- |
| Orange principal (actions, montants) | Orange | `#FF7900` |
| Bleu principal (titres, en-tête, logo) | Bleu nuit | `#14305C` |
| Bleu secondaire (liens) | Bleu royal | `#1D4E9E` |
| Fond clair | Crème | `#FFF4E6` |
| Texte principal | Gris foncé | `#1F2937` |

---

## Prérequis et installation

- **Node.js** (version LTS recommandée)
- **Angular CLI** (`npm install -g @angular/cli`)

```bash
# 1. Cloner le dépôt
git clone 

# 2. Entrer dans le dossier
cd noodo_front_end

# 3. Installer les dépendances
npm install

# 4. Lancer l'application en local
ng serve
```

Ouvrez ensuite votre navigateur sur `http://localhost:4200`.

### Build de production

```bash
ng build
```

Les fichiers compilés seront générés dans le dossier `dist/`.

---

## Note sur le stockage des données

La version actuelle utilise le `localStorage` du navigateur pour permettre de tester l'ensemble des parcours utilisateur sans serveur backend. L'architecture modulaire des services (`AuthService`, `RecordsService`, `SavingsService`) est prête pour le branchement sur l'API REST backend.

---

## Équipe projet

| Membre | Rôle |
| :--- | :--- |
| **YONABA Fadilatou** | Cheffe de projet (Coordination) |
| **NASSARA Sanga Alex** | Backend Developer (API & logique métier) |
| **COMPAORE Fabrice** | UI/UX Designer (Maquettes) |
| **NABALOUM A. Latif Z.** | Frontend Developer (Angular UI) |
| **TRAORE Abdoul Rachid** | QA Tester (Tests & qualité) |

---

## Conformité & Contexte

Le projet NOODO est conçu dans le respect des principes de la **loi n° 001-2021/AN du 30 mars 2021** relative à la protection des données à caractère personnel au Burkina Faso (contrôle assuré par la **CIL**).