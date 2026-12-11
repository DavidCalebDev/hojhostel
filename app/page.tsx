import { prisma } from "@/lib/prisma";
import { getActiveCounts, deriveListingStatus } from "@/lib/occupancy";
import HomeClient, {
  HomeListing,
  HomeHouse,
  HomeTestimonial,
  HomeGalleryImage,
} from "@/components/HomeClient";

export const dynamic = "force-dynamic";

export default async function Home() {
  let houses: HomeHouse[] = [];
  let listings: HomeListing[] = [];
  let testimonials: HomeTestimonial[] = [];
  let galleryImages: HomeGalleryImage[] = [];
  let settingsMap: Record<string, string> = {};
  let liveCounts: { byListing: Map<string, number>; byRoom: Map<string, number> } = {
    byListing: new Map(),
    byRoom: new Map(),
  };

  try {
    const [housesRes, listingsRes, testimonialsRes, settingsRes, galleryRes, countsRes] =
      await Promise.all([
        prisma.house.findMany({ where: { isActive: true }, orderBy: { name: "asc" } }),
        prisma.listing.findMany({
          where: { isPublished: true },
          include: { house: true },
          orderBy: { price: "asc" },
        }),
        prisma.testimonial.findMany({
          where: { isActive: true },
          orderBy: { createdAt: "desc" },
        }),
        prisma.setting.findMany(),
        prisma.galleryImage.findMany({
          include: { house: true },
          orderBy: { createdAt: "desc" },
        }),
        getActiveCounts(),
      ]);

    houses = housesRes.map((h) => ({
      id: h.id,
      name: h.name,
      location: h.location,
      description: h.description,
    }));
    testimonials = testimonialsRes.map((t) => ({
      id: t.id,
      content: t.content,
      authorName: t.authorName,
      role: t.role,
      rating: t.rating,
    }));
    galleryImages = galleryRes.map((g) => ({
      id: g.id,
      url: g.url,
      caption: g.caption,
      house: g.house ? { name: g.house.name } : null,
    }));
    liveCounts = countsRes;

    settingsRes.forEach((s) => {
      settingsMap[s.key] = s.value;
    });

    listings = listingsRes.map((l) => {
      const occ = liveCounts.byListing.get(l.id) ?? 0;
      const liveStatus =
        l.status === "MAINTENANCE" ? "MAINTENANCE" : deriveListingStatus(occ, l.capacity);
      return {
        id: l.id,
        title: l.title,
        price: Number(l.price),
        capacity: l.capacity,
        occupied: occ,
        status: liveStatus,
        amenities: Array.isArray(l.amenities) ? l.amenities : [],
        images: Array.isArray(l.images) ? l.images : [],
        isFeatured: l.isFeatured,
        house: l.house ? { id: l.house.id, name: l.house.name, location: l.house.location } : null,
      };
    });
  } catch {
    // Database might not be connected yet (build time)
  }

  const whatsapp = settingsMap["whatsapp_number"] || "+2348145416775";
  const whatsappLink = `https://wa.me/${whatsapp.replace(/[^0-9]/g, "")}`;
  const contactEmail = settingsMap["contact_email"] || "info@hojhostel.com";
  const heroImageUrl = settingsMap["hero_image_url"] || "/images/hero-hoj.jpg";
  const logoUrl = settingsMap["logo_url"] || null;
  const showAuth = settingsMap["enable_user_auth"] !== "false";

  const displayListings: HomeListing[] =
    listings.length > 0
      ? listings
      : [
          {
            id: "cmnat49x8000211ef4o50fs1k",
            title: "7 Bed Spaces",
            price: 30000,
            capacity: 7,
            occupied: 2,
            status: "AVAILABLE",
            amenities: ["Storage", "Wi-Fi", "cleaning and kitchen"],
            isFeatured: false,
            house: { name: "HOJ 1: Golden Rays Estate" },
          },
          {
            id: "cmofqric40001jn1igiyrv22c",
            title: "14 Bed Spaces",
            price: 40000,
            capacity: 14,
            occupied: 3,
            status: "AVAILABLE",
            amenities: ["All amenities", "flexible duration"],
            isFeatured: false,
            house: { name: "HOJ 2: Greenland Estate" },
          },
          {
            id: "cmnc5au900004olrrjxbbhdet",
            title: "Single Room A",
            price: 40000,
            capacity: 1,
            occupied: 1,
            status: "FULL",
            amenities: ["Private room with Wi-Fi", "cleaning and kitchen"],
            isFeatured: false,
            house: { name: "HOJ 1: Golden Rays Estate" },
          },
          {
            id: "cmnc5au900005olrrecx7v51m",
            title: "Single Room B",
            price: 70000,
            capacity: 1,
            occupied: 0,
            status: "AVAILABLE",
            amenities: ["Premium private room"],
            isFeatured: true,
            house: { name: "HOJ 2: Greenland Estate" },
          },
        ];

  const displayHouses: HomeHouse[] =
    houses.length > 0
      ? houses
      : [
          {
            id: "hoj-1",
            name: "HOJ 1: Golden Rays Estate",
            location: "Golden Rays Estate, Olokonla",
            description:
              "Main location, every amenity.",
          },
          {
            id: "hoj-2",
            name: "HOJ 2: Greenland Estate",
            location: "Greenland Estate, Olokonla Ajah",
            description:
              "Fully launched and operational location offering shared bed spaces and private rooms to the trusted HOJ standard.",
          },
          {
            id: "hoj-3",
            name: "HOJ 3: Golden Rays Estate",
            location: "Golden Rays Estate, Olokonla-Ajah",
            description: "New expansion property in Golden Rays Estate.",
          },
          {
            id: "hoj-garden",
            name: "HOJ Garden",
            location: "Jubril Estate, off DKK bus stop",
            description: "Quiet, comfortable, and convenient living in Ajah.",
          },
        ];

  const lowestWeeklyPrice =
    displayListings.length > 0
      ? Math.min(...displayListings.map((l) => Number(l.price) || 30000))
      : 30000;

  const totalOpenBeds = displayListings.reduce((sum, l) => {
    if (l.status === "MAINTENANCE") return sum;
    return sum + Math.max(0, (l.capacity || 0) - (l.occupied || 0));
  }, 0);

  const todayStr = new Date().toISOString().split("T")[0];

  return (
    <HomeClient
      listings={displayListings}
      houses={displayHouses}
      testimonials={testimonials}
      galleryImages={galleryImages}
      whatsapp={whatsapp}
      whatsappLink={whatsappLink}
      contactEmail={contactEmail}
      heroImageUrl={heroImageUrl}
      logoUrl={logoUrl}
      showAuth={showAuth}
      lowestWeeklyPrice={lowestWeeklyPrice}
      totalOpenBeds={totalOpenBeds}
      todayStr={todayStr}
    />
  );
}
