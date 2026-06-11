import { it, expect, beforeAll, afterAll } from 'vitest';
import request from 'supertest';
import { createApp } from '../../src/app.js';
import { prisma } from '../../src/lib/prisma.js';
import { setSocialVerifiers } from '../../src/modules/auth/auth.social.js';
import { dbDescribe } from '../helpers/dbGate.js';

const app = createApp();

const valid = {
  email: 'traveler1@example.com',
  password: 'Str0ng!Pass',
  first_name: 'Nida',
  last_name: 'Sukjai',
  phone: '0812345678',
  accepted_consents: [{ consent_type: 'pdpa', consent_version: 'v1.0', accepted_at: new Date().toISOString() }],
};

dbDescribe('Auth flow (integration)', () => {
  beforeAll(async () => {
    await prisma.userConsent.deleteMany();
    await prisma.userSession.deleteMany();
    await prisma.userAuthIdentity.deleteMany();
    await prisma.userProfile.deleteMany();
    await prisma.passwordResetToken.deleteMany();
    await prisma.user.deleteMany();
  });
  afterAll(async () => {
    await prisma.$disconnect();
  });

  it('TC-01: registers with email and gets traveler role + tokens', async () => {
    const res = await request(app).post('/api/auth/register').send(valid);
    expect(res.status).toBe(200);
    expect(res.body.user.role).toBe('traveler');
    expect(res.body.user.organizer_status).toBe('none');
    expect(res.body.tokens.access_token).toBeTruthy();
    expect(res.body.tokens.refresh_token).toBeTruthy();
  });

  it('TC-05: duplicate email registration is rejected (409)', async () => {
    const res = await request(app).post('/api/auth/register').send(valid);
    expect(res.status).toBe(409);
    expect(res.body.code).toBe('conflict');
    expect(res.body.trace_id).toBeTruthy();
  });

  it('rejects weak passwords (422)', async () => {
    const res = await request(app)
      .post('/api/auth/register')
      .send({ ...valid, email: 'weak@example.com', password: 'weak' });
    expect(res.status).toBe(422);
  });

  it('logs in with correct credentials and rejects wrong ones', async () => {
    const okRes = await request(app).post('/api/auth/login').send({ email: valid.email, password: valid.password });
    expect(okRes.status).toBe(200);
    expect(okRes.body.tokens.access_token).toBeTruthy();

    const badRes = await request(app).post('/api/auth/login').send({ email: valid.email, password: 'WrongPass1!' });
    expect(badRes.status).toBe(401);
  });

  it('TC-06: returns and updates profile (reusable booking data)', async () => {
    const login = await request(app).post('/api/auth/login').send({ email: valid.email, password: valid.password });
    const token = login.body.tokens.access_token;

    const get = await request(app).get('/api/profile').set('Authorization', `Bearer ${token}`);
    expect(get.status).toBe(200);
    expect(get.body.profile.first_name).toBe('Nida');

    const put = await request(app)
      .put('/api/profile')
      .set('Authorization', `Bearer ${token}`)
      .send({ first_name: 'Nida', last_name: 'Sukjai', phone: '0899999999', emergency_phone: '0861112222', emergency_relation: 'Mother' });
    expect(put.status).toBe(200);
    expect(put.body.profile.phone).toBe('0899999999');
  });

  it('rejects unauthenticated profile access (401)', async () => {
    const res = await request(app).get('/api/profile');
    expect(res.status).toBe(401);
  });

  it('TC-04: social login on email collision requires explicit linking', async () => {
    setSocialVerifiers({
      google: async () => ({ provider: 'google', provider_user_id: 'g-1', email: valid.email, first_name: 'N', last_name: 'S' }),
      facebook: async () => ({ provider: 'facebook', provider_user_id: 'f-1', email: null, first_name: 'F', last_name: 'B' }),
    });
    const res = await request(app).post('/api/auth/google').send({ id_token: 'fake' });
    expect(res.status).toBe(200);
    expect(res.body.account_linking_required).toBe(true);
    expect(res.body.link_session_token).toBeTruthy();

    // Confirm linking with the returned token → real login.
    const linked = await request(app)
      .post('/api/auth/google')
      .send({ id_token: 'fake', link_session_token: res.body.link_session_token });
    expect(linked.status).toBe(200);
    expect(linked.body.account_linking_required).toBe(false);
    expect(linked.body.tokens.access_token).toBeTruthy();
  });

  it('TC-02: new Google user is created as traveler', async () => {
    setSocialVerifiers({
      google: async () => ({ provider: 'google', provider_user_id: 'g-new', email: 'fresh@example.com', first_name: 'Fresh', last_name: 'User' }),
      facebook: async () => ({ provider: 'facebook', provider_user_id: 'f-x', email: null, first_name: 'F', last_name: 'B' }),
    });
    const res = await request(app).post('/api/auth/google').send({ id_token: 'fake' });
    expect(res.status).toBe(200);
    expect(res.body.user.role).toBe('traveler');
    expect(res.body.tokens.access_token).toBeTruthy();
  });
});
