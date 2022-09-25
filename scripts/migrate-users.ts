import { Prisma, PrismaClient, Status, WalletType } from '@prisma/client';
import * as users from './users.json';
import * as links from './links.json';
import * as transactions from './transactions.json';
import { Helpers } from '../src/lib/services/helpers';
const prisma = new PrismaClient();

const userName = process.argv[2];

const banks = [
  { id: '174', code: '401', name: 'ASO Savings and & Loans' },
  { id: '191', code: '044', name: 'Access Bank' },
  { id: '147', code: '323', name: 'Access Money' },
  { id: '173', code: '317', name: 'Cellulant' },
  { id: '162', code: '303', name: 'ChamsMobile' },
  { id: '145', code: '023', name: 'CitiBank' },
  { id: '183', code: '559', name: 'Coronation Merchant Bank' },

  { id: '164', code: '551', name: 'Covenant Microfinance Bank' },

  { id: '170', code: '063', name: 'Diamond Bank' },

  { id: '148', code: '302', name: 'Eartholeum' },

  { id: '153', code: '307', name: 'EcoMobile' },

  { id: '152', code: '050', name: 'Ecobank Plc' },

  { id: '169', code: '084', name: 'Enterprise Bank' },

  { id: '136', code: '309', name: 'FBNMobile' },

  { id: '187', code: '314', name: 'FET' },

  { id: '184', code: '601', name: 'FSDH' },

  { id: '144', code: '070', name: 'Fidelity Bank' },

  { id: '154', code: '318', name: 'Fidelity Mobile' },

  { id: '137', code: '011', name: 'First Bank of Nigeria' },

  { id: '186', code: '214', name: 'First City Monument Bank' },

  { id: '159', code: '501', name: 'Fortis Microfinance Bank' },

  { id: '134', code: '308', name: 'FortisMobile' },

  { id: '177', code: '058', name: 'GTBank Plc' },

  { id: '189', code: '315', name: 'GTMobile' },

  { id: '1731', code: '103', name: 'Globus Bank' },

  { id: '149', code: '324', name: 'Hedonmark' },

  { id: '175', code: '030', name: 'Heritage' },

  { id: '1413', code: '090175', name: 'HighStreet MFB bank' },

  { id: '165', code: '415', name: 'Imperial Homes Mortgage Bank' },

  { id: '151', code: '301', name: 'JAIZ Bank' },

  { id: '176', code: '402', name: 'Jubilee Life Mortgage Bank' },

  { id: '181', code: '082', name: 'Keystone Bank' },

  { id: '185', code: '313', name: 'Mkudi' },

  { id: '150', code: '325', name: 'MoneyBox' },

  { id: '156', code: '999', name: 'NIP Virtual Bank' },

  { id: '166', code: '552', name: 'NPF MicroFinance Bank' },

  { id: '139', code: '990', name: 'Omoluabi Mortgage Bank' },

  { id: '182', code: '327', name: 'Pagatech' },

  { id: '132', code: '560', name: 'Page MFBank' },

  { id: '167', code: '526', name: 'Parralex' },

  { id: '160', code: '329', name: 'PayAttitude Online' },

  { id: '171', code: '305', name: 'Paycom' },

  { id: '180', code: '076', name: 'Polaris Bank' },

  { id: '140', code: '311', name: 'ReadyCash (Parkway)' },

  { id: '163', code: '403', name: 'SafeTrust Mortgage Bank' },

  { id: '158', code: '221', name: 'Stanbic IBTC Bank' },

  { id: '133', code: '304', name: 'Stanbic Mobile Money' },

  { id: '142', code: '068', name: 'Standard Chartered Bank' },

  { id: '179', code: '232', name: 'Sterling Bank' },

  { id: '138', code: '326', name: 'Sterling Mobile' },

  { id: '172', code: '100', name: 'SunTrust Bank' },

  { id: '567', code: '90115', name: 'TCF MFB' },

  { id: '135', code: '328', name: 'TagPay' },

  { id: '155', code: '319', name: 'TeasyMobile' },

  { id: '188', code: '523', name: 'Trustbond' },

  { id: '178', code: '032', name: 'Union Bank' },

  { id: '190', code: '033', name: 'United Bank for Africa' },

  { id: '146', code: '215', name: 'Unity Bank' },

  { id: '157', code: '320', name: 'VTNetworks' },

  { id: '168', code: '035', name: 'Wema Bank' },

  { id: '141', code: '057', name: 'Zenith Bank' },

  { id: '161', code: '322', name: 'ZenithMobile' },

  { id: '143', code: '306', name: 'eTranzact' },
];

async function main() {
  const helper = new Helpers();
  const user = users.users.find((user) => user.userName === userName);
  const userLink = links.links.find((link) => link.id === user.linkId);
  const userTipTransactions = transactions.transactions.filter(
    (trnx) =>
      trnx.creathorId === user.uid &&
      trnx.status === 'successful' &&
      trnx.type === 'tip',
  );

  const userTipLinkCustomers = userTipTransactions.map((link) =>
    JSON.parse(link.customer),
  );

  const tipAmounts = userTipTransactions.map((tip) => Number(tip.amount));

  const totalTipIncome = tipAmounts.reduce((prev, cur) => prev + cur, 0);

  const wallets = await prisma.walletType.findMany({
    select: { id: true, name: true },
  });
  const defaultCurrency = await prisma.currency.findFirst({
    where: { code: 'NGN' },
    select: { id: true },
  });

  userTipLinkCustomers.forEach(async (customer) => {
    await prisma.customer.upsert({
      where: { email: customer.email },
      update: {},
      create: {
        email: customer.email,
        name: customer.name,
        phoneNumber: customer.phone,
      },
    });
  });

  await prisma.user.create({
    select: {
      userName: true,
      email: true,
    },
    data: {
      id: user.uid,
      firstName: user.firstName.trim(),
      isEmailVerified: user.isVerified,
      lastName: user.lastName.trim(),
      email: user.email.trim(),
      password: user.password,
      phoneNumber: user.phone.trim(),
      userName: user.userName.trim(),
      createdAt: user.createdAt,
      updatedAt: user.updatedAt,
      userNotificationConfigurations: {
        create: {
          loginPushAlert: true,
          loginEmailAlert: true,
          transactionEmailAlert: true,
          transactionPushAlert: true,
        },
      },
      userWallets: {
        createMany: {
          data: wallets.map((wallet: WalletType) => {
            if (wallet.name === 'TipWallet') {
              return {
                balance: new Prisma.Decimal(Number(user.creathorBalance)),
                walletTypeId: wallet.id,
                currencyId: defaultCurrency.id,
              };
            }

            return {
              balance: new Prisma.Decimal(0),
              walletTypeId: wallet.id,
              currencyId: defaultCurrency.id,
            };
          }),
        },
      },
      withdrawalAccounts: {
        create: [
          {
            bankCode: user.bank.trim(),
            bankName: banks.find((b) => b.code === user.bank.trim()).name,
            accountName: user.accountName.trim(),
            accountNumber: user.accountNumber.trim(),
            currencyId: defaultCurrency.id,
          },
        ],
      },
      tipLinks: userLink
        ? {
            create: {
              income: new Prisma.Decimal(totalTipIncome),
              totalTips: userTipTransactions.length,
              currencyId: defaultCurrency.id,
              status: Status.ENABLED,
              description: userLink.description.trim(),
              slug: helper.sluggify(userLink.title, ' ').trim(),
              title: userLink.title.trim(),
              createdAt: userLink.createdAt,
              updatedAt: userLink.updatedAt,
            },
          }
        : {},
    },
  });

  console.log(userTipLinkCustomers);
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
