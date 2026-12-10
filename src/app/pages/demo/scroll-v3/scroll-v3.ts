import { Component, ElementRef, computed, signal, viewChild } from '@angular/core';

type Category = 'Apps' | 'Forms' | 'Email' | 'Pages';
type Filter = 'All' | Category;

interface Template {
  readonly id: string;
  readonly title: string;
  readonly description: string;
  readonly category: Category;
  readonly isNew?: boolean;
}

const FILTERS: readonly Filter[] = ['All', 'Apps', 'Forms', 'Email', 'Pages'];

const TEMPLATES: readonly Template[] = [
  {
    id: 'admin-dashboard',
    title: 'Admin dashboard',
    description: 'Sidebar navigation, summary tiles and a recent activity table.',
    category: 'Apps',
  },
  {
    id: 'project-board',
    title: 'Project board',
    description: 'Columns for each stage, with cards you can group by owner.',
    category: 'Apps',
  },
  {
    id: 'settings',
    title: 'Settings',
    description: 'Account, team and billing settings in grouped sections.',
    category: 'Apps',
  },
  {
    id: 'data-table',
    title: 'Data table',
    description: 'Sortable table with filters, bulk actions and pagination.',
    category: 'Apps',
  },
  {
    id: 'calendar',
    title: 'Calendar',
    description: 'Month and week views with an event detail panel.',
    category: 'Apps',
    isNew: true,
  },
  {
    id: 'file-manager',
    title: 'File manager',
    description: 'Folder tree, file list and a details sidebar.',
    category: 'Apps',
  },
  {
    id: 'sign-in',
    title: 'Sign in',
    description: 'Email and password fields with a reset link and error states.',
    category: 'Forms',
  },
  {
    id: 'sign-up',
    title: 'Sign up',
    description: 'Short sign-up with name, email and a terms checkbox.',
    category: 'Forms',
  },
  {
    id: 'checkout',
    title: 'Checkout',
    description: 'Address, delivery and payment steps on a single page.',
    category: 'Forms',
  },
  {
    id: 'contact',
    title: 'Contact',
    description: 'Name, email and message fields with inline validation.',
    category: 'Forms',
  },
  {
    id: 'survey',
    title: 'Survey',
    description: 'Radio and checkbox questions, one section per step.',
    category: 'Forms',
    isNew: true,
  },
  {
    id: 'profile-editor',
    title: 'Profile editor',
    description: 'Photo, personal details and notification preferences.',
    category: 'Forms',
  },
  {
    id: 'welcome-email',
    title: 'Welcome',
    description: 'A short welcome message with one clear next step.',
    category: 'Email',
  },
  {
    id: 'password-reset',
    title: 'Password reset',
    description: 'Reset link, expiry note and a way to get help.',
    category: 'Email',
  },
  {
    id: 'receipt',
    title: 'Receipt',
    description: 'Order summary with line items, tax and total.',
    category: 'Email',
  },
  {
    id: 'weekly-digest',
    title: 'Weekly digest',
    description: 'The top updates of the week in a single column.',
    category: 'Email',
    isNew: true,
  },
  {
    id: 'invitation',
    title: 'Invitation',
    description: 'Workspace invite that shows who sent it and why.',
    category: 'Email',
  },
  {
    id: 'product-update',
    title: 'Product update',
    description: 'Release highlights with a link to the full notes.',
    category: 'Email',
  },
  {
    id: 'pricing',
    title: 'Pricing',
    description: 'Three plans side by side with a feature comparison table.',
    category: 'Pages',
  },
  {
    id: 'changelog',
    title: 'Changelog',
    description: 'Dated entries grouped by version.',
    category: 'Pages',
    isNew: true,
  },
  {
    id: 'documentation',
    title: 'Documentation',
    description: 'Sidebar index, article body and an on-page contents list.',
    category: 'Pages',
  },
  {
    id: 'blog-post',
    title: 'Blog post',
    description: 'A readable article layout with author and date.',
    category: 'Pages',
  },
  {
    id: 'about',
    title: 'About',
    description: 'Team, story and values in short sections.',
    category: 'Pages',
  },
  {
    id: 'not-found',
    title: 'Not found',
    description: 'A plain 404 message with a search field and a home link.',
    category: 'Pages',
  },
];

@Component({
  selector: 'app-scroll-v3',
  templateUrl: './scroll-v3.html',
  styleUrl: './scroll-v3.scss',
})
export class ScrollV3 {
  protected readonly templates = TEMPLATES;
  protected readonly filters = FILTERS;

  protected readonly query = signal('');
  protected readonly category = signal<Filter>('All');

  protected readonly filtered = computed(() => {
    const q = this.query().trim().toLowerCase();
    const category = this.category();
    return this.templates.filter(
      (template) =>
        (category === 'All' || template.category === category) &&
        (!q ||
          template.title.toLowerCase().includes(q) ||
          template.description.toLowerCase().includes(q)),
    );
  });

  protected readonly hasFilters = computed(
    () => this.query().trim() !== '' || this.category() !== 'All',
  );

  private readonly search = viewChild.required<ElementRef<HTMLInputElement>>('search');

  protected onSearch(event: Event): void {
    this.query.set((event.target as HTMLInputElement).value);
  }

  /** The button disables itself, so focus moves to the search field instead of being lost. */
  protected clearFilters(): void {
    this.query.set('');
    this.category.set('All');
    this.search().nativeElement.focus();
  }
}
