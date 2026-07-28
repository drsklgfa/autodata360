import { PrismaClient, ProductCode, UserRole } from '@prisma/client';
import bcrypt from 'bcryptjs';

const prisma = new PrismaClient();

async function main() {
  await prisma.product.upsert({
    where: { code: ProductCode.ESSENCIAL },
    update: {},
    create: {
      code: ProductCode.ESSENCIAL,
      name: 'Relatório Essencial',
      description: 'Identificação, situação cadastral, débitos, FIPE e AutoScore básico.',
      priceCents: 590,
      maxProviderCostCents: 250,
      providerStrategyJson: ['registry', 'debts'],
      featuresJson: [
        'Identificação veicular',
        'Situação cadastral',
        'Débitos disponíveis',
        'Valor FIPE',
        'AutoScore básico',
        'PDF resumido'
      ]
    }
  });

  await prisma.product.upsert({
    where: { code: ProductCode.COMPLETO },
    update: {},
    create: {
      code: ProductCode.COMPLETO,
      name: 'Relatório Completo',
      description: 'Histórico ampliado, leilão, sinistro, restrições e AutoScore detalhado.',
      priceCents: 1390,
      maxProviderCostCents: 650,
      providerStrategyJson: ['registry', 'debts', 'auction'],
      featuresJson: [
        'Tudo do Essencial',
        'Histórico de leilão',
        'Indicadores de sinistro',
        'Recuperação financeira',
        'Linha do tempo',
        'AutoScore detalhado',
        'PDF completo'
      ]
    }
  });

  const email = process.env.ADMIN_EMAIL;
  const password = process.env.ADMIN_PASSWORD;
  if (email && password) {
    await prisma.user.upsert({
      where: { email: email.toLowerCase() },
      update: { role: UserRole.ADMIN, isActive: true },
      create: {
        name: 'Administrador',
        email: email.toLowerCase(),
        passwordHash: await bcrypt.hash(password, 12),
        role: UserRole.ADMIN,
        emailVerified: true
      }
    });
  }
}

main().finally(() => prisma.$disconnect());
