import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import JournalNewClient from "@/components/JournalNewClient";

export default async function NewTradePage() {
  const session = await getServerSession(authOptions);
  if (!session?.user?.id) return null;
  const plans = await prisma.tradePlan.findMany({
    where: { userId: session.user.id, isActive: true },
    select: { id: true, name: true },
  });

  return (
    <div>
      <h1 className="text-2xl font-bold mb-6">Log trade</h1>
      <JournalNewClient plans={plans} />
    </div>
  );
}
