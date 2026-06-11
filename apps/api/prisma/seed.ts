import { PrismaClient } from '@prisma/client';
import bcrypt from 'bcryptjs';
import { encryptField } from '../src/lib/crypto.js';

/**
 * Dev/staging seed harness (T-64). Idempotent by email. Creates an admin, an approved
 * organizer with a payout destination and an open trip, and a traveler.
 */
const prisma = new PrismaClient();
const PASSWORD = 'Str0ng!Pass';

async function upsertUser(email: string, role: string, organizerStatus: string, first: string, last: string, phone: string) {
  const password_hash = await bcrypt.hash(PASSWORD, 12);
  return prisma.user.upsert({
    where: { email },
    update: { role, organizer_status: organizerStatus },
    create: {
      email,
      password_hash,
      role,
      organizer_status: organizerStatus,
      email_verified: true,
      profile: { create: { first_name: first, last_name: last, phone } },
    },
  });
}

async function main() {
  const admin = await upsertUser('admin@tripder.com', 'admin', 'none', 'System', 'Admin', '0811111111');
  const organizer = await upsertUser('organizer@tripder.com', 'organizer', 'approved', 'Adventure', 'Guide', '0822222222');
  const traveler = await upsertUser('traveler@tripder.com', 'traveler', 'none', 'Nida', 'Sukjai', '0833333333');

  // Payout destination for the organizer.
  const hasBank = await prisma.bankAccount.findFirst({ where: { user_id: organizer.id } });
  if (!hasBank) {
    await prisma.bankAccount.create({
      data: {
        user_id: organizer.id,
        account_name: 'Adventure Guide Co., Ltd.',
        bank_name: 'Kasikornbank',
        branch_name: 'Siam Square',
        account_type: 'savings',
        account_number: encryptField('1234567890'),
      },
    });
    await prisma.promptpayProfile.create({
      data: { user_id: organizer.id, promptpay_type: 'phone', promptpay_value: encryptField('0822222222') },
    });
  }

  // One open trip with a package.
  const hasTrip = await prisma.trip.findFirst({ where: { organizer_user_id: organizer.id } });
  if (!hasTrip) {
    await prisma.trip.create({
      data: {
        organizer_user_id: organizer.id,
        title: 'Khao Yai Trail Adventure',
        activity_type: 'hiking',
        destination_name: 'Khao Yai National Park',
        meeting_point: 'PTT Bangna KM.8',
        google_map_url: 'https://maps.google.com/?q=14.4391,101.3725',
        travel_date: new Date('2026-09-20'),
        cutoff_at: new Date('2026-09-19T09:00:00+07:00'),
        capacity: 20,
        min_age: 20,
        status: 'open',
        description: 'One-day hiking trip for beginner to intermediate travelers.',
        packages: { create: [{ name: 'Standard Package', price_per_person: 2500, included_text: 'Transport, guide, lunch', excluded_text: 'Personal insurance' }] },
        booking_requirements: { create: { require_national_id: true, require_food_allergy: true } },
        policies: {
          create: {
            refund_policy_text: 'Organizer cancellation refunds the full amount.',
            risk_policy_text: 'Participants must accept adventure activity risks before booking.',
            pdpa_policy_text: 'Personal data is collected for booking and trip operation.',
            health_consent_text: 'Traveler consents to provide health data for trip safety.',
          },
        },
      },
    });
  }

  console.log('Seeded:', { admin: admin.email, organizer: organizer.email, traveler: traveler.email, password: PASSWORD });
}

main()
  .then(() => prisma.$disconnect())
  .catch(async (e) => {
    console.error(e);
    await prisma.$disconnect();
    process.exit(1);
  });
