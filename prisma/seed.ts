import { PrismaClient, PayoutType, OfferStatus, AccountStatus, ApprovalStatus } from "@prisma/client";
import bcrypt from "bcryptjs";

const prisma = new PrismaClient();

async function main() {
  await prisma.conversion.deleteMany();
  await prisma.click.deleteMany();
  await prisma.affiliateOffer.deleteMany();
  await prisma.goal.deleteMany();
  await prisma.offer.deleteMany();
  await prisma.user.deleteMany();
  await prisma.affiliate.deleteMany();
  await prisma.advertiser.deleteMany();
  await prisma.networkSetting.deleteMany();

  await prisma.networkSetting.create({
    data: {
      id: "default",
      networkName: "AffNetwork",
      brandEmail: "support@affnetwork.local",
      trackingDomain: "localhost:3000",
    },
  });

  const passwordHash = await bcrypt.hash("password123", 10);

  const advertiser = await prisma.advertiser.create({
    data: {
      name: "Acme Ads",
      company: "Acme Marketing Ltd",
      email: "adv@acme.test",
      status: AccountStatus.ACTIVE,
    },
  });

  const advertiser2 = await prisma.advertiser.create({
    data: {
      name: "Nova Brands",
      company: "Nova Brands Inc",
      email: "adv@nova.test",
      status: AccountStatus.ACTIVE,
    },
  });

  const affiliate = await prisma.affiliate.create({
    data: {
      name: "Traffic Pro",
      company: "Traffic Pro Media",
      email: "aff@traffic.test",
      status: AccountStatus.ACTIVE,
      tier: "gold",
      paymentMethod: "paypal",
      paymentDetails: "aff@traffic.test",
    },
  });

  const affiliate2 = await prisma.affiliate.create({
    data: {
      name: "ClickForce",
      company: "ClickForce LLC",
      email: "aff@clickforce.test",
      status: AccountStatus.ACTIVE,
      tier: "default",
    },
  });

  await prisma.user.createMany({
    data: [
      {
        email: "admin@affnetwork.local",
        passwordHash,
        firstName: "Network",
        lastName: "Admin",
        role: "NETWORK",
      },
      {
        email: "aff@traffic.test",
        passwordHash,
        firstName: "Alex",
        lastName: "Publisher",
        role: "AFFILIATE",
        affiliateId: affiliate.id,
      },
      {
        email: "aff@clickforce.test",
        passwordHash,
        firstName: "Sam",
        lastName: "Publisher",
        role: "AFFILIATE",
        affiliateId: affiliate2.id,
      },
      {
        email: "adv@acme.test",
        passwordHash,
        firstName: "Jamie",
        lastName: "Advertiser",
        role: "ADVERTISER",
        advertiserId: advertiser.id,
      },
    ],
  });

  const offer1 = await prisma.offer.create({
    data: {
      name: "Finance Lead Gen - US",
      description: "High-intent personal loan leads. Desktop & mobile.",
      advertiserId: advertiser.id,
      status: OfferStatus.ACTIVE,
      payoutType: PayoutType.CPA,
      defaultPayout: 25,
      defaultRevenue: 40,
      offerUrl: "https://example.com/loan?clickid={transaction_id}&aff={affiliate_id}",
      previewUrl: "https://example.com/loan",
      isPublic: true,
      requireApproval: false,
      countries: "US,CA",
      conversionCap: 500,
      dailyConversionCap: 50,
    },
  });

  const offer2 = await prisma.offer.create({
    data: {
      name: "Ecom CPS - Global",
      description: "Fashion e-commerce, 8% revenue share.",
      advertiserId: advertiser2.id,
      status: OfferStatus.ACTIVE,
      payoutType: PayoutType.CPS,
      defaultPayout: 8,
      defaultRevenue: 12,
      offerUrl: "https://shop.example.com/?tid={transaction_id}",
      previewUrl: "https://shop.example.com",
      isPublic: true,
      requireApproval: true,
      countries: "",
    },
  });

  const offer3 = await prisma.offer.create({
    data: {
      name: "Mobile Game CPI - Tier1",
      description: "Install campaign for iOS/Android in Tier1 geos.",
      advertiserId: advertiser.id,
      status: OfferStatus.PAUSED,
      payoutType: PayoutType.CPI,
      defaultPayout: 1.5,
      defaultRevenue: 2.2,
      offerUrl: "https://play.example.com/app?click={transaction_id}",
      isPublic: false,
      requireApproval: true,
      countries: "US,GB,AU,DE",
    },
  });

  await prisma.goal.createMany({
    data: [
      {
        offerId: offer1.id,
        name: "Default",
        payout: 25,
        revenue: 40,
        payoutType: PayoutType.CPA,
        isDefault: true,
      },
      {
        offerId: offer2.id,
        name: "Purchase",
        payout: 8,
        revenue: 12,
        payoutType: PayoutType.CPS,
        isDefault: true,
      },
    ],
  });

  await prisma.affiliateOffer.createMany({
    data: [
      {
        affiliateId: affiliate.id,
        offerId: offer1.id,
        status: ApprovalStatus.APPROVED,
      },
      {
        affiliateId: affiliate.id,
        offerId: offer2.id,
        status: ApprovalStatus.APPROVED,
        customPayout: 9,
      },
      {
        affiliateId: affiliate2.id,
        offerId: offer1.id,
        status: ApprovalStatus.PENDING,
      },
    ],
  });

  // Sample clicks & conversions for dashboard demos
  const click1 = await prisma.click.create({
    data: {
      transactionId: "txn_demo_001",
      offerId: offer1.id,
      affiliateId: affiliate.id,
      ip: "203.0.113.10",
      country: "US",
      userAgent: "Mozilla/5.0",
      sub1: "fb",
    },
  });

  await prisma.click.create({
    data: {
      transactionId: "txn_demo_002",
      offerId: offer1.id,
      affiliateId: affiliate.id,
      ip: "198.51.100.22",
      country: "CA",
      userAgent: "Mozilla/5.0",
      sub1: "native",
    },
  });

  await prisma.conversion.create({
    data: {
      clickId: click1.id,
      offerId: offer1.id,
      affiliateId: affiliate.id,
      status: "APPROVED",
      payout: 25,
      revenue: 40,
      country: "US",
      sub1: "fb",
    },
  });

  console.log("Seed complete.");
  console.log("Login accounts (password: password123):");
  console.log("  Network:    admin@affnetwork.local");
  console.log("  Affiliate:  aff@traffic.test");
  console.log("  Advertiser: adv@acme.test");
}

main()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
