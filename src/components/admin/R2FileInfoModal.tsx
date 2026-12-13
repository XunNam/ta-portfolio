'use client';

import React, { useEffect, useRef, useState } from 'react';
import type { R2ObjectItem } from '@/types/portfolio';

interface R2FileInfoModalProps {
  item: R2ObjectItem | null;
  focusFilename?: boolean;
  onClose: () => void;
  onSaved: (updated: R2ObjectItem, renamed: boolean) => void;
}

function splitKeyPrefix(key: string): { prefix: string; filename: string } {
  const idx = key.lastIndexOf('/');
  if (idx < 0) {
    return { prefix: '', filename: key };
  }
  return {
    prefix: key.slice(0, idx + 1),
    filename: key.slice(idx + 1),
  };
}

export function formatBytes(bytes: number): string {
  if (!Number.isFinite(bytes) || bytes <= 0) return '0 B';
  if (bytes < 1024) return `${bytes} B`;
  const kb = bytes / 1024;
  if (kb < 1024) return `${kb.toFixed(1)} KB`;
  return `${(kb / 1024).toFixed(2)} MB`;
}

export function formatDateTimeVi(isoString: string): string {
  const d = new Date(isoString);
  if (Number.isNaN(d.getTime())) return '—';
  return new Intl.DateTimeFormat('vi-VN', {
    day: '2-digit',
    month: '2-digit',
    year: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
    hour12: false,
  }).format(d);
}

export function formatCmsSource(source?: R2ObjectItem['cmsSource']): string {
  if (source === 'media') return 'Hình ảnh (Media)';
  if (source === 'documents') return 'Tài liệu PDF (Documents)';
  return 'Tệp trực tiếp trên R2';
}

export function R2FileInfoModal({
  item,
  focusFilename = false,
  onClose,
  onSaved,
}: R2FileInfoModalProps) {
  const [filename, setFilename] = useState('');
  const [description, setDescription] = useState('');
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [copied, setCopied] = useState(false);
  const filenameInputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    if (!item) return;
    const { filename: parsedName } = splitKeyPrefix(item.key);
    setFilename(parsedName);
    setDescription(item.description ?? '');
    setError(null);
    setCopied(false);

    if (focusFilename) {
      const timer = setTimeout(() => {
        filenameInputRef.current?.focus();
        filenameInputRef.current?.select();
      }, 40);
      return () => clearTimeout(timer);
    }
  }, [item, focusFilename]);

  if (!item) return null;

  const { prefix } = splitKeyPrefix(item.key);

  async function handleCopyUrl() {
    if (!item) return;
    try {
      await navigator.clipboard.writeText(item.publicUrl);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch {
      setError('Không thể tự động sao chép URL, vui lòng chọn và copy thủ công.');
    }
  }

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (!item) return;

    const trimmedName = filename.trim();
    if (!trimmedName) {
      setError('Tên tệp không được để trống.');
      return;
    }

    setSaving(true);
    setError(null);

    try {
      const res = await fetch('/api/admin/r2-files', {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          oldKey: item.key,
          newFilename: trimmedName,
          description,
        }),
      });

      const data = (await res.json()) as { item?: R2ObjectItem; error?: string };
      if (!res.ok || !data.item) {
        setError(data.error || 'Lưu thông tin tệp thất bại.');
        return;
      }

      onSaved(data.item, data.item.key !== item.key);
    } catch {
      setError('Lỗi kết nối tới máy chủ khi lưu thông tin tệp.');
    } finally {
      setSaving(false);
    }
  }

  return (
    <div
      className="r2-modal-backdrop"
      role="dialog"
      aria-modal="true"
      aria-labelledby="r2-modal-title"
      onClick={(e) => {
        if (e.target === e.currentTarget && !saving) onClose();
      }}
    >
      <div className="r2-modal">
        <div className="r2-modal-header">
          <h2 id="r2-modal-title" className="r2-modal-title">
            {focusFilename ? 'Đổi tên & Thông tin tệp R2' : 'Thông tin chi tiết tệp R2'}
          </h2>
          <button
            type="button"
            className="r2-btn"
            onClick={onClose}
            disabled={saving}
            aria-label="Đóng hộp thoại"
          >
            ✕
          </button>
        </div>

        <form onSubmit={handleSubmit}>
          <div className="r2-modal-body">
            {error && <div className="r2-banner r2-banner--error">{error}</div>}

            <div className="r2-info-grid">
              <div className="r2-info-kv">
                <span className="r2-info-k">Thời gian tải lên (R2)</span>
                <span className="r2-info-v">{formatDateTimeVi(item.lastModified)}</span>
              </div>
              <div className="r2-info-kv">
                <span className="r2-info-k">Dung lượng</span>
                <span className="r2-info-v">{formatBytes(item.size)}</span>
              </div>
              <div className="r2-info-kv">
                <span className="r2-info-k">Nguồn liên kết</span>
                <span className="r2-info-v">{formatCmsSource(item.cmsSource)}</span>
              </div>
            </div>

            <div className="r2-field">
              <label htmlFor="r2-filename-input" className="r2-label">
                Tên tệp (có thể đổi tên trực tiếp tại đây)
              </label>
              <div className="r2-filename-row">
                {prefix && <span className="r2-prefix-chip">{prefix}</span>}
                <input
                  id="r2-filename-input"
                  ref={filenameInputRef}
                  type="text"
                  className="r2-input"
                  value={filename}
                  onChange={(e) => setFilename(e.target.value)}
                  disabled={saving}
                  placeholder="vi-du-ten-tep.webp"
                />
              </div>
            </div>

            <div className="r2-field">
              <label htmlFor="r2-description-input" className="r2-label">
                Mô tả tệp (tiếng Việt, có thể để trống)
              </label>
              <textarea
                id="r2-description-input"
                rows={3}
                className="r2-textarea"
                value={description}
                onChange={(e) => setDescription(e.target.value)}
                disabled={saving}
                placeholder="Ví dụ: CV chính thức 2026 của Bùi Thế Anh..."
              />
            </div>

            <div className="r2-field">
              <label htmlFor="r2-public-url-input" className="r2-label">
                Liên kết công khai Cloudflare R2 (chỉ xem)
              </label>
              <div className="r2-url-row">
                <input
                  id="r2-public-url-input"
                  type="text"
                  readOnly
                  className="r2-input"
                  value={item.publicUrl}
                  onFocus={(e) => e.currentTarget.select()}
                />
                <button type="button" className="r2-btn" onClick={handleCopyUrl}>
                  {copied ? 'Đã chép ✓' : 'Sao chép'}
                </button>
                <a
                  href={item.publicUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="r2-btn"
                >
                  Mở ↗
                </a>
              </div>
            </div>
          </div>

          <div className="r2-modal-footer">
            <button
              type="button"
              className="r2-btn"
              onClick={onClose}
              disabled={saving}
            >
              Hủy
            </button>
            <button
              type="submit"
              className="r2-btn r2-btn--primary"
              disabled={saving}
            >
              {saving ? 'Đang lưu lên R2 & Atlas...' : 'Lưu thay đổi'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
