import { PrismaClient } from "@prisma/client";

const prisma = new PrismaClient();

async function main() {
  console.log("🌱 بدء تغذية قاعدة البيانات بنماذج قياسات وتصاميم أولية...");

  // تنظيف أولي
  await prisma.adjustmentLog.deleteMany({});
  await prisma.generatedFile.deleteMany({});
  await prisma.design.deleteMany({});
  await prisma.measurement.deleteMany({});
  await prisma.client.deleteMany({});

  // 1. زبونة: أميرة العلي (مقاس 38 قياسي - تنورة وفستان كلاسيكي)
  const client1 = await prisma.client.create({
    data: {
      name: "أميرة العلي",
      phone: "0551234567",
      notes: "زبونة دائمة - تفضل الأقمشة القطنية المنسوجة بدون مطاطية وتفضل قصات مريحة عند الخصر",
      measurements: {
        create: {
          unit: "cm",
          bust: 92.0,
          waist: 70.0,
          hips: 98.0,
          shoulderWidth: 39.0,
          neckCircumference: 36.0,
          frontWaistLength: 42.0,
          backLength: 40.5,
          bustHeight: 26.0,
          bustDistance: 19.0,
          sleeveLength: 58.0,
          armCircumference: 29.0,
          wristCircumference: 16.5,
          skirtLength: 65.0,
          dressLength: 110.0,
          fabricType: "woven",
          easeAllowance: 4.0,
          notes: "قياس مريح لفصل الصيف",
        },
      },
    },
    include: {
      measurements: true,
    },
  });

  // 2. زبونة: سارة المنصور (مقاس 42 - بلوزة وتنورة مستقيمة)
  const client2 = await prisma.client.create({
    data: {
      name: "سارة المنصور",
      phone: "0509876543",
      notes: "تفضل ياقات V-neck مع أكمام ثلاثة أرباع",
      measurements: {
        create: {
          unit: "cm",
          bust: 100.0,
          waist: 82.0,
          hips: 108.0,
          shoulderWidth: 41.5,
          neckCircumference: 38.0,
          frontWaistLength: 44.0,
          backLength: 42.0,
          bustHeight: 28.0,
          bustDistance: 20.5,
          sleeveLength: 45.0,
          armCircumference: 33.0,
          wristCircumference: 17.5,
          skirtLength: 72.0,
          dressLength: 125.0,
          fabricType: "woven",
          easeAllowance: 5.0,
          notes: "تفضيل بنس جانبية لراحة الصدر",
        },
      },
    },
    include: {
      measurements: true,
    },
  });

  // 3. تصميم تجريبي
  await prisma.design.create({
    data: {
      clientId: client1.id,
      name: "تنورة كلاسيكية مستقيمة (A-Line Skirt)",
      patternDesignName: "basic-skirt",
      status: "reviewed",
      patternOptionsJson: JSON.stringify({
        skirtLength: 65,
        waistBandWidth: 3.5,
        hemAllowance: 3.0,
        seamAllowance: 1.5,
        frontDartsCount: 2,
        backDartsCount: 2,
        flareAngle: 5,
      }),
      aiAnalysisJson: JSON.stringify({
        silhouette: "a-line",
        waistline: "natural",
        skirtLength: "knee",
        closureType: "back-zipper",
        confidence: { silhouette: 0.94, waistline: 0.98 },
      }),
      adjustments: {
        create: [
          {
            fieldName: "flareAngle",
            originalValue: "0 (مستقيمة تماماً)",
            adjustedValue: "5 درجات اتساع إضافي",
            note: "تعديل الوالدة لإعطاء حرية أكبر أثناء المشي",
          },
        ],
      },
    },
  });

  console.log(`✅ تم إنشاء ${client1.name} و ${client2.name} وتصميم تجريبي بنجاح!`);
}

main()
  .catch((e) => {
    console.error("❌ خطأ أثناء تغذية البيانات:", e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
