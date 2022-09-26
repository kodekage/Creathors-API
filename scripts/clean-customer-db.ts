import { Prisma, PrismaClient } from '@prisma/client';
import * as transactions from './transactions.json';
const prisma = new PrismaClient();

async function main() {
  // const helper = new Helpers();
  const userTipTransactions = transactions.transactions.filter(
    (trnx) => trnx.status === 'successful' && trnx.type === 'tip',
  );

  userTipTransactions.forEach(async (transaction) => {
    const customer = JSON.parse(transaction.customer);
    const findCustomer = await prisma.customer.findFirst({
      where: { email: customer.email },
    });

    if (findCustomer) {
      const currentVolume =
        findCustomer.totalVolume !== null
          ? findCustomer.totalVolume.toNumber()
          : 0;
      await prisma.customer.update({
        where: { email: findCustomer.email },
        data: {
          totalTransactions: Number(findCustomer.totalTransactions) + 1,
          totalVolume: new Prisma.Decimal(
            currentVolume + Number(transaction.amount),
          ),
        },
      });
    }
  });

  console.log(userTipTransactions);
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
