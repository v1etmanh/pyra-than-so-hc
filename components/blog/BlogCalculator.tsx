'use client';

import { useState, type FormEvent } from 'react';
import Link from 'next/link';
import {
  calculateBirthdayNumber, calculateExpression, calculateLifePath, calculateMaturity,
  calculatePersonalYear, calculatePersonality, calculateSoulUrge, normalizeName,
} from '@/lib/numerology/calculator-engine';
import type { BlogPost } from '@/lib/blog/posts';
import styles from './blog.module.css';

const nameCalculators = {
  expression: calculateExpression,
  personality: calculatePersonality,
  'soul-urge': calculateSoulUrge,
};

export function BlogCalculator({ widget, href, cta }: {
  widget: string; href: string; cta: BlogPost['cta'];
}) {
  const [result, setResult] = useState('');
  const nameCalculator = nameCalculators[widget as keyof typeof nameCalculators];
  const needsName = Boolean(nameCalculator) || widget === 'maturity';
  const needsDate = !nameCalculator;
  const today = new Date();
  const thisYear = today.getFullYear();

  function calculate(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const fields = new FormData(event.currentTarget);
    const name = String(fields.get('fullName') ?? '');
    const [year, month, day] = String(fields.get('birthday') ?? '').split('-').map(Number);
    if (needsName && normalizeName(name).replace(/[^A-Z]/gi, '').length < 2) {
      setResult('Enter a name with at least two letters.');
      return;
    }

    if (widget === 'compatibility') {
      const [otherYear, otherMonth, otherDay] = String(fields.get('otherBirthday')).split('-').map(Number);
      const first = calculateLifePath(day, month, year).value;
      const second = calculateLifePath(otherDay, otherMonth, otherYear).value;
      setResult('Life Path numbers: ' + first + ' and ' + second + '.');
      return;
    }

    const value = nameCalculator ? nameCalculator(name).value :
      widget === 'maturity' ? calculateMaturity(day, month, year, name).value :
      widget === 'birthday' ? calculateBirthdayNumber(day).value :
      widget === 'personal-year' ? calculatePersonalYear(day, month, thisYear).value :
      calculateLifePath(day, month, year).value;
    setResult('Your number: ' + value + '.');
  }

  return (
    <section className={styles.widget}>
      <h2>{cta.heading}</h2>
      <p>{cta.body}</p>
      {widget === 'compatibility' && <p>Compare two Life Path numbers here or open the full Bazi compatibility tool below.</p>}
      {widget === 'personal-year' && <p>Personal Year for {thisYear}</p>}
      <form className={styles.fields} onSubmit={calculate} onChange={() => setResult('')}>
        {needsName && <label>Full birth name<input name="fullName" minLength={2} maxLength={120} required /></label>}
        {needsDate && <label>Birth date<input type="date" name="birthday" min="1900-01-01" max={today.toISOString().slice(0, 10)} required /></label>}
        {widget === 'compatibility' && (
          <label>Second birth date<input type="date" name="otherBirthday" min="1900-01-01" max={today.toISOString().slice(0, 10)} required /></label>
        )}
        <button type="submit">Calculate</button>
      </form>
      <output aria-live="polite">{result}</output>
      <Link href={href}>{cta.buttonText}</Link>
    </section>
  );
}
