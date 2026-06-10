/**
 * Account-linking decision (detail-requirement §1.5): the system never auto-merges
 * accounts across providers. When a social login resolves to an email that already
 * belongs to an account the social identity is NOT yet linked to, the user must
 * confirm linking themselves. Pure function so it is exhaustively unit-testable.
 */
export interface LinkDecisionInput {
  existingUserIdByIdentity: string | null; // user already linked to this provider identity
  existingUserIdByEmail: string | null; // user that owns the email
  linkConfirmed: boolean; // user supplied a valid link_session_token
}

export type LinkDecision =
  | { action: 'login'; userId: string }
  | { action: 'create' }
  | { action: 'link'; userId: string }
  | { action: 'require_link'; userId: string };

export function decideLink(input: LinkDecisionInput): LinkDecision {
  // 1. Identity already known → straight login.
  if (input.existingUserIdByIdentity) {
    return { action: 'login', userId: input.existingUserIdByIdentity };
  }
  // 2. No identity, no email collision → brand new account.
  if (!input.existingUserIdByEmail) {
    return { action: 'create' };
  }
  // 3. Email collision with a different account.
  if (input.linkConfirmed) {
    return { action: 'link', userId: input.existingUserIdByEmail };
  }
  return { action: 'require_link', userId: input.existingUserIdByEmail };
}
