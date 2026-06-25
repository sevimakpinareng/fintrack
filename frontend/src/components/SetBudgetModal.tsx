import { useState } from 'react';
import type { FormEvent } from 'react';
import { ApiError } from '../lib/api/client';
import { budgetApi } from '../lib/api/endpoints';
import { formatMonthLabel } from '../lib/format';
import { Button } from './ui/Button';
import { InputField } from './ui/Field';
import { Modal } from './ui/Modal';
import styles from './ModalForm.module.css';

interface SetBudgetModalProps {
  open: boolean;
  month: string;
  currentLimit?: string | null;
  onClose: () => void;
  onSaved: () => void;
}

export function SetBudgetModal({
  open,
  month,
  currentLimit,
  onClose,
  onSaved,
}: SetBudgetModalProps) {
  const [limit, setLimit] = useState(currentLimit ?? '');
  const [error, setError] = useState<string | undefined>();
  const [formError, setFormError] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);

  async function handleSubmit(e: FormEvent) {
    e.preventDefault();
    setSubmitting(true);
    setError(undefined);
    setFormError(null);

    const numeric = Number(limit);
    if (!limit || Number.isNaN(numeric) || numeric <= 0) {
      setError('Enter a limit greater than zero');
      setSubmitting(false);
      return;
    }

    try {
      await budgetApi.upsert(month, numeric);
      onSaved();
      onClose();
    } catch (err) {
      if (err instanceof ApiError) {
        setError(err.fieldErrors?.monthlyLimit?.[0]);
        if (!err.fieldErrors) setFormError(err.message);
      } else {
        setFormError('Unable to reach the server.');
      }
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <Modal open={open} title="Set monthly budget" onClose={onClose}>
      <form className={styles.form} onSubmit={handleSubmit} noValidate>
        {formError && (
          <div className={styles.alert} role="alert">
            {formError}
          </div>
        )}
        <p className={styles.help}>
          Set your spending limit for <strong>{formatMonthLabel(month)}</strong>. You'll be warned
          as you approach it.
        </p>
        <InputField
          label="Monthly limit (€)"
          type="number"
          inputMode="decimal"
          min="0"
          step="0.01"
          placeholder="1000.00"
          value={limit}
          onChange={(e) => setLimit(e.target.value)}
          error={error}
          autoFocus
          required
        />
        <div className={styles.actions}>
          <Button type="button" variant="ghost" onClick={onClose}>
            Cancel
          </Button>
          <Button type="submit" loading={submitting}>
            Save budget
          </Button>
        </div>
      </form>
    </Modal>
  );
}
