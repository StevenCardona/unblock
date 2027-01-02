import { passwordMinLength } from '@/modules/auth/schemas/accountFields';

const strongLength = 14;

/** 0 empty, 1 too short, 2 fair, 3 good, 4 strong. A hint for the person: the API decides what it accepts. */
export function measurePasswordStrength(password: string): 0 | 1 | 2 | 3 | 4 {
  if (password.length === 0) {
    return 0;
  }
  if (password.length < passwordMinLength) {
    return 1;
  }
  if (password.length >= strongLength && /[^A-Za-z0-9]/.test(password)) {
    return 4;
  }

  return /\d/.test(password) && /[A-Za-z]/.test(password) ? 3 : 2;
}
