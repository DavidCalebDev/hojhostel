import { prisma } from "@/lib/prisma";
import { formatNigerianNumber } from "@/lib/whatsapp-cloud";

export interface HouseRecipientPreview {
  id: string;
  name: string;
  phone: string;
  normalizedPhone: string;
  status: "ACTIVE" | "OVERDUE";
  unitLabel: string;
}

export interface HouseAudienceSummary {
  id: string;
  name: string;
  location: string;
  activeCount: number;
  overdueCount: number;
  recipients: HouseRecipientPreview[];
}

type ResidentWithLocation = {
  id: string;
  name: string;
  phone: string;
  status: string;
  listing: { houseId: string; title: string } | null;
  room: { roomNumber: string; listing: { houseId: string; title: string } | null } | null;
};

/**
 * Resolves the house a resident currently belongs to.
 * Prefers the assigned room's house (accurate after room transfers) and falls back to listing.
 */
export function resolveResidentHouseId(resident: ResidentWithLocation): string | null {
  return resident.room?.listing?.houseId ?? resident.listing?.houseId ?? null;
}

function buildUnitLabel(resident: ResidentWithLocation): string {
  const roomNum = resident.room?.roomNumber;
  const listingTitle = resident.room?.listing?.title ?? resident.listing?.title ?? "";
  if (roomNum && listingTitle) return `${listingTitle} · ${roomNum}`;
  return roomNum || listingTitle || "Unassigned unit";
}

/**
 * Loads all active houses with live active/overdue resident counts and recipient previews.
 */
export async function getHouseAudienceSummaries(): Promise<HouseAudienceSummary[]> {
  const [houses, residents] = await Promise.all([
    prisma.house.findMany({
      where: { isActive: true },
      orderBy: { name: "asc" },
      select: { id: true, name: true, location: true },
    }),
    prisma.resident.findMany({
      where: { status: { in: ["ACTIVE", "OVERDUE"] } },
      orderBy: { name: "asc" },
      select: {
        id: true,
        name: true,
        phone: true,
        status: true,
        listing: { select: { houseId: true, title: true } },
        room: {
          select: {
            roomNumber: true,
            listing: { select: { houseId: true, title: true } },
          },
        },
      },
    }),
  ]);

  const byHouse = new Map<string, HouseRecipientPreview[]>();
  for (const h of houses) {
    byHouse.set(h.id, []);
  }

  for (const r of residents) {
    const houseId = resolveResidentHouseId(r);
    if (!houseId || !byHouse.has(houseId)) continue;

    byHouse.get(houseId)!.push({
      id: r.id,
      name: r.name,
      phone: r.phone,
      normalizedPhone: formatNigerianNumber(r.phone),
      status: r.status === "OVERDUE" ? "OVERDUE" : "ACTIVE",
      unitLabel: buildUnitLabel(r),
    });
  }

  return houses.map((h) => {
    const list = byHouse.get(h.id) || [];
    const activeCount = list.filter((r) => r.status === "ACTIVE").length;
    const overdueCount = list.filter((r) => r.status === "OVERDUE").length;
    return {
      id: h.id,
      name: h.name,
      location: h.location,
      activeCount,
      overdueCount,
      recipients: list,
    };
  });
}

/**
 * Fetches residents currently residing in the given houses, matching the exact
 * effective-house rule used in the admin preview.
 */
export async function getResidentsForHouses(
  houseIds: string[],
  includeOverdue: boolean
): Promise<{
  houses: { id: string; name: string }[];
  recipients: { phone: string; name: string; residentId: string }[];
}> {
  const cleanIds = Array.from(new Set(houseIds.map((id) => id.trim()).filter(Boolean)));
  if (cleanIds.length === 0) {
    return { houses: [], recipients: [] };
  }

  const houses = await prisma.house.findMany({
    where: { id: { in: cleanIds } },
    orderBy: { name: "asc" },
    select: { id: true, name: true },
  });

  if (houses.length === 0) {
    return { houses: [], recipients: [] };
  }

  const validHouseSet = new Set(houses.map((h) => h.id));
  const allowedStatuses: ("ACTIVE" | "OVERDUE")[] = includeOverdue
    ? ["ACTIVE", "OVERDUE"]
    : ["ACTIVE"];

  const candidates = await prisma.resident.findMany({
    where: {
      status: { in: allowedStatuses },
      OR: [
        { listing: { houseId: { in: Array.from(validHouseSet) } } },
        { room: { listing: { houseId: { in: Array.from(validHouseSet) } } } },
      ],
    },
    orderBy: { name: "asc" },
    select: {
      id: true,
      name: true,
      phone: true,
      status: true,
      listing: { select: { houseId: true, title: true } },
      room: {
        select: {
          roomNumber: true,
          listing: { select: { houseId: true, title: true } },
        },
      },
    },
  });

  const recipients = candidates
    .filter((r) => {
      const effectiveHouseId = resolveResidentHouseId(r);
      return effectiveHouseId !== null && validHouseSet.has(effectiveHouseId);
    })
    .map((r) => ({
      phone: r.phone,
      name: r.name,
      residentId: r.id,
    }));

  return { houses, recipients };
}
