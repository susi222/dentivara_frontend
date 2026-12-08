/**
 * Map coordinates [latitude, longitude] for each school's dental building, looked up on
 * 2026-11-25 from the dataset address with OpenStreetMap Nominatim and checked against the
 * school's state and ZIP code. Update this when a school's address changes.
 */
const SCHOOL_LOCATIONS: Record<string, readonly [number, number]> = {
  "a-t-still-missouri-school-of-dentistry-and-oral-health": [
    40.193931, -92.588977,
  ],
  "boston-university-henry-m-goldman-school-of-dental-medicine": [
    42.336375, -71.070162,
  ],
  "columbia-university-college-of-dental-medicine": [40.841984, -73.94369],
  "harvard-school-of-dental-medicine": [42.336169, -71.102047],
  "herman-ostrow-school-of-dentistry-of-usc": [34.024027, -118.286407],
  "howard-university-college-of-dentistry": [38.918836, -77.020905],
  "indiana-university-school-of-dentistry": [39.774042, -86.180019],
  "loma-linda-university-school-of-dentistry": [34.051443, -117.263503],
  "louisiana-state-university-school-of-dentistry": [29.991215, -90.083923],
  "marquette-university-school-of-dentistry": [43.038049, -87.936209],
  "meharry-medical-college-school-of-dentistry": [36.166186, -86.806237],
  "new-york-university-college-of-dentistry": [40.737995, -73.978422],
  "nova-southeastern-university-college-of-dental-medicine": [
    26.081157, -80.251139,
  ],
  "ponce-health-sciences-university": [17.993369, -66.619946],
  "rutgers-school-of-dental-medicine": [40.740416, -74.192302],
  "southern-illinois-university-school-of-dental-medicine": [
    38.903641, -90.144889,
  ],
  "the-maurice-h-kornberg-school-of-dentistry-temple-university": [
    40.002001, -75.15272,
  ],
  "the-ohio-state-university-college-of-dentistry": [39.99598, -83.016701],
  "the-university-of-iowa-college-of-dentistry-and-dental-clinics": [
    41.662717, -91.551638,
  ],
  "the-university-of-texas-at-san-antonio": [29.504865, -98.576116],
  "touro-college-of-dental-medicine-at-new-york-medical-college": [
    41.085258, -73.817516,
  ],
  "tufts-university-school-of-dental-medicine": [42.350837, -71.062594],
  "university-at-buffalo-school-of-dental-medicine": [42.955126, -78.821089],
  "university-of-alabama-at-birmingham-school-of-dentistry": [
    33.506948, -86.809215,
  ],
  "university-of-california-los-angeles-school-of-dentistry": [
    34.066409, -118.442028,
  ],
  "university-of-california-san-francisco-school-of-dentistry": [
    37.763314, -122.458192,
  ],
  "university-of-colorado-school-of-dental-medicine": [39.744138, -104.835921],
  "university-of-florida-college-of-dentistry": [29.641816, -82.342945],
  "university-of-illinois-chicago-college-of-dentistry": [41.87112, -87.668409],
  "university-of-louisville-school-of-dentistry": [38.249499, -85.74642],
  "university-of-michigan-school-of-dentistry": [42.279295, -83.736243],
  "university-of-minnesota-school-of-dentistry": [44.972905, -93.231421],
  "university-of-missouri-kansas-city-school-of-dentistry": [
    39.082149, -94.577038,
  ],
  "university-of-nebraska-medical-center-college-of-dentistry": [
    40.829271, -96.663367,
  ],
  "university-of-nevada-las-vegas-school-of-dental-medicine": [
    36.159805, -115.163806,
  ],
  "university-of-new-england-college-of-dental-medicine": [
    43.682832, -70.294251,
  ],
  "university-of-north-carolina-at-chapel-hill-adams-school-of-dentistry": [
    35.904673, -79.053359,
  ],
  "university-of-oklahoma-college-of-dentistry": [35.480298, -97.493146],
  "university-of-pennsylvania-school-of-dental-medicine": [
    39.952821, -75.202968,
  ],
  "university-of-pittsburgh-school-of-dental-medicine": [40.442106, -79.962812],
  "university-of-the-pacific-arthur-a-dugoni-school-of-dentistry": [
    37.782404, -122.405237,
  ],
  "university-of-washington-school-of-dentistry": [47.649411, -122.307638],
  "uthealth-houston-school-of-dentistry": [29.694572, -95.393173],
  "virginia-commonwealth-university-school-of-dentistry": [
    37.54202, -77.429044,
  ],
  "western-university-health-sciences-college-of-dental-medicine": [
    34.057978, -117.747745,
  ],
};

/** The school's coordinates, or null when it has none. */
export function schoolLocation(
  slug: string,
): { lat: number; lon: number } | null {
  if (!Object.hasOwn(SCHOOL_LOCATIONS, slug)) return null;
  const [lat, lon] = SCHOOL_LOCATIONS[slug];
  return { lat, lon };
}
