import crypto from 'crypto';

interface CacheEntry<T> {
  data: T;
  timestamp: number;
  ttlMs: number;
}

// Persist request cache across Next.js route compilation chunks using globalThis
const globalForCache = globalThis as unknown as {
  __olostepCache?: Map<string, CacheEntry<any>>;
};

const globalCache = globalForCache.__olostepCache ?? (globalForCache.__olostepCache = new Map<string, CacheEntry<any>>());

export function getCacheKey(endpoint: string, params: any): string {
  const serialized = JSON.stringify({ endpoint, params });
  return crypto.createHash('sha256').update(serialized).digest('hex');
}

export function getFromCache<T>(key: string): T | null {
  const entry = globalCache.get(key);
  if (!entry) return null;

  if (Date.now() - entry.timestamp > entry.ttlMs) {
    globalCache.delete(key);
    return null;
  }

  return entry.data as T;
}

export function setInCache<T>(key: string, data: T, ttlMs: number = 3600000): void {
  globalCache.set(key, {
    data,
    timestamp: Date.now(),
    ttlMs,
  });
}

/**
 * Pre-cached verified NCERT Class 10 textbook content for demo mode / offline resilience.
 * Grounds lessons and retests on authentic NCERT CBSE curriculum even if network drops.
 */
export const SEED_DEMO_SOURCES: Record<string, { title: string; url: string; markdown: string }> = {
  'https://ncert.nic.in/textbook/pdf/jemh104.pdf': {
    title: 'NCERT Class 10 Mathematics - Chapter 4: Quadratic Equations',
    url: 'https://ncert.nic.in/textbook/pdf/jemh104.pdf',
    markdown: `
# NCERT Class 10 Mathematics — Chapter 4: Quadratic Equations

## 4.1 Introduction
A quadratic equation in the variable $x$ is an equation of the form $ax^2 + bx + c = 0$, where $a, b, c$ are real numbers and $a \neq 0$.
For example, $2x^2 + x - 300 = 0$ is a quadratic equation. Similarly, $2x^2 - 3x + 1 = 0$, $4x - 3x^2 + 2 = 0$ and $1 - x^2 + 300 = 0$ are also quadratic equations.

## 4.2 Solutions of a Quadratic Equation by Factorisation
A real number $\alpha$ is called a root of the quadratic equation $ax^2 + bx + c = 0, a \neq 0$ if $a\alpha^2 + b\alpha + c = 0$.
We also say that $x = \alpha$ is a solution of the quadratic equation, or that $\alpha$ satisfies the quadratic equation.
Note that the zeroes of the quadratic polynomial $ax^2 + bx + c$ and the roots of the quadratic equation $ax^2 + bx + c = 0$ are the same.

## 4.4 Nature of Roots
The roots of the equation $ax^2 + bx + c = 0$ are given by:
$$x = \\frac{-b \\pm \\sqrt{b^2 - 4ac}}{2a}$$
The expression $b^2 - 4ac$ determines whether the quadratic equation has real roots or not. $b^2 - 4ac$ is called the **discriminant** of this quadratic equation, denoted by $D$.
A quadratic equation $ax^2 + bx + c = 0$ has:
(i) two distinct real roots, if $b^2 - 4ac > 0$,
(ii) two equal real roots (i.e., coincident roots), if $b^2 - 4ac = 0$,
(iii) no real roots, if $b^2 - 4ac < 0$.

**Common Traps & Misconceptions:**
- When $b$ is negative, e.g., $b = -5$, $b^2$ is $(-5)^2 = +25$. Squaring a negative number never yields a negative result!
- The denominator $2a$ applies to the ENTIRE numerator $(-b \\pm \\sqrt{D})$, not just the square root term.
    `.trim(),
  },
  'https://ncert.nic.in/textbook/pdf/jemh101.pdf': {
    title: 'NCERT Class 10 Mathematics - Chapter 1: Real Numbers',
    url: 'https://ncert.nic.in/textbook/pdf/jemh101.pdf',
    markdown: `
# NCERT Class 10 Mathematics — Chapter 1: Real Numbers

## 1.2 The Fundamental Theorem of Arithmetic
Every composite number can be expressed (factorised) as a product of primes, and this factorisation is unique, apart from the order in which the prime factors occur.
The Fundamental Theorem of Arithmetic says that every composite number can be factorised as a product of primes.
In general, given a composite number $x$, we factorise it as $x = p_1 p_2 \\dots p_n$, where $p_1, p_2, \\dots, p_n$ are primes and written in ascending order, i.e., $p_1 \\le p_2 \\le \\dots \\le p_n$.

## HCF and LCM by Prime Factorisation
For any two positive integers $a$ and $b$:
$$\\text{HCF}(a, b) \\times \\text{LCM}(a, b) = a \\times b$$
**Note:** This property holds ONLY for two positive integers. For three numbers $p, q, r$, $\\text{HCF}(p, q, r) \\times \\text{LCM}(p, q, r) \\neq p \\times q \\times r$.

## 1.3 Revisiting Irrational Numbers
A number $s$ is called irrational if it cannot be written in the form $p/q$, where $p$ and $q$ are integers and $q \\neq 0$.
Theorem: Let $p$ be a prime number. If $p$ divides $a^2$, then $p$ divides $a$, where $a$ is a positive integer.
Consequently, $\\sqrt{2}, \\sqrt{3}, \\sqrt{5}$ are irrational numbers.
    `.trim(),
  },
};
