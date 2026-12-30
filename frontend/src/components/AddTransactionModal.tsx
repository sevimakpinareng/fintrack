import { useState } from 'react';
import type { FormEvent } from 'react';
import type { Category, TransactionType } from '../types';
import { ApiError } from '../lib/api/client';
import { transactionApi } from '../lib/api/endpoints';
import { todayInput } from '../lib/format';
import { Button } from './ui/Button';
import { InputField, SelectField } from './ui/Field';
import { Modal } from './ui/Modal';
import { TrendDownIcon, TrendUpIcon } from './ui/Icons';
import styles from './ModalForm.module.css';

interface AddTransactionModalProps {
  open: boolean;
  categories: Category[];
  onClose: () => void;
  onCreated: () => void;
}

export function AddTransactionModal({
  open,
  categories,
  onClose,
  onCreated,
}: AddTransactionModalProps) {
  const [type, setType] = useState<TransactionType>('EXPENSE');
  const [amount, setAmount] = useState('');
  const [description, setDescription] = useState('');
  const [date, setDate] = useState(todayInput());
  const [categoryId, setCategoryId] = useState('');
  const [errors, setErrors] = useState<Record<string, string | undefined>>({});
  const [formError, setFormError] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);

  function reset() {
    setType('EXPENSE');
    setAmount('');
    setDescription('');
    setDate(todayInput());
    setCategoryId('');
    setErrors({});
    setFormError(null);
  }

  async function handleSubmit(e: FormEvent) {
    e.preventDefault();
    setSubmitting(true);
    setErrors({});
    setFormError(null);

    const numericAmount = Number(amount);
    if (!amount || Number.isNaN(numericAmount) || numericAmount <= 0) {
      setErrors({ amount: 'Enter an amount greater than zero' });
      setSubmitting(false);
      return;
    }

    try {
      await transactionApi.create({
        type,
        amount: numericAmount,
        description: description.trim() || undefined,
        date: new Date(date).toISOString(),
        categoryId: categoryId || undefined,
      });
      reset();
      onCreated();
      onClose();
    } catch (err) {
      if (err instanceof ApiError) {
        setErrors({
          amount: err.fieldErrors?.amount?.[0],
          date: err.fieldErrors?.date?.[0],
          description: err.fieldErrors?.description?.[0],
        });
        if (!err.fieldErrors) setFormError(err.message);
      } else {
        setFormError('Unable to reach the server.');
      }
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <Modal open={open} title="Add transaction" onClose={onClose}>
      <form className={styles.form} onSubmit={handleSubmit} noValidate>
        {formError && (
          <div className={styles.alert} role="alert">
            {formError}
          </div>
        )}

        <div className={styles.typeToggle} role="group" aria-label="Transaction type">
          <button
            type="button"
            className={styles.typeBtn}
            data-active={type === 'EXPENSE'}
            data-variant="expense"
            onClick={() => setType('EXPENSE')}
          >
            <TrendDownIcon width={15} height={15} /> Expense
          </button>
          <button
            type="button"
            className={styles.typeBtn}
            data-active={type === 'INCOME'}
            data-variant="income"
            onClick={() => setType('INCOME')}
          >
            <TrendUpIcon width={15} height={15} /> Income
          </button>
        </div>

        <InputField
          label="Amount (€)"
          type="number"
          inputMode="decimal"
          min="0"
          step="0.01"
          placeholder="0.00"
          value={amount}
          onChange={(e) => setAmount(e.target.value)}
          error={errors.amount}
          autoFocus
          required
        />

        <InputField
          label="Description"
          type="text"
          placeholder="e.g. Weekly groceries"
          value={description}
          onChange={(e) => setDescription(e.target.value)}
          error={errors.description}
        />

        <div className={styles.twoCol}>
          <InputField
            label="Date"
            type="date"
            value={date}
            onChange={(e) => setDate(e.target.value)}
            error={errors.date}
            required
          />
          <SelectField
            label="Category"
            value={categoryId}
            onChange={(e) => setCategoryId(e.target.value)}
          >
            <option value="">Uncategorized</option>
            {categories.map((c) => (
              <option key={c.id} value={c.id}>
                {c.name}
              </option>
            ))}
          </SelectField>
        </div>

        <div className={styles.actions}>
          <Button type="button" variant="ghost" onClick={onClose}>
            Cancel
          </Button>
          <Button type="submit" loading={submitting}>
            Add transaction
          </Button>
        </div>
      </form>
    </Modal>
  );
}
