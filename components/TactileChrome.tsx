'use client';

import React, { useEffect, useMemo, useRef, useState } from 'react';
import { MagnifyingGlass, X, Command } from '@phosphor-icons/react';
import { soundEngine } from '@/lib/audio';

export interface CommandItem {
  id: string;
  label: string;
  category: 'Navigation' | 'Projects' | 'Lab' | 'Actions';
  shortcut?: string;
  hint?: string;
  action: () => void;
}

interface CommandPaletteProps {
  isOpen: boolean;
  onClose: () => void;
  items: CommandItem[];
}

export function CommandPalette({ isOpen, onClose, items }: CommandPaletteProps) {
  const dialogRef = useRef<HTMLDialogElement>(null);
  const inputRef = useRef<HTMLInputElement>(null);
  const listRef = useRef<HTMLDivElement>(null);
  const [query, setQuery] = useState('');
  const [selectedIndex, setSelectedIndex] = useState(0);

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q) return items;
    return items.filter(
      (item) =>
        item.label.toLowerCase().includes(q) ||
        item.category.toLowerCase().includes(q) ||
        (item.hint && item.hint.toLowerCase().includes(q))
    );
  }, [items, query]);

  useEffect(() => {
    const dialog = dialogRef.current;
    if (!dialog) return;
    if (isOpen) {
      if (!dialog.open) dialog.showModal();
      requestAnimationFrame(() => inputRef.current?.focus());
    } else if (dialog.open) {
      dialog.close();
    }
  }, [isOpen]);

  useEffect(() => {
    const active = listRef.current?.querySelector<HTMLElement>(`[data-opt-idx="${selectedIndex}"]`);
    active?.scrollIntoView({ block: 'nearest' });
  }, [selectedIndex]);

  const handleClose = () => {
    setQuery('');
    setSelectedIndex(0);
    onClose();
  };

  const runSelected = (idx: number) => {
    const item = filtered[idx];
    if (!item) return;
    soundEngine.playMechanicalClick();
    handleClose();
    item.action();
  };

  const activeItem = filtered[selectedIndex];

  return (
    <dialog
      ref={dialogRef}
      className="arch-dialog arch-dialog--palette"
      aria-label="Command palette"
      onCancel={(e) => {
        e.preventDefault();
        handleClose();
      }}
      onClick={(e) => {
        if (e.target === dialogRef.current) handleClose();
      }}
    >
      {isOpen && (
        <div
          className="flex flex-col max-h-[76dvh]"
          onKeyDown={(e) => {
            if (e.key === 'ArrowDown') {
              e.preventDefault();
              setSelectedIndex((prev) => (filtered.length ? (prev + 1) % filtered.length : 0));
            } else if (e.key === 'ArrowUp') {
              e.preventDefault();
              setSelectedIndex((prev) => (filtered.length ? (prev - 1 + filtered.length) % filtered.length : 0));
            } else if (e.key === 'Enter' && filtered.length > 0) {
              e.preventDefault();
              runSelected(selectedIndex);
            }
          }}
        >
          <div className="flex items-center gap-3 px-4 py-3 border-b border-rule bg-paper-2">
            <MagnifyingGlass size={16} weight="bold" className="text-accent shrink-0" aria-hidden="true" />
            <input
              ref={inputRef}
              type="text"
              role="combobox"
              aria-expanded="true"
              aria-controls="palette-listbox"
              aria-activedescendant={activeItem ? `palette-opt-${activeItem.id}` : undefined}
              value={query}
              onChange={(e) => {
                setQuery(e.target.value);
                setSelectedIndex(0);
              }}
              placeholder="Jump to system, lab tab, theme, or copy curl resume..."
              aria-label="Search commands"
              className="w-full min-h-[44px] bg-transparent outline-none text-sm font-sans text-ink placeholder:text-muted"
            />
            <button
              type="button"
              onClick={handleClose}
              className="min-w-[44px] min-h-[44px] inline-flex items-center justify-center text-muted hover:text-ink"
              aria-label="Close command palette"
            >
              <X size={16} weight="bold" aria-hidden="true" />
            </button>
          </div>

          <div
            ref={listRef}
            id="palette-listbox"
            className="flex-1 overflow-y-auto divide-y divide-rule"
            role="listbox"
          >
            {filtered.length === 0 ? (
              <div className="p-6 text-center font-sans text-xs text-muted">
                No commands match &quot;{query}&quot;
              </div>
            ) : (
              filtered.map((item, idx) => {
                const active = idx === selectedIndex;
                return (
                  <button
                    key={item.id}
                    id={`palette-opt-${item.id}`}
                    data-opt-idx={idx}
                    type="button"
                    role="option"
                    aria-selected={active}
                    onMouseEnter={() => setSelectedIndex(idx)}
                    onClick={() => runSelected(idx)}
                    className={`w-full min-h-[48px] text-left px-4 py-2.5 flex items-center justify-between gap-3 transition-colors ${
                      active ? 'bg-accent text-accent-ink' : 'bg-paper text-ink hover:bg-paper-2'
                    }`}
                  >
                    <div className="flex items-center gap-3 min-w-0">
                      <span
                        className={`font-sans text-xs font-semibold uppercase tracking-wider px-1.5 py-0.5 shrink-0 ${
                          active ? 'bg-paper text-ink' : 'bg-paper-2 text-muted'
                        }`}
                      >
                        {item.category}
                      </span>
                      <span className="font-sans text-sm font-medium truncate">{item.label}</span>
                    </div>
                    <div className="flex items-center gap-2 shrink-0">
                      {item.hint && (
                        <span className={`hidden sm:inline font-mono text-xs ${active ? 'text-accent-ink' : 'text-muted'}`}>
                          {item.hint}
                        </span>
                      )}
                      {item.shortcut && (
                        <kbd className={active ? 'kbd-cap kbd-cap-active' : 'kbd-cap'}>
                          {item.shortcut}
                        </kbd>
                      )}
                    </div>
                  </button>
                );
              })
            )}
          </div>

          <div className="px-4 py-2.5 border-t border-rule bg-paper-2 flex flex-wrap items-center justify-between gap-2 font-sans text-xs text-muted">
            <span className="inline-flex items-center gap-2">
              <kbd className="kbd-cap">↑</kbd>
              <kbd className="kbd-cap">↓</kbd>
              <span>move</span>
              <kbd className="kbd-cap">↵</kbd>
              <span>run</span>
              <kbd className="kbd-cap">Esc</kbd>
              <span>close</span>
            </span>
            <span className="inline-flex items-center gap-1.5">
              <Command size={12} aria-hidden="true" />
              <span>Keyboard Shell</span>
            </span>
          </div>
        </div>
      )}
    </dialog>
  );
}

interface ShortcutHelpProps {
  isOpen: boolean;
  onClose: () => void;
  singleKeyEnabled?: boolean;
  onToggleSingleKey?: () => void;
}

const CHORDS = [
  { key: '⌘K', desc: 'Open command palette (always enabled)' },
  { key: '/', desc: 'Open command palette (single-key)' },
  { key: 'J / K', desc: 'Step next / previous circuit node' },
  { key: 'R', desc: 'Open resume dock' },
  { key: 'C', desc: 'Open contact dialog' },
  { key: 'T', desc: 'Toggle light / dark theme' },
  { key: 'M', desc: 'Mute / unmute UI audio' },
  { key: '?', desc: 'Toggle shortcut sheet' },
];

export function ShortcutHelpModal({
  isOpen,
  onClose,
  singleKeyEnabled = false,
  onToggleSingleKey,
}: ShortcutHelpProps) {
  const dialogRef = useRef<HTMLDialogElement>(null);

  useEffect(() => {
    const dialog = dialogRef.current;
    if (!dialog) return;
    if (isOpen) {
      if (!dialog.open) dialog.showModal();
    } else if (dialog.open) {
      dialog.close();
    }
  }, [isOpen]);

  return (
    <dialog
      ref={dialogRef}
      className="arch-dialog arch-dialog--palette"
      aria-labelledby="shortcut-modal-title"
      onCancel={(e) => {
        e.preventDefault();
        onClose();
      }}
      onClick={(e) => {
        if (e.target === dialogRef.current) onClose();
      }}
    >
      {isOpen && (
        <div>
          <div className="px-5 py-3.5 border-b border-rule flex items-center justify-between bg-paper-2">
            <h2 id="shortcut-modal-title" className="font-sans text-xs font-bold uppercase tracking-wider text-ink">
              Keyboard Chords
            </h2>
            <button
              type="button"
              onClick={onClose}
              className="min-w-[44px] min-h-[44px] inline-flex items-center justify-center text-muted hover:text-ink"
              aria-label="Close shortcuts dialog"
            >
              <X size={16} weight="bold" aria-hidden="true" />
            </button>
          </div>
          {onToggleSingleKey && (
            <div className="px-5 py-3 border-b border-rule bg-paper-3 flex items-center justify-between gap-4">
              <span className="text-xs text-ink-2">
                Single-key shortcuts (off by default for WCAG 2.1.4)
              </span>
              <button
                type="button"
                aria-pressed={singleKeyEnabled}
                onClick={onToggleSingleKey}
                className={`arch-btn arch-btn-compact ${singleKeyEnabled ? '' : 'arch-btn-secondary'}`}
              >
                {singleKeyEnabled ? 'On' : 'Off'}
              </button>
            </div>
          )}
          <div className="divide-y divide-rule">
            {CHORDS.map((c) => (
              <div key={c.key} className="px-5 py-3 flex items-center justify-between gap-4">
                <span className="text-sm text-ink-2">{c.desc}</span>
                <kbd className="kbd-cap shrink-0">{c.key}</kbd>
              </div>
            ))}
          </div>
        </div>
      )}
    </dialog>
  );
}
