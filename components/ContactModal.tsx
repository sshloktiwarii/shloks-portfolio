'use client';

import React, { useState, useEffect, useRef } from 'react';
import { X, ArrowUpRight, Copy, Check } from '@phosphor-icons/react';
import { soundEngine } from '@/lib/audio';

interface ContactModalProps {
  isOpen: boolean;
  onClose: () => void;
}

const RECIPIENT_EMAIL = 'shlok.tiwari.dev@gmail.com';

export default function ContactModal({ isOpen, onClose }: ContactModalProps) {
  const dialogRef = useRef<HTMLDialogElement>(null);
  const [formData, setFormData] = useState({
    name: '',
    email: '',
    message: '',
  });
  const [touched, setTouched] = useState({
    name: false,
    email: false,
    message: false,
  });
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [prepared, setPrepared] = useState(false);
  const [copied, setCopied] = useState(false);

  useEffect(() => {
    const dialog = dialogRef.current;
    if (!dialog) return;

    if (isOpen) {
      if (!dialog.open) dialog.showModal();
    } else if (dialog.open) {
      dialog.close();
    }
  }, [isOpen]);

  const validateField = (field: 'name' | 'email' | 'message', val: string): string => {
    const trimmed = val.trim();
    if (field === 'name' && !trimmed) {
      return 'Name is missing. Add your name or team so I know who reached out.';
    }
    if (field === 'email') {
      if (!trimmed) return 'Email address is missing. Add a return address for replies.';
      if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(trimmed)) {
        return 'Email format is invalid. Use a standard address like name@company.com.';
      }
    }
    if (field === 'message' && !trimmed) {
      return 'Message is empty. Include a brief note about the role or project scope.';
    }
    return '';
  };

  const nameError = touched.name ? validateField('name', formData.name) : '';
  const emailError = touched.email ? validateField('email', formData.email) : '';
  const messageError = touched.message ? validateField('message', formData.message) : '';

  const generateMailtoUrl = () => {
    const subject = encodeURIComponent(
      `[Portfolio Inquiry] ${formData.name.trim() || 'Team'}`
    );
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
      setCopied(true);
      setTimeout(() => setCopied(false), 2500);
    } catch {
      // Clipboard blocked
    }
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setTouched({ name: true, email: true, message: true });

    const e1 = validateField('name', formData.name);
    const e2 = validateField('email', formData.email);
    const e3 = validateField('message', formData.message);
    if (e1 || e2 || e3) {
      soundEngine.playHoverBlip(320);
      return;
    }

    soundEngine.playMechanicalClick();
    setIsSubmitting(true);
    setTimeout(() => {
      setIsSubmitting(false);
      setPrepared(true);
      soundEngine.playModalChord();
    }, 280);
  };

  const handleClose = () => {
    soundEngine.playMechanicalClick();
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
        if (e.target === dialogRef.current) {
          handleClose();
        }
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
            {/* Direct Channels */}
            <div className="flex flex-wrap gap-2 pb-4 border-b border-rule">
              <a
                href={`mailto:${RECIPIENT_EMAIL}`}
                className="arch-btn arch-btn-secondary arch-btn-compact"
              >
                <span>{RECIPIENT_EMAIL}</span>
                <ArrowUpRight size={14} aria-hidden="true" />
              </a>
              <a
                href="https://github.com/sshloktiwarii"
                target="_blank"
                rel="noopener noreferrer"
                className="arch-btn arch-btn-secondary arch-btn-compact"
              >
                <span>GitHub</span>
                <ArrowUpRight size={14} aria-hidden="true" />
              </a>
              <a
                href="https://www.linkedin.com/in/shlok-tiwari-36368a3a1/"
                target="_blank"
                rel="noopener noreferrer"
                className="arch-btn arch-btn-secondary arch-btn-compact"
              >
                <span>LinkedIn</span>
                <ArrowUpRight size={14} aria-hidden="true" />
              </a>
            </div>

            {prepared ? (
              <div className="space-y-5">
                <div className="border border-success bg-success-soft p-5 space-y-2">
                  <h3 className="font-display text-lg font-bold text-ink">
                    Draft ready to send
                  </h3>
                  <p className="text-sm text-ink-2">
                    Open your mail client with the prepared draft or copy the message to paste anywhere.
                  </p>
                </div>

                <div className="flex flex-col sm:flex-row gap-2">
                  <a
                    href={generateMailtoUrl()}
                    onClick={() => soundEngine.playMechanicalClick()}
                    className="arch-btn flex-1"
                  >
                    <span>Open Mail Client</span>
                    <ArrowUpRight size={15} aria-hidden="true" />
                  </a>
                  <button
                    type="button"
                    onClick={handleCopyPayload}
                    className="arch-btn arch-btn-secondary flex-1"
                    data-state={copied ? 'success' : undefined}
                  >
                    {copied ? (
                      <>
                        <Check size={15} weight="bold" aria-hidden="true" />
                        <span>Copied</span>
                      </>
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
                  <label
                    htmlFor="contact-name"
                    className="block font-sans text-xs uppercase tracking-wider text-ink font-semibold mb-1.5"
                  >
                    Your name
                  </label>
                  <input
                    id="contact-name"
                    type="text"
                    required
                    aria-required="true"
                    aria-invalid={Boolean(nameError)}
                    aria-describedby="contact-name-msg"
                    value={formData.name}
                    onBlur={() => setTouched((t) => ({ ...t, name: true }))}
                    onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                    placeholder="Alex Rivera, Founder at Acme Labs"
                    className="arch-input"
                  />
                  <div
                    id="contact-name-msg"
                    className="min-h-[1.25rem] mt-1 font-sans text-xs font-medium text-error"
                    aria-live="polite"
                  >
                    {nameError}
                  </div>
                </div>

                <div>
                  <label
                    htmlFor="contact-email"
                    className="block font-sans text-xs uppercase tracking-wider text-ink font-semibold mb-1.5"
                  >
                    Email address
                  </label>
                  <input
                    id="contact-email"
                    type="email"
                    required
                    aria-required="true"
                    aria-invalid={Boolean(emailError)}
                    aria-describedby="contact-email-msg"
                    value={formData.email}
                    onBlur={() => setTouched((t) => ({ ...t, email: true }))}
                    onChange={(e) => setFormData({ ...formData, email: e.target.value })}
                    placeholder="name@company.com"
                    className="arch-input"
                  />
                  <div
                    id="contact-email-msg"
                    className="min-h-[1.25rem] mt-1 font-sans text-xs font-medium text-error"
                    aria-live="polite"
                  >
                    {emailError}
                  </div>
                </div>

                <div>
                  <label
                    htmlFor="contact-message"
                    className="block font-sans text-xs uppercase tracking-wider text-ink font-semibold mb-1.5"
                  >
                    Role or project note
                  </label>
                  <textarea
                    id="contact-message"
                    required
                    aria-required="true"
                    aria-invalid={Boolean(messageError)}
                    aria-describedby="contact-message-msg"
                    value={formData.message}
                    onBlur={() => setTouched((t) => ({ ...t, message: true }))}
                    onChange={(e) => setFormData({ ...formData, message: e.target.value })}
                    placeholder="Applied AI role, automation build, or full-stack inquiry..."
                    className="arch-input"
                  />
                  <div
                    id="contact-message-msg"
                    className="min-h-[1.25rem] mt-1 font-sans text-xs font-medium text-error"
                    aria-live="polite"
                  >
                    {messageError}
                  </div>
                </div>

                <div className="pt-2 flex flex-wrap gap-2">
                  <button
                    type="submit"
                    disabled={isSubmitting}
                    data-state={isSubmitting ? 'loading' : undefined}
                    className="arch-btn flex-1"
                  >
                    {isSubmitting ? 'Preparing draft...' : 'Prepare Email Draft'}
                  </button>
                  <button
                    type="button"
                    onClick={handleClose}
                    className="arch-btn arch-btn-secondary"
                  >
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
