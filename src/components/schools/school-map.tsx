import { Expand, ExternalLink, Navigation } from "lucide-react";
import { schoolLocation } from "@/content/school-locations";

/**
 * A small OpenStreetMap map with a pin on the school, plus links to open it in Google Maps or
 * get directions there. The map loads only when it scrolls into view; the Google links contact
 * Google only when clicked. Nothing is shown for a school without coordinates.
 */
export function SchoolMap({
  slug,
  name,
  address,
}: {
  slug: string;
  name: string;
  address: string;
}) {
  const location = schoolLocation(slug);
  if (!location) return null;
  const { lat, lon } = location;

  // About 1 km across: the building and its surrounding streets.
  const bbox = [lon - 0.006, lat - 0.0035, lon + 0.006, lat + 0.0035]
    .map((n) => n.toFixed(6))
    .join(",");
  const embed = `https://www.openstreetmap.org/export/embed.html?bbox=${bbox}&layer=mapnik&marker=${lat},${lon}`;
  const query = encodeURIComponent(address ? `${name}, ${address}` : name);
  const openInMaps = `https://www.google.com/maps/search/?api=1&query=${query}`;
  const directions = `https://www.google.com/maps/dir/?api=1&destination=${lat},${lon}`;

  return (
    <div className="border-ink-100 border-b">
      <div className="bg-aqua-50 relative h-56">
        <iframe
          title={`Map showing the location of ${name}`}
          src={embed}
          loading="lazy"
          referrerPolicy="no-referrer"
          // Keyboard users can tab into the map: show where focus is.
          className="focus:outline-aqua-500 h-full w-full border-0 focus:outline-3 focus:-outline-offset-3"
        />
        <a
          href={openInMaps}
          target="_blank"
          rel="noopener noreferrer"
          aria-label={`Open ${name} in Google Maps (opens in a new tab)`}
          title="Open larger map"
          className="text-ink-900 shadow-soft hover:bg-aqua-50 absolute top-2 left-2 flex size-8 items-center justify-center rounded-lg bg-white"
        >
          <Expand aria-hidden="true" className="size-4" />
        </a>
      </div>
      <div className="flex flex-wrap gap-x-5 px-5 py-0.5 text-sm">
        <a
          href={openInMaps}
          target="_blank"
          rel="noopener noreferrer"
          className="text-aqua-700 hover:text-ink-900 inline-flex min-h-11 items-center gap-1 font-semibold"
        >
          Open in Google Maps
          <ExternalLink aria-hidden="true" className="size-3.5" />
          <span className="sr-only">(opens in a new tab)</span>
        </a>
        <a
          href={directions}
          target="_blank"
          rel="noopener noreferrer"
          className="text-aqua-700 hover:text-ink-900 inline-flex min-h-11 items-center gap-1 font-semibold"
        >
          <Navigation aria-hidden="true" className="size-3.5" />
          Directions
          <span className="sr-only">(opens in a new tab)</span>
        </a>
      </div>
    </div>
  );
}
