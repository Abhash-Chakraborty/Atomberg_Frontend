import * as Dialog from '@radix-ui/react-dialog';
import { Command } from 'cmdk';
import {
  AudioWaveform,
  ArrowRight,
  Bell,
  BookOpenText,
  ChartNoAxesCombined,
  ChevronDown,
  CircleGauge,
  FileText,
  Menu,
  Radar,
  Rows3,
  Search,
  Settings2,
  Sparkles,
  X,
} from 'lucide-react';
import { useEffect, useState } from 'react';
import { NavLink, Outlet, useLocation, useNavigate } from 'react-router-dom';

import { useMarketData } from '../../lib/data';
import { cn, formatDate } from '../../lib/utils';
import { Button } from '../ui/button';
import {
  DropdownMenu,
  DropdownMenuCheckboxItem,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from '../ui/dropdown-menu';
import { Sheet, SheetClose, SheetContent, SheetDescription, SheetTitle, SheetTrigger } from '../ui/sheet';

const navItems = [
  { to: '/', label: 'Overview', caption: 'Operating picture', icon: CircleGauge },
  { to: '/signals', label: 'Signal explorer', caption: 'Search the evidence', icon: Radar },
  { to: '/priorities', label: 'Priorities', caption: 'Decisions and owners', icon: ChartNoAxesCombined },
  { to: '/competitors', label: 'Competitors', caption: 'Pressure by category', icon: Sparkles },
  { to: '/briefing', label: 'Briefing studio', caption: 'Executive memo', icon: FileText },
];

export function AppShell() {
  const [commandOpen, setCommandOpen] = useState(false);
  const [compactMode, setCompactMode] = useState(false);
  const location = useLocation();
  const navigate = useNavigate();
  const { pipeline, error } = useMarketData();

  useEffect(() => {
    function onKeyDown(event: KeyboardEvent) {
      if ((event.metaKey || event.ctrlKey) && event.key.toLowerCase() === 'k') {
        event.preventDefault();
        setCommandOpen((open) => !open);
      }
    }
    document.addEventListener('keydown', onKeyDown);
    return () => document.removeEventListener('keydown', onKeyDown);
  }, []);

  return (
    <div className={cn('min-h-screen bg-background text-ink', compactMode && 'compact-density')}>
      <header className="sticky top-0 z-40 border-b border-border/80 bg-white/92 backdrop-blur-xl">
        <div className="mx-auto flex h-18 max-w-[1600px] items-center gap-4 px-4 sm:px-6 lg:px-10">
          <Sheet>
            <SheetTrigger asChild>
              <Button variant="ghost" size="icon" aria-label="Open navigation">
                <Menu className="size-5" />
              </Button>
            </SheetTrigger>
            <SheetContent>
              <SheetTitle className="font-display text-3xl tracking-tight">Market OS</SheetTitle>
              <SheetDescription className="mt-2 max-w-xs text-sm text-white/55">
                Evidence-led product intelligence for Atomberg.
              </SheetDescription>
              <nav className="mt-14 flex flex-1 flex-col">
                {navItems.map((item, index) => (
                  <SheetClose asChild key={item.to}>
                    <NavLink
                      to={item.to}
                      end={item.to === '/'}
                      className={({ isActive }) =>
                        cn(
                          'group flex items-center gap-4 border-t border-white/12 py-5 text-white/58 transition-colors hover:text-white',
                          isActive && 'text-white',
                        )
                      }
                    >
                      <span className="font-mono text-xs text-coral">0{index + 1}</span>
                      <item.icon className="size-5" />
                      <span>
                        <strong className="block text-lg font-normal">{item.label}</strong>
                        <small className="text-white/42">{item.caption}</small>
                      </span>
                      <ArrowRight className="ml-auto size-4 opacity-0 transition group-hover:translate-x-1 group-hover:opacity-100" />
                    </NavLink>
                  </SheetClose>
                ))}
              </nav>
              <div className="border-t border-white/12 pt-5 text-xs text-white/45">
                Pipeline updated {formatDate(pipeline?.run?.completed_at)}
              </div>
            </SheetContent>
          </Sheet>

          <NavLink to="/" className="mr-auto flex items-center gap-3">
            <span className="relative grid size-10 place-items-center rounded-full bg-deep-green text-white">
              <AudioWaveform className="size-5" aria-hidden="true" />
              <span className="absolute -bottom-0.5 -right-0.5 size-3 rounded-full border-2 border-white bg-coral" />
            </span>
            <span className="hidden sm:block">
              <strong className="block text-sm font-medium leading-none">Voice of Market</strong>
              <small className="text-xs text-muted">Product intelligence</small>
            </span>
          </NavLink>

          <button
            onClick={() => setCommandOpen(true)}
            className="hidden h-10 min-w-72 items-center gap-3 rounded-full border border-border bg-stone/45 px-4 text-left text-sm text-muted transition hover:border-slate md:flex"
          >
            <Search className="size-4 shrink-0" />
            <span>Search workspace</span>
            <kbd className="ml-auto inline-flex items-center gap-1.5 rounded-md border border-border bg-white px-2 py-1 font-mono text-[10px] leading-none">
              <span aria-label="Command">⌘</span>
              <span>K</span>
            </kbd>
          </button>

          <Button variant="ghost" size="icon" aria-label="Notifications">
            <Bell className="size-4" />
          </Button>

          <DropdownMenu>
            <DropdownMenuTrigger asChild>
              <Button variant="outline" className="hidden sm:flex">
                Workspace <ChevronDown className="size-3.5" />
              </Button>
            </DropdownMenuTrigger>
            <DropdownMenuContent align="end">
              <DropdownMenuLabel>Workspace controls</DropdownMenuLabel>
              <DropdownMenuItem onSelect={() => navigate('/briefing')}>
                <BookOpenText className="size-4" /> Open latest briefing
              </DropdownMenuItem>
              <DropdownMenuItem onSelect={() => navigate('/signals')}>
                <Search className="size-4" /> Search all signals
              </DropdownMenuItem>
              <DropdownMenuSeparator />
              <DropdownMenuCheckboxItem checked={compactMode} onCheckedChange={setCompactMode}>
                <Rows3 className="size-4 text-slate" />
                <span>Compact data density</span>
              </DropdownMenuCheckboxItem>
              <DropdownMenuItem>
                <Settings2 className="size-4" /> Workspace settings
              </DropdownMenuItem>
            </DropdownMenuContent>
          </DropdownMenu>
        </div>
      </header>

      <main key={location.pathname} className="page-enter mx-auto max-w-[1600px] px-4 py-8 sm:px-6 lg:px-10 lg:py-12">
        <Outlet />
      </main>

      {error ? (
        <div className="fixed bottom-5 right-5 z-50 max-w-md rounded-xl bg-ink px-4 py-3 text-sm text-white shadow-xl">
          {error}
        </div>
      ) : null}

      <CommandPalette open={commandOpen} onOpenChange={setCommandOpen} />
    </div>
  );
}

function CommandPalette({ open, onOpenChange }: { open: boolean; onOpenChange: (open: boolean) => void }) {
  const navigate = useNavigate();

  function go(path: string) {
    navigate(path);
    onOpenChange(false);
  }

  return (
    <Dialog.Root open={open} onOpenChange={onOpenChange}>
      <Dialog.Portal>
        <Dialog.Overlay className="fixed inset-0 z-50 bg-black/35 backdrop-blur-sm" />
        <Dialog.Content className="fixed left-1/2 top-[16vh] z-50 w-[calc(100%-2rem)] max-w-2xl -translate-x-1/2 overflow-hidden rounded-2xl border border-white/10 bg-ink text-white shadow-2xl outline-none">
          <Dialog.Title className="sr-only">Search workspace</Dialog.Title>
          <Command className="flex flex-col">
            <div className="flex items-center border-b border-white/10 px-5">
              <Search className="size-5 text-white/45" />
              <Command.Input
                autoFocus
                placeholder="Go to a page or workflow..."
                className="h-16 flex-1 bg-transparent px-4 text-base outline-none placeholder:text-white/35"
              />
              <Dialog.Close className="grid size-9 place-items-center rounded-full hover:bg-white/10">
                <X className="size-4" />
              </Dialog.Close>
            </div>
            <Command.List className="max-h-[360px] overflow-y-auto p-2">
              <Command.Empty className="p-8 text-center text-sm text-white/45">No result found.</Command.Empty>
              <Command.Group
                heading="Navigate"
                className="[&_[cmdk-group-heading]]:px-3 [&_[cmdk-group-heading]]:py-2 [&_[cmdk-group-heading]]:font-mono [&_[cmdk-group-heading]]:text-[10px] [&_[cmdk-group-heading]]:uppercase [&_[cmdk-group-heading]]:tracking-widest [&_[cmdk-group-heading]]:text-white/35"
              >
                {navItems.map((item) => (
                  <Command.Item
                    key={item.to}
                    onSelect={() => go(item.to)}
                    className="flex cursor-default items-center gap-3 rounded-xl px-3 py-3 text-sm outline-none data-[selected=true]:bg-white/10"
                  >
                    <item.icon className="size-4 text-coral" />
                    <span>{item.label}</span>
                    <small className="ml-auto text-white/35">{item.caption}</small>
                  </Command.Item>
                ))}
              </Command.Group>
            </Command.List>
          </Command>
        </Dialog.Content>
      </Dialog.Portal>
    </Dialog.Root>
  );
}
