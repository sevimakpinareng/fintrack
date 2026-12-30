import { useState } from 'react';
import type { FormEvent } from 'react';
import type { Category } from '../types';
import { ApiError } from '../lib/api/client';
import { categoryApi } from '../lib/api/endpoints';
import { Button } from './ui/Button';
import { InputField } from './ui/Field';
import { Modal } from './ui/Modal';
import { TagIcon, TrashIcon } from './ui/Icons';
import styles from './ManageCategoriesModal.module.css';

interface ManageCategoriesModalProps {
  open: boolean;
  categories: Category[];
  onClose: () => void;
  onChanged: () => void;
}

export function ManageCategoriesModal({
  open,
  categories,
  onClose,
  onChanged,
}: ManageCategoriesModalProps) {
  const [name, setName] = useState('');
  const [error, setError] = useState<string | undefined>();
  const [adding, setAdding] = useState(false);
  const [deletingId, setDeletingId] = useState<string | null>(null);

  async function handleAdd(e: FormEvent) {
    e.preventDefault();
    const trimmed = name.trim();
    if (!trimmed) {
      setError('Enter a category name');
      return;
    }
    setAdding(true);
    setError(undefined);
    try {
      await categoryApi.create(trimmed);
      setName('');
      onChanged();
    } catch (err) {
      setError(err instanceof ApiError ? err.message : 'Unable to add category');
    } finally {
      setAdding(false);
    }
  }

  async function handleDelete(id: string) {
    setDeletingId(id);
    try {
      await categoryApi.remove(id);
      onChanged();
    } catch {
      // Surface nothing destructive; the list simply won't change.
    } finally {
      setDeletingId(null);
    }
  }

  return (
    <Modal open={open} title="Manage categories" onClose={onClose}>
      <form className={styles.addRow} onSubmit={handleAdd} noValidate>
        <div className={styles.grow}>
          <InputField
            label="New category"
            placeholder="e.g. Groceries"
            value={name}
            onChange={(e) => setName(e.target.value)}
            error={error}
          />
        </div>
        <Button type="submit" loading={adding}>
          Add
        </Button>
      </form>

      <div className={styles.listWrap}>
        {categories.length === 0 ? (
          <p className={styles.empty}>No categories yet. Add one above.</p>
        ) : (
          <ul className={styles.list}>
            {categories.map((c) => (
              <li key={c.id} className={styles.item}>
                <span className={styles.itemLeft}>
                  <span className={styles.tagIcon} aria-hidden="true">
                    <TagIcon width={14} height={14} />
                  </span>
                  <span className={styles.name}>{c.name}</span>
                </span>
                <button
                  className={styles.remove}
                  onClick={() => handleDelete(c.id)}
                  disabled={deletingId === c.id}
                  aria-label={`Delete ${c.name}`}
                >
                  {deletingId === c.id ? '…' : <TrashIcon width={14} height={14} />}
                </button>
              </li>
            ))}
          </ul>
        )}
      </div>
      <p className={styles.note}>
        Deleting a category keeps its transactions — they become “Uncategorized”.
      </p>
    </Modal>
  );
}
