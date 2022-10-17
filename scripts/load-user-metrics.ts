import { PrismaClient } from '@prisma/client';
import * as Mixpanel from 'mixpanel';
import { MixpanelEvents } from '../src/enums/metrics';

const token = process.argv[2];

const mixpanel = Mixpanel.init(token);

const prisma = new PrismaClient();

async function main() {
  const users = await prisma.user.findMany();

  users.forEach((user) => {
    mixpanel.track(MixpanelEvents.USER_SIGNUP, {
      distinct_id: user.id,
      user_name: user.userName,
    });

    mixpanel.people.set(user.id, {
      $first_name: user.firstName,
      $last_name: user.lastName,
      $created: new Date().toISOString(),
      total_tips: 0,
      total_tip_earning: 0,
      total_withdrawal: 0,
      total_withdrawal_amount: 0,
    });
  });

  console.log('DONE');
}

main()
  .then(async () => {
    await prisma.$disconnect();
  })
  .catch(async (e) => {
    console.error(e);
    await prisma.$disconnect();
    process.exit(1);
  });
