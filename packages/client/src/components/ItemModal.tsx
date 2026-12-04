import React, { useEffect, useState } from 'react';
import { VaultEntry, VaultCategory, VaultAttachment } from '@quantum-vault/crypto-core';
import { X, Key, Shield, Sparkles, Copy, Check, Paperclip, Trash2 } from 'lucide-react';
import { copyToClipboard } from '../services/clipboard';

const MAX_FILE_BYTES = 256 * 1024;
const MAX_TOTAL_ATTACHMENT_BYTES = 256 * 1024;
const DOCUMENT_EXTENSIONS = ['.pdf', '.doc', '.docx', '.txt', '.rtf', '.odt'];

interface ItemModalProps {
  isOpen: boolean;
  onClose: () => void;
  onSave: (item: VaultEntry) => void;
  initialItem?: VaultEntry | null;
}

export const ItemModal: React.FC<ItemModalProps> = ({
  isOpen,
  onClose,
  onSave,
  initialItem
}) => {
  const [title, setTitle] = useState(initialItem?.title || '');
  const [category, setCategory] = useState<VaultCategory>(initialItem?.category || 'login');
  const [username, setUsername] = useState(initialItem?.username || '');
  const [password, setPassword] = useState(initialItem?.password || '');
  const [url, setUrl] = useState(initialItem?.url || '');
  const [notes, setNotes] = useState(initialItem?.notes || '');
  const [attachments, setAttachments] = useState<VaultAttachment[]>(initialItem?.attachments || []);
  const [attachmentError, setAttachmentError] = useState<string | null>(null);
  const [copied, setCopied] = useState(false);

  useEffect(() => {
    if (!isOpen) return;
    setTitle(initialItem?.title || '');
    setCategory(initialItem?.category || 'login');
    setUsername(initialItem?.username || '');
    setPassword(initialItem?.password || '');
    setUrl(initialItem?.url || '');
    setNotes(initialItem?.notes || '');
    setAttachments(initialItem?.attachments || []);
    setAttachmentError(null);
  }, [isOpen, initialItem]);

  if (!isOpen) return null;

  const generateStrongPassword = () => {
    const chars = 'ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789!@#$%^&*()_+-=[]{}|;:,.<>?';
    const array = new Uint8Array(20);
    crypto.getRandomValues(array);
    let pwd = '';
    for (let i = 0; i < array.length; i++) {
      pwd += chars[array[i] % chars.length];
    }
    setPassword(pwd);
  };

  const handleCopyPassword = () => {
    if (!password) return;
    copyToClipboard(password);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  const handleAddFiles = async (event: React.ChangeEvent<HTMLInputElement>) => {
    const files = Array.from(event.target.files || []);
    event.target.value = '';
    setAttachmentError(null);
    const accepted: VaultAttachment[] = [];

    try {
      for (const file of files) {
        const extension = file.name.slice(file.name.lastIndexOf('.')).toLowerCase();
        if (!file.type.startsWith('image/') && file.type !== 'application/pdf' && !DOCUMENT_EXTENSIONS.includes(extension)) {
          throw new Error(`${file.name} is not a supported image, PDF, or document file.`);
        }
        if (file.size > MAX_FILE_BYTES) {
          throw new Error(`${file.name} is larger than the 256 KB per-file limit.`);
        }
        const totalBytes = attachments.reduce((sum, attachment) => sum + attachment.size, 0)
          + accepted.reduce((sum, attachment) => sum + attachment.size, 0) + file.size;
        if (totalBytes > MAX_TOTAL_ATTACHMENT_BYTES) {
          throw new Error('Attachments for this vault item cannot exceed 256 KB.');
        }

        const dataUrl = await new Promise<string>((resolve, reject) => {
          const reader = new FileReader();
          reader.onerror = () => reject(new Error(`Could not read ${file.name}.`));
          reader.onload = () => resolve(String(reader.result));
          reader.readAsDataURL(file);
        });
        const base64Data = dataUrl.split(',')[1];
        if (!base64Data) throw new Error(`Could not encode ${file.name}.`);

        accepted.push({
          id: `attachment-${Date.now()}-${Math.random().toString(36).slice(2, 8)}`,
          name: file.name,
          mimeType: file.type || 'application/octet-stream',
          size: file.size,
          data: base64Data
        });
      }
      setAttachments((current) => [...current, ...accepted]);
    } catch (error) {
      setAttachmentError(error instanceof Error ? error.message : 'Could not add selected file.');
    }
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!title.trim()) return;

    onSave({
      id: initialItem?.id || `item-${Date.now()}-${Math.random().toString(36).substring(2, 7)}`,
      title: title.trim(),
      category,
      username: username.trim(),
      password,
      url: url.trim(),
      notes: notes.trim(),
      attachments,
      createdAt: initialItem?.createdAt || Date.now(),
      updatedAt: Date.now()
    });
    onClose();
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/80 backdrop-blur-md p-4">
      <div className="w-full max-w-lg bg-[#0d1527] border border-cyan-500/30 rounded-2xl p-6 shadow-2xl shadow-cyan-950/50 relative">
        <button
          onClick={onClose}
          className="absolute right-4 top-4 text-slate-400 hover:text-white transition"
        >
          <X className="w-5 h-5" />
        </button>

        <h3 className="text-xl font-bold text-white mb-4">
          {initialItem ? 'Edit Vault Item' : 'New Vault Item'}
        </h3>

        <form onSubmit={handleSubmit} className="space-y-4">
          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="block text-xs font-semibold uppercase text-slate-400 mb-1">
                Category
              </label>
              <select
                value={category}
                onChange={(e) => setCategory(e.target.value as VaultCategory)}
                className="w-full bg-[#060b13] border border-slate-700 rounded-xl px-3 py-2 text-xs text-white outline-none focus:border-cyan-400"
              >
                <option value="login">Login Credential</option>
                <option value="secure_note">Secure Note</option>
                <option value="credit_card">Payment Card</option>
                <option value="api_credential">API Key / Token</option>
                <option value="identity">Digital Identity</option>
              </select>
            </div>

            <div>
              <label className="block text-xs font-semibold uppercase text-slate-400 mb-1">
                Title / Service
              </label>
              <input
                type="text"
                required
                value={title}
                onChange={(e) => setTitle(e.target.value)}
                placeholder="e.g. AWS Production, GitHub"
                className="w-full bg-[#060b13] border border-slate-700 rounded-xl px-3 py-2 text-xs text-white outline-none focus:border-cyan-400"
              />
            </div>
          </div>

          <div>
            <label className="block text-xs font-semibold uppercase text-slate-400 mb-1">
              Username / Identifier
            </label>
            <input
              type="text"
              value={username}
              onChange={(e) => setUsername(e.target.value)}
              placeholder="user@example.com"
              className="w-full bg-[#060b13] border border-slate-700 rounded-xl px-3 py-2 text-xs text-white outline-none focus:border-cyan-400"
            />
          </div>

          <div>
            <div className="flex items-center justify-between mb-1">
              <label className="text-xs font-semibold uppercase text-slate-400">
                Password / Secret
              </label>
              <button
                type="button"
                onClick={generateStrongPassword}
                className="text-[11px] text-cyan-400 hover:text-cyan-300 flex items-center gap-1 transition"
              >
                <Sparkles className="w-3 h-3" />
                Generate Quantum Entropy
              </button>
            </div>
            <div className="relative">
              <input
                type="text"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="Enter or generate password..."
                className="w-full bg-[#060b13] border border-slate-700 rounded-xl px-3 py-2 text-xs text-cyan-200 font-mono outline-none focus:border-cyan-400 pr-10"
              />
              <button
                type="button"
                onClick={handleCopyPassword}
                className="absolute right-2.5 top-2.5 text-slate-400 hover:text-white"
                title="Copy Password"
              >
                {copied ? <Check className="w-3.5 h-3.5 text-emerald-400" /> : <Copy className="w-3.5 h-3.5" />}
              </button>
            </div>
          </div>

          <div>
            <label className="block text-xs font-semibold uppercase text-slate-400 mb-1">
              Website / URL
            </label>
            <input
              type="text"
              value={url}
              onChange={(e) => setUrl(e.target.value)}
              placeholder="https://..."
              className="w-full bg-[#060b13] border border-slate-700 rounded-xl px-3 py-2 text-xs text-white outline-none focus:border-cyan-400"
            />
          </div>

          <div>
            <label className="block text-xs font-semibold uppercase text-slate-400 mb-1">
              Notes
            </label>
            <textarea
              rows={3}
              value={notes}
              onChange={(e) => setNotes(e.target.value)}
              placeholder="Encrypted notes or recovery codes..."
              className="w-full bg-[#060b13] border border-slate-700 rounded-xl px-3 py-2 text-xs text-white outline-none focus:border-cyan-400 resize-none"
            />
          </div>

          <div className="space-y-2">
            <div className="flex items-center justify-between">
              <label className="text-xs font-semibold uppercase text-slate-400">Secure Files</label>
              <label className="px-3 py-1.5 bg-cyan-950/50 hover:bg-cyan-900/60 border border-cyan-500/30 rounded-lg text-cyan-300 text-xs cursor-pointer flex items-center gap-1.5">
                <Paperclip className="w-3.5 h-3.5" /> Add files
                <input
                  type="file"
                  multiple
                  accept="application/pdf,image/*,.doc,.docx,.txt,.rtf,.odt"
                  onChange={handleAddFiles}
                  className="hidden"
                />
              </label>
            </div>
            <p className="text-[10px] text-slate-500">PDFs, images, and documents · 256 KB max per file and per item. Files are encrypted with the vault.</p>
            {attachmentError && <p role="alert" className="text-xs text-red-300">{attachmentError}</p>}
            {attachments.length > 0 && (
              <ul className="space-y-1">
                {attachments.map((attachment) => (
                  <li key={attachment.id} className="flex items-center justify-between gap-2 px-3 py-2 bg-[#060b13] border border-slate-800 rounded-lg">
                    <span className="text-xs text-slate-300 truncate">{attachment.name} <span className="text-slate-500">({Math.ceil(attachment.size / 1024)} KB)</span></span>
                    <button
                      type="button"
                      onClick={() => setAttachments((current) => current.filter((file) => file.id !== attachment.id))}
                      className="text-slate-500 hover:text-red-300"
                      title={`Remove ${attachment.name}`}
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                    </button>
                  </li>
                ))}
              </ul>
            )}
          </div>

          <div className="flex justify-end gap-2 pt-2">
            <button
              type="button"
              onClick={onClose}
              className="px-4 py-2 bg-slate-800 hover:bg-slate-700 text-slate-300 text-xs font-semibold rounded-xl transition"
            >
              Cancel
            </button>
            <button
              type="submit"
              className="px-5 py-2 bg-cyan-500 hover:bg-cyan-400 text-black text-xs font-bold rounded-xl transition shadow-lg shadow-cyan-500/20"
            >
              Save Item
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};
