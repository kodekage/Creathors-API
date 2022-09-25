import {
  Prisma,
  PrismaClient,
  TipTransactionStatus,
  WithdrawalStatus,
} from '@prisma/client';
import * as users from './users.json';
import * as transactions from './transactions.json';
import { Helpers } from '../src/lib/services/helpers';
const prisma = new PrismaClient();

const userName = process.argv[2];

async function main() {
  const helper = new Helpers();
  const user = users.users.find((user) => user.userName === userName);
  const userTipTransactions = transactions.transactions.filter(
    (trnx) =>
      trnx.creathorId === user.uid &&
      trnx.status === 'successful' &&
      trnx.type === 'tip',
  );

  const userWithdrawalTransactions = transactions.transactions.filter(
    (trnx) =>
      trnx.creathorId === user.uid &&
      trnx.status === 'successful' &&
      trnx.type === 'withdrawal',
  );

  userTipTransactions.forEach(async (transaction) => {
    const customer = JSON.parse(transaction.customer);
    const findCustomer = await prisma.customer.findFirst({
      where: { email: customer.email },
    });
    const tipLink = await prisma.tipLink.findFirst({
      where: { userId: transaction.creathorId },
    });
    const user = await prisma.user.findFirst({
      where: { id: transaction.creathorId },
    });

    await prisma.tipTransaction.create({
      data: {
        transactionId: Number(transaction.transactionId),
        reference: helper.generateTransactionReference(),
        status: TipTransactionStatus.SUCCESSFUL,
        amount: new Prisma.Decimal(Number(transaction.amount)),
        userId: user.id,
        tipLinkId: tipLink.id,
        customerId: findCustomer.id,
        currencyId: tipLink.currencyId,
      },
    });
  });

  userWithdrawalTransactions.forEach(async (transaction) => {
    const user = await prisma.user.findFirst({
      where: { id: transaction.creathorId },
    });
    const withdrawalAccount = await prisma.withdrawalAccount.findFirst({
      where: { userId: transaction.creathorId },
    });
    const userWallet = await prisma.userWallet.findFirst({
      where: { userId: user.id },
    });

    await prisma.withdrawalTransaction.create({
      data: {
        transactionId: Number(transaction.transactionId),
        reference: helper.generateTransactionReference(),
        status: WithdrawalStatus.SUCCESSFUL,
        amount: new Prisma.Decimal(Number(transaction.amount)),
        userId: user.id,
        withdrawalAccountId: withdrawalAccount.id,
        userWalletId: userWallet.id,
      },
    });
  });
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
