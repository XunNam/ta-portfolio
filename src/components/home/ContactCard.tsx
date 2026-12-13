'use client';

import React, { useEffect, useRef, useState } from 'react';
import { ArrowUpRight, Check, Copy, Mail, MapPin } from 'lucide-react';
import { BentoCard } from '@/components/ui/BentoCard';
import { Button } from '@/components/ui/Button';
import { RichTextContent } from '@/components/ui/RichTextContent';
import { Toast } from '@/components/ui/Toast';
import { hasRichTextContent } from '@/payload/utils/richText';
import type { RichTextValue, SocialLinkItem } from '@/types/portfolio';

export interface ContactCardProps {
  email?: string;
  locationText?: string;
  availabilityNote?: RichTextValue;
  socialLinks?: SocialLinkItem[];
  className?: string;
}

export function ContactCard({
  email,
  locationText,
  availabilityNote,
  socialLinks = [],
  className = '',
}: ContactCardProps) {
  const cleanEmail = email?.trim() ?? '';
  const cleanLocation = locationText?.trim() ?? '';
  const hasAvailabilityNote = hasRichTextContent(availabilityNote);
  const validSocials = socialLinks.filter((item) => item?.url?.trim());

  const [copied, setCopied] = useState(false);
  const [toast, setToast] = useState<{
    visible: boolean;
    message: string;
    status: 'success' | 'error';
  }>({ visible: false, message: '', status: 'success' });

  const copyTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const toastTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  useEffect(() => {
    return () => {
      if (copyTimerRef.current) clearTimeout(copyTimerRef.current);
      if (toastTimerRef.current) clearTimeout(toastTimerRef.current);
    };
  }, []);

  function triggerToast(message: string, status: 'success' | 'error') {
    if (toastTimerRef.current) clearTimeout(toastTimerRef.current);
    setToast({ visible: true, message, status });
    toastTimerRef.current = setTimeout(() => {
      setToast((prev) => ({ ...prev, visible: false }));
    }, 3000);
  }

  async function handleCopyEmail() {
    if (!cleanEmail) return;

    let copySucceeded = false;
    if (typeof navigator !== 'undefined' && navigator.clipboard?.writeText) {
      try {
        await navigator.clipboard.writeText(cleanEmail);
        copySucceeded = true;
      } catch {
        copySucceeded = false;
      }
    }

    if (!copySucceeded && typeof document !== 'undefined') {
      try {
        const textarea = document.createElement('textarea');
        textarea.value = cleanEmail;
        textarea.setAttribute('readonly', 'true');
        textarea.style.position = 'fixed';
        textarea.style.opacity = '0';
        document.body.appendChild(textarea);
        textarea.select();
        copySucceeded = document.execCommand('copy');
        document.body.removeChild(textarea);
      } catch {
        copySucceeded = false;
      }
    }

    if (copySucceeded) {
      if (copyTimerRef.current) clearTimeout(copyTimerRef.current);
      setCopied(true);
      copyTimerRef.current = setTimeout(() => setCopied(false), 2000);
      triggerToast(`Đã sao chép email: ${cleanEmail}`, 'success');
    } else {
      triggerToast(
        'Không thể tự động sao chép, vui lòng copy thủ công hoặc bấm gửi mail.',
        'error',
      );
    }
  }

  return (
    <>
      <BentoCard
        id="contact"
        headerLeft="KẾT NỐI · THÔNG TIN LIÊN HỆ"
        headerRight="DIRECT"
        accentDotColor="primary"
        className={`scroll-mt-24 hover:border-[var(--border-strong)] ${className}`.trim()}
        bodyClassName="justify-between gap-5"
      >
        <div className="space-y-4">
          <div className="space-y-1.5">
            <h3 className="font-display font-semibold text-[18px] md:text-[20px] leading-[1.3] text-[var(--text-primary)]">
              Trao đổi công việc &amp; Hợp tác
            </h3>
            {hasAvailabilityNote && (
              <RichTextContent
                content={availabilityNote}
                className="text-[15px] leading-[1.6] text-[var(--text-secondary)]"
              />
            )}
          </div>

          {cleanLocation && (
            <div className="inline-flex items-center gap-2 font-mono text-[12px] text-[var(--text-muted)]">
              <MapPin className="w-3.5 h-3.5 text-[var(--accent-primary)] shrink-0" aria-hidden="true" />
              <span>{cleanLocation}</span>
            </div>
          )}

          {cleanEmail && (
            <div className="flex flex-wrap items-center gap-2.5 pt-1">
              <button
                type="button"
                onClick={() => void handleCopyEmail()}
                title="Sao chép email"
                className={`min-h-[44px] px-4 py-2.5 rounded-[6px] border inline-flex items-center gap-2 font-mono text-[13px] font-medium transition-all duration-150 cursor-pointer active:scale-[0.98] ${
                  copied
                    ? 'bg-[var(--accent-secondary-soft)] border-[var(--accent-secondary)] text-[var(--accent-secondary)]'
                    : 'bg-[var(--bg-surface-elevated)] border-[var(--border-hairline)] text-[var(--text-primary)] tactile-shadow hover:bg-[var(--bg-subtle)] hover:border-[var(--border-strong)]'
                }`}
              >
                {copied ? (
                  <>
                    <Check className="w-4 h-4 shrink-0" aria-hidden="true" />
                    <span>Đã sao chép ✓</span>
                  </>
                ) : (
                  <>
                    <Copy className="w-4 h-4 shrink-0 text-[var(--text-secondary)]" aria-hidden="true" />
                    <span className="break-all">{cleanEmail}</span>
                  </>
                )}
              </button>

              <Button variant="secondary" href={`mailto:${cleanEmail}`}>
                <Mail className="w-4 h-4 shrink-0" aria-hidden="true" />
                <span>Gửi email</span>
              </Button>
            </div>
          )}
        </div>

        {validSocials.length > 0 && (
          <div className="pt-3 border-t border-[var(--border-hairline)] flex flex-wrap items-center gap-2">
            <span className="font-mono text-[11px] uppercase tracking-[0.04em] text-[var(--text-muted)] mr-1">
              Liên kết:
            </span>
            {validSocials.map((link) => (
              <a
                key={`${link.platform}-${link.url}`}
                href={link.url}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-1 px-3 py-1.5 rounded-full bg-[var(--bg-surface-elevated)] border border-[var(--border-hairline)] font-mono text-[12px] font-medium text-[var(--text-primary)] hover:border-[var(--border-strong)] hover:bg-[var(--bg-subtle)] transition-colors"
              >
                <span>{link.label || link.platform}</span>
                <ArrowUpRight className="w-3.5 h-3.5 text-[var(--text-muted)]" aria-hidden="true" />
              </a>
            ))}
          </div>
        )}
      </BentoCard>

      <Toast
        visible={toast.visible}
        message={toast.message}
        status={toast.status}
        onClose={() => setToast((prev) => ({ ...prev, visible: false }))}
      />
    </>
  );
}
