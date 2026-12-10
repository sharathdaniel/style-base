import { Component } from '@angular/core';
import { RouterLink, RouterLinkActive } from '@angular/router';
import { IconComponent } from '../../icons/icon.component';

interface SidebarItem {
  readonly label: string;
  readonly path: string;
  readonly icon: string;
}

/** One entry per scroll layout demo; each is a screen of the same sample app. */
const ITEMS: readonly SidebarItem[] = [
  { label: 'Users', path: '/demo/scroll-v1', icon: 'icon-users' },
  { label: 'Inbox', path: '/demo/scroll-v2', icon: 'icon-inbox' },
  { label: 'Templates', path: '/demo/scroll-v3', icon: 'icon-grid' },
];

@Component({
  selector: 'app-sidebar',
  imports: [RouterLink, RouterLinkActive, IconComponent],
  templateUrl: './sidebar.html',
  styleUrl: './sidebar.scss',
})
export class Sidebar {
  protected readonly items = ITEMS;
}
