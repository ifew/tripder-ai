import { describe, it, expect } from 'vitest';
import { decideLink } from './auth.linking.js';

describe('account linking decision (TC-04)', () => {
  it('logs in when the provider identity is already known', () => {
    expect(decideLink({ existingUserIdByIdentity: '7', existingUserIdByEmail: '7', linkConfirmed: false })).toEqual({
      action: 'login',
      userId: '7',
    });
  });

  it('creates a new account when neither identity nor email exists', () => {
    expect(decideLink({ existingUserIdByIdentity: null, existingUserIdByEmail: null, linkConfirmed: false })).toEqual({
      action: 'create',
    });
  });

  it('requires explicit confirmation on email collision (no auto-merge)', () => {
    expect(decideLink({ existingUserIdByIdentity: null, existingUserIdByEmail: '9', linkConfirmed: false })).toEqual({
      action: 'require_link',
      userId: '9',
    });
  });

  it('links once the user confirms', () => {
    expect(decideLink({ existingUserIdByIdentity: null, existingUserIdByEmail: '9', linkConfirmed: true })).toEqual({
      action: 'link',
      userId: '9',
    });
  });
});
