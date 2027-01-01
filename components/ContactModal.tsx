'use client';

import React, { useState, useEffect, useRef } from 'react';
import { X, ArrowUpRight, Copy, Check } from '@phosphor-icons/react';
import {
  CONTACT_MAX_EMAIL,
  CONTACT_MAX_MESSAGE,
  CONTACT_MAX_NAME,
  validateContactField,
} from '@/lib/validation';
import { soundEngine } from '@/lib/audio';

interface ContactModalProps {
  isOpen: boolean;
  onClose: () => void;
}

const RECIPIENT_EMAIL = 'shlok.tiwari.dev@gmail.com';

export default function ContactModal({ isOpen, onClose }: ContactModalProps) {
  const dialogRef = useRef<HTMLDialogElement>(null);
  const copyTimerRef = useRef<number | null>(null);
  const [formData, setFormData] = useState({ name: '', email: '', message: '' });
  const [touched, setTouched] = useState({ name: false, email: false, message: false });
  const [prepared, setPrepared] = useState(false);
  const [copyStatus, setCopyStatus] = useState<'idle' | 'copied' | 'error'>('idle');

  useEffect(() => {
    const dialog = dialogRef.current;
    if (!dialog) return;

    if (isOpen) {
      if (!dialog.open) dialog.showModal();
    } else if (dialog.open) {
      dialog.close();
    }
  }, [isOpen]);

  useEffect(() => {
    return () => {
      if (copyTimerRef.current !== null) window.clearTimeout(copyTimerRef.current);
    };
  }, []);

  const nameError = touched.name ? validateContactField('name', formData.name) : '';
  const emailError = touched.email ? validateContactField('email', formData.email) : '';
  const messageError = touched.message ? validateContactField('message', formData.message) : '';

  const generateMailtoUrl = () => {
    const subject = encodeURIComponent(`[Portfolio Inquiry] ${formData.name.trim() || 'Team'}`);
    const body = encodeURIComponent(
      `From: ${formData.name.trim()} (${formData.email.trim()})\n\n${formData.message.trim()}`
    );
    return `mailto:${RECIPIENT_EMAIL}?subject=${subject}&body=${body}`;
  };

  const handleCopyPayload = async () => {
    const payload = `To: ${RECIPIENT_EMAIL}\nFrom: ${formData.name.trim()} <${formData.email.trim()}>\n\n${formData.message.trim()}`;
    try {
      await navigator.clipboard.writeText(payload);
      soundEngine.playMechanicalClick();
      setCopyStatus('copied');
    } catch {
      setCopyStatus('error');
    }
    if (copyTimerRef.current !== null) window.clearTimeout(copyTimerRef.current);
    copyTimerRef.current = window.setTimeout(() => setCopyStatus('idle'), 2600);
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setTouched({ name: true, email: true, message: true });
    if (validateContactField('name', formData.name)) {
      soundEngine.playHoverBlip(320);
      document.getElementById('contact-name')?.focus();
      return;
    }
    if (validateContactField('email', formData.email)) {
      soundEngine.playHoverBlip(320);
      document.getElementById('contact-email')?.focus();
      return;
    }
    if (validateContactField('message', formData.message)) {
      soundEngine.playHoverBlip(320);
      document.getElementById('contact-message')?.focus();
      return;
    }
    soundEngine.playModalChord();
    setPrepared(true);
  };

  const handleClose = () => {
    soundEngine.playMechanicalClick();
    setPrepared(false);
    setCopyStatus('idle');
    onClose();
  };

  return (
    <dialog
      ref={dialogRef}
      className="arch-dialog"
      aria-labelledby="contact-dialog-title"
      onCancel={(e) => {
        e.preventDefault();
        handleClose();
      }}
      onClick={(e) => {
        if (e.target === dialogRef.current) handleClose();
      }}
    >
      {isOpen && (
        <div className="flex flex-col max-h-[90dvh]">
          <div className="px-6 py-4 border-b border-rule-strong bg-paper-2 flex items-center justify-between gap-4">
            <h2 id="contact-dialog-title" className="font-display text-xl font-bold text-ink">
              Start a Conversation
            </h2>
            <button
              type="button"
              onClick={handleClose}
              className="arch-btn arch-btn-secondary arch-btn-compact"
              aria-label="Close contact dialog"
            >
              <X size={15} aria-hidden="true" />
              <span>Close</span>
            </button>
          </div>

          <div className="p-6 sm:p-8 overflow-y-auto space-y-6">
            <div className="flex flex-wrap gap-2 pb-4 border-b border-rule">
              <a href={`mailto:${RECIPIENT_EMAIL}`} className="arch-btn arch-btn-secondary arch-btn-compact">
                <span>{RECIPIENT_EMAIL}</span>
                <ArrowUpRight size={14} aria-hidden="true" />
              </a>
              <a href="https://github.com/sshloktiwarii" target="_blank" rel="noopener noreferrer" className="arch-btn arch-btn-secondary arch-btn-compact">
                <span>GitHub</span>
                <ArrowUpRight size={14} aria-hidden="true" />
              </a>
              <a href="https://www.linkedin.com/in/shlok-tiwari-36368a3a1/" target="_blank" rel="noopener noreferrer" className="arch-btn arch-btn-secondary arch-btn-compact">
                <span>LinkedIn</span>
                <ArrowUpRight size={14} aria-hidden="true" />
              </a>
            </div>

            {prepared ? (
              <div className="space-y-5">
                <div className="border border-success bg-success-soft p-5 space-y-2">
                  <h3 className="font-display text-lg font-bold text-ink">Draft ready to send</h3>
                  <p className="text-sm text-ink-2">
                    Open your mail client with the prepared message or copy it to your clipboard.
                  </p>
                </div>

                <div className="flex flex-col sm:flex-row gap-2">
                  <a href={generateMailtoUrl()} onClick={() => soundEngine.playMechanicalClick()} className="arch-btn flex-1">
                    <span>Open Mail Client</span>
                    <ArrowUpRight size={15} aria-hidden="true" />
                  </a>
                  <button
                    type="button"
                    onClick={handleCopyPayload}
                    className="arch-btn arch-btn-secondary flex-1"
                    data-state={copyStatus === 'copied' ? 'success' : copyStatus === 'error' ? 'error' : undefined}
                  >
                    {copyStatus === 'copied' ? (
                      <>
                        <Check size={15} weight="bold" aria-hidden="true" />
                        <span>Copied</span>
                      </>
                    ) : copyStatus === 'error' ? (
                      <span>Copy blocked. Use the email link above.</span>
                    ) : (
                      <>
                        <Copy size={15} aria-hidden="true" />
                        <span>Copy Draft</span>
                      </>
                    )}
                  </button>
                </div>

                <button
                  type="button"
                  onClick={() => setPrepared(false)}
                  className="font-sans text-xs font-medium text-muted hover:text-ink underline underline-offset-4 min-h-[44px]"
                >
                  Edit message draft
                </button>
              </div>
            ) : (
              <form onSubmit={handleSubmit} noValidate className="space-y-4">
                <div>
                  <label htmlFor="contact-name" className="block font-sans text-xs uppercase tracking-wider text-ink font-semibold mb-1.5">
                    Your name
                  </label>
                  <input
                    id="contact-name"
                    type="text"
                    autoComplete="name"
                    required
                    maxLength={CONTACT_MAX_NAME}
                    aria-invalid={Boolean(nameError)}
                    aria-describedby={nameError ? 'contact-name-msg' : undefined}
                    value={formData.name}
                    onBlur={() => setTouched((t) => ({ ...t, name: true }))}
                    onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                    placeholder="Priya Nair, Engineering Lead"
                    className="arch-input"
                  />
                  <div id="contact-name-msg" className="min-h-[1lh] mt-1 font-sans text-xs font-medium text-error" aria-live="polite">
                    {nameError}
                  </div>
                </div>

                <div>
                  <label htmlFor="contact-email" className="block font-sans text-xs uppercase tracking-wider text-ink font-semibold mb-1.5">
                    Email address
                  </label>
                  <input
                    id="contact-email"
                    type="email"
                    autoComplete="email"
                    required
                    maxLength={CONTACT_MAX_EMAIL}
                    aria-invalid={Boolean(emailError)}
                    aria-describedby={emailError ? 'contact-email-msg' : undefined}
                    value={formData.email}
                    onBlur={() => setTouched((t) => ({ ...t, email: true }))}
                    onChange={(e) => setFormData({ ...formData, email: e.target.value })}
                    placeholder="name@company.com"
                    className="arch-input"
                  />
                  <div id="contact-email-msg" className="min-h-[1lh] mt-1 font-sans text-xs font-medium text-error" aria-live="polite">
                    {emailError}
                  </div>
                </div>

                <div>
                  <label htmlFor="contact-message" className="block font-sans text-xs uppercase tracking-wider text-ink font-semibold mb-1.5">
                    Role or project note
                  </label>
                  <textarea
                    id="contact-message"
                    required
                    maxLength={CONTACT_MAX_MESSAGE}
                    aria-invalid={Boolean(messageError)}
                    aria-describedby={messageError ? 'contact-message-msg' : undefined}
                    value={formData.message}
                    onBlur={() => setTouched((t) => ({ ...t, message: true }))}
                    onChange={(e) => setFormData({ ...formData, message: e.target.value })}
                    placeholder="Applied AI internship, proxy/systems role, or project scope..."
                    className="arch-input"
                  />
                  <div id="contact-message-msg" className="min-h-[1lh] mt-1 font-sans text-xs font-medium text-error" aria-live="polite">
                    {messageError}
                  </div>
                </div>

                <div className="pt-2 flex flex-wrap gap-2">
                  <button type="submit" className="arch-btn flex-1">
                    Prepare Email Draft
                  </button>
                  <button type="button" onClick={handleClose} className="arch-btn arch-btn-secondary">
                    Cancel
                  </button>
                </div>
              </form>
            )}
          </div>
        </div>
      )}
    </dialog>
  );
}
