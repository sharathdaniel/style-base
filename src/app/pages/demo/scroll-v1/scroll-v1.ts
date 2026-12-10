import { Component, computed, signal } from '@angular/core';

type Role = 'Owner' | 'Admin' | 'Editor' | 'Viewer';
type Status = 'Active' | 'Invited' | 'Suspended';

interface UserRecord {
  readonly name: string;
  readonly email: string;
  readonly role: Role;
  readonly status: Status;
  readonly lastActive: string;
}

interface User extends UserRecord {
  readonly initials: string;
}

const RAW_USERS: readonly UserRecord[] = [
  {
    name: 'Amara Okafor',
    email: 'amara.okafor@example.com',
    role: 'Owner',
    status: 'Active',
    lastActive: 'Just now',
  },
  {
    name: 'Lucas Moreau',
    email: 'lucas.moreau@example.com',
    role: 'Admin',
    status: 'Active',
    lastActive: '5 min ago',
  },
  {
    name: 'Priya Raman',
    email: 'priya.raman@example.com',
    role: 'Admin',
    status: 'Active',
    lastActive: '12 min ago',
  },
  {
    name: 'Diego Alvarez',
    email: 'diego.alvarez@example.com',
    role: 'Editor',
    status: 'Active',
    lastActive: '1 hour ago',
  },
  {
    name: 'Hannah Becker',
    email: 'hannah.becker@example.com',
    role: 'Editor',
    status: 'Active',
    lastActive: '2 hours ago',
  },
  {
    name: 'Kenji Watanabe',
    email: 'kenji.watanabe@example.com',
    role: 'Editor',
    status: 'Invited',
    lastActive: 'Never',
  },
  {
    name: 'Sofia Rossi',
    email: 'sofia.rossi@example.com',
    role: 'Viewer',
    status: 'Active',
    lastActive: 'Today, 08:15',
  },
  {
    name: 'Noah Fischer',
    email: 'noah.fischer@example.com',
    role: 'Viewer',
    status: 'Suspended',
    lastActive: '14 Oct',
  },
  {
    name: 'Leila Haddad',
    email: 'leila.haddad@example.com',
    role: 'Editor',
    status: 'Active',
    lastActive: 'Yesterday',
  },
  {
    name: 'Mateo Silva',
    email: 'mateo.silva@example.com',
    role: 'Viewer',
    status: 'Active',
    lastActive: 'Yesterday',
  },
  {
    name: 'Grace Liu',
    email: 'grace.liu@example.com',
    role: 'Admin',
    status: 'Active',
    lastActive: 'Yesterday',
  },
  {
    name: 'Oliver Bennett',
    email: 'oliver.bennett@example.com',
    role: 'Editor',
    status: 'Invited',
    lastActive: 'Never',
  },
  {
    name: 'Zara Ahmed',
    email: 'zara.ahmed@example.com',
    role: 'Viewer',
    status: 'Active',
    lastActive: '2 days ago',
  },
  {
    name: 'Elias Novak',
    email: 'elias.novak@example.com',
    role: 'Editor',
    status: 'Active',
    lastActive: '2 days ago',
  },
  {
    name: 'Chloe Martin',
    email: 'chloe.martin@example.com',
    role: 'Viewer',
    status: 'Active',
    lastActive: '3 days ago',
  },
  {
    name: 'Samuel Mensah',
    email: 'samuel.mensah@example.com',
    role: 'Editor',
    status: 'Active',
    lastActive: '3 days ago',
  },
  {
    name: 'Ingrid Larsen',
    email: 'ingrid.larsen@example.com',
    role: 'Viewer',
    status: 'Invited',
    lastActive: 'Never',
  },
  {
    name: 'Rahul Mehta',
    email: 'rahul.mehta@example.com',
    role: 'Editor',
    status: 'Active',
    lastActive: '4 days ago',
  },
  {
    name: 'Emma Kowalski',
    email: 'emma.kowalski@example.com',
    role: 'Viewer',
    status: 'Active',
    lastActive: '5 days ago',
  },
  {
    name: 'Tomás Herrera',
    email: 'tomas.herrera@example.com',
    role: 'Viewer',
    status: 'Suspended',
    lastActive: '30 Sep',
  },
  {
    name: 'Aiko Tanaka',
    email: 'aiko.tanaka@example.com',
    role: 'Editor',
    status: 'Active',
    lastActive: 'Last week',
  },
  {
    name: 'Ben Carter',
    email: 'ben.carter@example.com',
    role: 'Viewer',
    status: 'Active',
    lastActive: 'Last week',
  },
  {
    name: 'Fatima Zahra',
    email: 'fatima.zahra@example.com',
    role: 'Editor',
    status: 'Active',
    lastActive: '28 Nov',
  },
  {
    name: 'Jonas Weber',
    email: 'jonas.weber@example.com',
    role: 'Viewer',
    status: 'Active',
    lastActive: '26 Nov',
  },
  {
    name: 'Maya Patel',
    email: 'maya.patel@example.com',
    role: 'Admin',
    status: 'Active',
    lastActive: '25 Nov',
  },
  {
    name: 'Ethan Brooks',
    email: 'ethan.brooks@example.com',
    role: 'Viewer',
    status: 'Invited',
    lastActive: 'Never',
  },
  {
    name: 'Nadia Petrova',
    email: 'nadia.petrova@example.com',
    role: 'Editor',
    status: 'Active',
    lastActive: '21 Nov',
  },
  {
    name: 'Isaac Cohen',
    email: 'isaac.cohen@example.com',
    role: 'Viewer',
    status: 'Active',
    lastActive: '19 Nov',
  },
  {
    name: 'Lena Schmidt',
    email: 'lena.schmidt@example.com',
    role: 'Viewer',
    status: 'Suspended',
    lastActive: '12 Aug',
  },
  {
    name: 'Kwame Asante',
    email: 'kwame.asante@example.com',
    role: 'Editor',
    status: 'Active',
    lastActive: '14 Nov',
  },
];

function initialsOf(name: string): string {
  return name
    .split(' ')
    .map((part) => part.charAt(0))
    .join('')
    .slice(0, 2)
    .toUpperCase();
}

const USERS: readonly User[] = RAW_USERS.map((user) => ({
  ...user,
  initials: initialsOf(user.name),
}));

@Component({
  selector: 'app-scroll-v1',
  imports: [],
  templateUrl: './scroll-v1.html',
  styleUrl: './scroll-v1.scss',
})
export class ScrollV1 {
  protected readonly users = USERS;

  protected readonly query = signal('');

  protected readonly filtered = computed(() => {
    const q = this.query().trim().toLowerCase();
    if (!q) {
      return this.users;
    }
    return this.users.filter(
      (user) => user.name.toLowerCase().includes(q) || user.email.toLowerCase().includes(q),
    );
  });

  /** Read by the polite status region; empty while no search is active. */
  protected readonly resultText = computed(() =>
    this.query().trim() ? `${this.filtered().length} of ${this.users.length} users` : '',
  );

  protected onSearch(event: Event): void {
    this.query.set((event.target as HTMLInputElement).value);
  }
}
