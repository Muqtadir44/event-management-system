import { describe, expect, it } from 'vitest';
import { loginSchema, registerSchema } from '../../server/src/schemas/auth.schema.js';

describe('Auth Zod Schemas (Unit & BVA)', () => {
  describe('registerSchema', () => {
    it('normalizes trimmed lowercase email and trims name (BR-001)', () => {
      const parsed = registerSchema.parse({
        name: '  Ada Lovelace  ',
        email: '  Ada.Lovelace@EMS.Local  ',
        password: 'Password123',
      });

      expect(parsed).toEqual({
        name: 'Ada Lovelace',
        email: 'ada.lovelace@ems.local',
        password: 'Password123',
      });
    });

    it('rejects missing or whitespace-only required fields (TC-002)', () => {
      const emptyResult = registerSchema.safeParse({});
      expect(emptyResult.success).toBe(false);

      const blankNameResult = registerSchema.safeParse({
        name: '   ',
        email: 'user@ems.local',
        password: 'Password123',
      });
      expect(blankNameResult.success).toBe(false);
    });

    it('rejects malformed email addresses (TC-003)', () => {
      for (const badEmail of ['not-an-email', 'user@', '@ems.local', 'user@ems']) {
        const result = registerSchema.safeParse({
          name: 'Valid User',
          email: badEmail,
          password: 'Password123',
        });
        expect(result.success, `Expected ${badEmail} to fail`).toBe(false);
      }
    });

    it('enforces password length boundaries 7 / 8 / 72 / 73 (BR-002, TC-004)', () => {
      const len7 = registerSchema.safeParse({
        name: 'Valid User',
        email: 'user@ems.local',
        password: 'a'.repeat(7),
      });
      expect(len7.success).toBe(false);

      const len8 = registerSchema.safeParse({
        name: 'Valid User',
        email: 'user@ems.local',
        password: 'a'.repeat(8),
      });
      expect(len8.success).toBe(true);

      const len72 = registerSchema.safeParse({
        name: 'Valid User',
        email: 'user@ems.local',
        password: 'a'.repeat(72),
      });
      expect(len72.success).toBe(true);

      const len73 = registerSchema.safeParse({
        name: 'Valid User',
        email: 'user@ems.local',
        password: 'a'.repeat(73),
      });
      expect(len73.success).toBe(false);
    });

    it('strips client-supplied role to prevent privilege escalation', () => {
      const parsed = registerSchema.parse({
        name: 'Privilege Tester',
        email: 'eve@ems.local',
        password: 'Password123',
        role: 'ADMIN',
      });

      expect('role' in parsed).toBe(false);
    });
  });

  describe('loginSchema', () => {
    it('normalizes email and rejects empty password', () => {
      const valid = loginSchema.parse({
        email: '  ADMIN@EMS.LOCAL ',
        password: 'AdminPass123!',
      });
      expect(valid.email).toBe('admin@ems.local');

      const emptyPwd = loginSchema.safeParse({
        email: 'admin@ems.local',
        password: '',
      });
      expect(emptyPwd.success).toBe(false);
    });
  });
});
