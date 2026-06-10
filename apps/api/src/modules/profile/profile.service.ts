import { prisma } from '../../lib/prisma.js';
import { errors } from '../../lib/errors.js';
import type { UpdateProfileInput } from './profile.validators.js';

function profileView(p: {
  first_name: string;
  last_name: string;
  phone: string;
  emergency_phone: string | null;
  emergency_relation: string | null;
}) {
  return {
    first_name: p.first_name,
    last_name: p.last_name,
    phone: p.phone,
    emergency_phone: p.emergency_phone,
    emergency_relation: p.emergency_relation,
  };
}

export async function getProfile(userId: bigint) {
  const user = await prisma.user.findUnique({ where: { id: userId }, include: { profile: true } });
  if (!user || !user.profile) throw errors.notFound('Profile not found');
  return {
    user: { id: user.id, email: user.email, role: user.role, organizer_status: user.organizer_status },
    profile: profileView(user.profile),
  };
}

export async function updateProfile(userId: bigint, input: UpdateProfileInput) {
  const existing = await prisma.userProfile.findUnique({ where: { user_id: userId } });
  if (!existing) throw errors.notFound('Profile not found');
  const updated = await prisma.userProfile.update({
    where: { user_id: userId },
    data: {
      first_name: input.first_name,
      last_name: input.last_name,
      phone: input.phone,
      emergency_phone: input.emergency_phone ?? null,
      emergency_relation: input.emergency_relation ?? null,
    },
  });
  return { message: 'Profile updated successfully', profile: profileView(updated) };
}
