import { Component, ElementRef, computed, signal, viewChild } from '@angular/core';

interface MessageRecord {
  readonly id: number;
  readonly sender: string;
  readonly email: string;
  readonly subject: string;
  /** List label: a time today, then a weekday, then a date. */
  readonly time: string;
  /** Full date for the open message. */
  readonly date: string;
  readonly unread: boolean;
  readonly paragraphs: readonly string[];
  /** Sign-off name; defaults to the sender's first name. */
  readonly signature?: string;
}

interface InboxMessage extends MessageRecord {
  readonly initials: string;
  readonly snippet: string;
  readonly signOff: string;
}

const RAW_MESSAGES: readonly MessageRecord[] = [
  {
    id: 1,
    sender: 'Lucas Moreau',
    email: 'lucas.moreau@example.com',
    subject: 'Q1 roadmap draft for review',
    time: '09:42',
    date: 'Thu 10 Dec, 09:42',
    unread: false,
    paragraphs: [
      'The first draft of the Q1 roadmap is ready. I kept it to three themes so we can say no to other work more easily.',
      'First, onboarding. New workspaces take too long to reach their first shared project. We want a guided setup that gets a team there in under ten minutes.',
      'Second, permissions. Admins keep asking for a role between Editor and Viewer. We plan to add a Commenter role and a log of every role change.',
      'Third, search. Results should cover comments and attachments, not only titles. This depends on the indexing work the platform team started in November.',
      'Out of scope for now: the desktop app refresh and custom fields. Both are worth doing, but neither fits next to the three themes above.',
      'Each theme has a short brief in the shared folder with goals, risks and a rough estimate. The estimates are wide on purpose, so please read them as ranges.',
      'For onboarding, the biggest risk is the import step. Teams that bring data from other tools drop off there more than anywhere else.',
      'For permissions, we need to agree what a Commenter can see in shared links. Support has collected a dozen real cases we can test the rules against.',
      'For search, the main question is cost. Indexing attachments will grow storage, and finance has asked for a forecast before we commit.',
      'Could you read the permissions brief before Monday? You know the admin feedback better than anyone, and I would like your view on the Commenter role.',
      'We will walk through the whole draft at the planning meeting on Tuesday. Bring questions, and anything you think is missing.',
    ],
  },
  {
    id: 2,
    sender: 'Priya Raman',
    email: 'priya.raman@example.com',
    subject: 'Design review moved to Friday',
    time: '08:15',
    date: 'Thu 10 Dec, 08:15',
    unread: true,
    paragraphs: [
      'The design review for the settings page is now on Friday at 14:00. Same room, same agenda.',
      'If Friday does not work for you, reply and I will find another slot.',
    ],
  },
  {
    id: 3,
    sender: 'Billing',
    email: 'billing@example.com',
    subject: 'Your November invoice is ready',
    time: '07:58',
    date: 'Thu 10 Dec, 07:58',
    unread: true,
    paragraphs: [
      'Your invoice for November is ready to download from the billing page. The total is the same as last month.',
      'Payment will be taken from the card on file on 15 December.',
    ],
    signature: 'The billing team',
  },
  {
    id: 4,
    sender: 'Diego Alvarez',
    email: 'diego.alvarez@example.com',
    subject: 'Re: Staging deploy failed',
    time: 'Yesterday',
    date: 'Wed 9 Dec, 18:20',
    unread: true,
    paragraphs: [
      'The staging deploy failed on a missing environment variable. I added it and the second run passed.',
      'No action needed on your side. I will add a check so this fails earlier next time.',
    ],
  },
  {
    id: 5,
    sender: 'Hannah Becker',
    email: 'hannah.becker@example.com',
    subject: 'Notes from the customer call',
    time: 'Yesterday',
    date: 'Wed 9 Dec, 15:04',
    unread: false,
    paragraphs: [
      'Thanks for joining the call with the Northwind team. Their main request is bulk export of reports, ideally as CSV.',
      'I added it to the feedback board with their quotes.',
    ],
  },
  {
    id: 6,
    sender: 'Kenji Watanabe',
    email: 'kenji.watanabe@example.com',
    subject: 'Thanks for the invite',
    time: 'Yesterday',
    date: 'Wed 9 Dec, 10:31',
    unread: false,
    paragraphs: [
      'I just accepted the invite. Thanks for setting up my account so quickly.',
      'Is there a good place to start reading about how the team works?',
    ],
  },
  {
    id: 7,
    sender: 'Sofia Rossi',
    email: 'sofia.rossi@example.com',
    subject: 'Copy for the pricing page',
    time: 'Tue',
    date: 'Tue 8 Dec, 16:47',
    unread: false,
    paragraphs: [
      'Here is the revised copy for the pricing page. I cut each plan description to one line.',
      'Let me know if the Team plan still reads clearly.',
    ],
  },
  {
    id: 8,
    sender: 'Leila Haddad',
    email: 'leila.haddad@example.com',
    subject: 'Accessibility audit results',
    time: 'Tue',
    date: 'Tue 8 Dec, 11:12',
    unread: true,
    paragraphs: [
      'The audit found 14 issues, most of them missing labels on icon buttons. None of them block the release.',
      'I filed each one with steps to reproduce.',
    ],
  },
  {
    id: 9,
    sender: 'Mateo Silva',
    email: 'mateo.silva@example.com',
    subject: 'Lunch on Thursday?',
    time: 'Tue',
    date: 'Tue 8 Dec, 09:05',
    unread: false,
    paragraphs: [
      'A few of us are getting lunch on Thursday at the place near the station. Want to join?',
    ],
  },
  {
    id: 10,
    sender: 'Security',
    email: 'security@example.com',
    subject: 'New sign-in from Firefox on Windows',
    time: 'Mon',
    date: 'Mon 7 Dec, 22:18',
    unread: true,
    paragraphs: [
      'We noticed a new sign-in to your account from Firefox on Windows. If this was you, there is nothing to do.',
      'If it was not you, change your password and review your active sessions.',
    ],
    signature: 'The security team',
  },
  {
    id: 11,
    sender: 'Oliver Bennett',
    email: 'oliver.bennett@example.com',
    subject: 'Contract renewal',
    time: 'Mon',
    date: 'Mon 7 Dec, 14:40',
    unread: false,
    paragraphs: [
      'The renewal with Contoso is due at the end of the month. Their usage grew by about a third this year.',
      'I suggest we offer them the annual plan.',
    ],
  },
  {
    id: 12,
    sender: 'Zara Ahmed',
    email: 'zara.ahmed@example.com',
    subject: 'Survey results are in',
    time: 'Mon',
    date: 'Mon 7 Dec, 10:02',
    unread: false,
    paragraphs: [
      'We got 312 responses to the satisfaction survey. The overall score went up from last quarter.',
      'The full summary is in the research folder.',
    ],
  },
  {
    id: 13,
    sender: 'Elias Novak',
    email: 'elias.novak@example.com',
    subject: 'Re: API rate limits',
    time: '6 Dec',
    date: 'Sun 6 Dec, 19:25',
    unread: false,
    paragraphs: [
      'We can raise the limit for their workspace to 600 requests a minute without changing their plan.',
      'I will make the change on Monday unless you object.',
    ],
  },
  {
    id: 14,
    sender: 'Chloe Martin',
    email: 'chloe.martin@example.com',
    subject: 'Photos from the offsite',
    time: '5 Dec',
    date: 'Sat 5 Dec, 12:10',
    unread: false,
    paragraphs: [
      'I uploaded the photos from the offsite to the shared album. There are a few good ones of the whole team.',
    ],
  },
  {
    id: 15,
    sender: 'Samuel Mensah',
    email: 'samuel.mensah@example.com',
    subject: 'Bug: export button does nothing',
    time: '5 Dec',
    date: 'Sat 5 Dec, 09:48',
    unread: true,
    paragraphs: [
      'Clicking Export on the reports page does nothing in Safari. It works in Chrome and Firefox.',
      'I can reproduce it every time and attached a recording to the ticket.',
    ],
  },
  {
    id: 16,
    sender: 'Ingrid Larsen',
    email: 'ingrid.larsen@example.com',
    subject: 'Holiday schedule',
    time: '4 Dec',
    date: 'Fri 4 Dec, 16:00',
    unread: false,
    paragraphs: [
      'The office will be closed from 24 December to 1 January. Support will run on a small rota.',
      'Please add your availability to the shared calendar by Friday.',
    ],
  },
  {
    id: 17,
    sender: 'Rahul Mehta',
    email: 'rahul.mehta@example.com',
    subject: 'Database migration plan',
    time: '4 Dec',
    date: 'Fri 4 Dec, 11:36',
    unread: false,
    paragraphs: [
      'The move to the new database cluster is planned for the weekend of 13 December. We expect about ten minutes of read-only time.',
    ],
  },
  {
    id: 18,
    sender: 'Emma Kowalski',
    email: 'emma.kowalski@example.com',
    subject: 'Feedback on the new dashboard',
    time: '3 Dec',
    date: 'Thu 3 Dec, 15:22',
    unread: false,
    paragraphs: [
      'Three customers mentioned the new dashboard this week, all of them positively. One asked for a dark theme for the charts.',
    ],
  },
  {
    id: 19,
    sender: 'Aiko Tanaka',
    email: 'aiko.tanaka@example.com',
    subject: 'Release notes draft',
    time: '3 Dec',
    date: 'Thu 3 Dec, 09:14',
    unread: false,
    paragraphs: [
      'The release notes for version 4.2 are ready for review. This time I grouped the changes by area.',
    ],
  },
  {
    id: 20,
    sender: 'Ben Carter',
    email: 'ben.carter@example.com',
    subject: 'Re: Office keys',
    time: '2 Dec',
    date: 'Wed 2 Dec, 17:55',
    unread: false,
    paragraphs: [
      'I left the spare keys at the front desk. Ask for the envelope with your name on it.',
    ],
  },
  {
    id: 21,
    sender: 'Fatima Zahra',
    email: 'fatima.zahra@example.com',
    subject: 'Interview panel next week',
    time: '2 Dec',
    date: 'Wed 2 Dec, 10:40',
    unread: false,
    paragraphs: [
      'Could you join the interview panel for the frontend role next Wednesday? It is a one-hour session.',
    ],
  },
  {
    id: 22,
    sender: 'Jonas Weber',
    email: 'jonas.weber@example.com',
    subject: 'Quarterly numbers',
    time: '1 Dec',
    date: 'Tue 1 Dec, 13:30',
    unread: false,
    paragraphs: [
      'The quarterly numbers are final. Revenue is slightly ahead of plan and churn is down.',
      'Slides for the all-hands are in the finance folder.',
    ],
  },
  {
    id: 23,
    sender: 'Maya Patel',
    email: 'maya.patel@example.com',
    subject: 'Permissions request',
    time: '30 Nov',
    date: 'Mon 30 Nov, 16:12',
    unread: false,
    paragraphs: [
      'Could you give the support team Editor access to the help center project? They need to update a few articles.',
    ],
  },
  {
    id: 24,
    sender: 'Nadia Petrova',
    email: 'nadia.petrova@example.com',
    subject: 'Conference talk accepted',
    time: '28 Nov',
    date: 'Sat 28 Nov, 11:03',
    unread: false,
    paragraphs: [
      'Our talk on design tokens was accepted for the spring conference. Thanks for your help with the abstract.',
    ],
  },
  {
    id: 25,
    sender: 'Kwame Asante',
    email: 'kwame.asante@example.com',
    subject: 'Mobile team update',
    time: '27 Nov',
    date: 'Fri 27 Nov, 15:45',
    unread: false,
    paragraphs: [
      'Quick update: the mobile team shipped offline mode to beta testers this week. Early feedback is good.',
    ],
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

function toInboxMessage(record: MessageRecord): InboxMessage {
  return {
    ...record,
    initials: initialsOf(record.sender),
    snippet: record.paragraphs[0] ?? '',
    signOff: record.signature ?? record.sender.split(' ')[0] ?? record.sender,
  };
}

const MESSAGES: readonly InboxMessage[] = RAW_MESSAGES.map(toInboxMessage);

/** Same bound as breakpoint-down(sm) in scroll-v2.scss: below it the panes stack. */
const STACKED_QUERY = '(width < 768px)';

@Component({
  selector: 'app-scroll-v2',
  imports: [],
  templateUrl: './scroll-v2.html',
  styleUrl: './scroll-v2.scss',
})
export class ScrollV2 {
  protected readonly messages = signal<readonly InboxMessage[]>(MESSAGES);

  protected readonly selectedId = signal<number | null>(MESSAGES[0]?.id ?? null);

  protected readonly selected = computed(
    () => this.messages().find((message) => message.id === this.selectedId()) ?? null,
  );

  protected readonly unreadCount = computed(
    () => this.messages().filter((message) => message.unread).length,
  );

  /** Text of the polite status region (archive results). */
  protected readonly announcement = signal('');

  private readonly subject = viewChild<ElementRef<HTMLElement>>('subject');
  private readonly readerBody = viewChild<ElementRef<HTMLElement>>('readerBody');
  private readonly stacked = globalThis.matchMedia(STACKED_QUERY);

  protected open(id: number): void {
    this.show(id);
    this.readerBody()?.nativeElement.scrollTo({ top: 0 });

    // Stacked panes: the message is below the whole list, so take the user to it.
    if (this.stacked.matches) {
      const heading = this.subject()?.nativeElement;
      heading?.focus({ preventScroll: true });
      heading?.scrollIntoView({ block: 'start' });
    }
  }

  protected archive(id: number): void {
    const list = this.messages();
    const archived = list.find((message) => message.id === id);
    if (!archived) {
      return;
    }
    const index = list.indexOf(archived);
    const remaining = list.filter((message) => message.id !== id);
    this.messages.set(remaining);

    const next = remaining[index] ?? remaining[index - 1] ?? null;
    this.show(next ? next.id : null);
    this.readerBody()?.nativeElement.scrollTo({ top: 0 });
    this.announcement.set(`Archived: ${archived.subject}`);
  }

  /** Selects a message and marks it read. */
  private show(id: number | null): void {
    this.selectedId.set(id);
    if (id === null) {
      return;
    }
    this.messages.update((list) =>
      list.map((message) =>
        message.id === id && message.unread ? { ...message, unread: false } : message,
      ),
    );
  }
}
