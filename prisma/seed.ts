import { PrismaClient } from '@prisma/client';
const prisma = new PrismaClient();

async function main() {
  const tipWallet = await prisma.walletType.upsert({
    where: { name: 'TipWallet' },
    update: {},
    create: {
      name: 'TipWallet',
      description: 'Creathor Wallet for receiving tip payments',
      slug: 'tip-wallet',
    },
  });

  const storeWallet = await prisma.walletType.upsert({
    where: { name: 'StoreWallet' },
    update: {},
    create: {
      name: 'StoreWallet',
      description: 'Creathor Wallet for receiving store payments',
      slug: 'store-wallet',
    },
  });

  const affliateWallet = await prisma.walletType.upsert({
    where: { name: 'AffliateWallet' },
    update: {},
    create: {
      name: 'AffliateWallet',
      description: 'Creathor Wallet for receiving affliate payments',
      slug: 'affliate-wallet',
    },
  });

  const ngnCurrency = await prisma.currency.upsert({
    where: { code: 'NGN' },
    update: {},
    create: {
      code: 'NGN',
      symbol: 'NGN',
      description: 'Nigeria Nairas Currency',
      shortName: 'Nairas',
      name: 'Nigeria Nairas',
      status: 'ENABLED',
    },
  });

  console.log(tipWallet, storeWallet, affliateWallet, ngnCurrency);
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
