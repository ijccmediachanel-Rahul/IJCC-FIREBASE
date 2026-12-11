export type RegionKey = "all" | "north" | "east" | "west" | "south";

export const REGION_OPTIONS: {
  key: RegionKey;
  label: string;
  labelJa: string;
  description: string;
}[] = [
  {
    key: "all",
    label: "All India",
    labelJa: "全インド",
    description: "Browse every accredited JESDC centre across India",
  },
  {
    key: "north",
    label: "North India",
    labelJa: "北インド",
    description: "Delhi NCR, Haryana, UP, Punjab, Rajasthan & Uttarakhand",
  },
  {
    key: "east",
    label: "East India",
    labelJa: "東インド",
    description: "West Bengal, Assam, Bihar, Jharkhand, Odisha & North-East",
  },
  {
    key: "west",
    label: "West India",
    labelJa: "西インド",
    description: "Maharashtra, Gujarat, Goa & Madhya Pradesh",
  },
  {
    key: "south",
    label: "South India",
    labelJa: "南インド",
    description: "Karnataka, Tamil Nadu, Telangana, Andhra Pradesh & Kerala",
  },
];

export function inferCentreRegion(
  explicitRegion?: string,
  stateName?: string,
  cityName?: string
): Exclude<RegionKey, "all"> {
  const exp = (explicitRegion || "").toLowerCase().trim();
  if (exp === "north" || exp === "east" || exp === "west" || exp === "south") {
    return exp;
  }

  const text = `${stateName || ""} ${cityName || ""}`.toLowerCase();

  if (
    /west bengal|kolkata|bihar|patna|jharkhand|ranchi|odisha|bhubaneswar|assam|dibrugarh|guwahati|sikkim|tripura|meghalaya|manipur|mizoram|nagaland|arunachal/.test(
      text
    )
  ) {
    return "east";
  }

  if (
    /karnataka|bengaluru|bangalore|tamil nadu|chennai|coimbatore|telangana|hyderabad|andhra|visakhapatnam|kerala|kochi|trivandrum|puducherry/.test(
      text
    )
  ) {
    return "south";
  }

  if (
    /maharashtra|mumbai|pune|nagpur|gujarat|ahmedabad|surat|vadodara|goa|madhya pradesh|indore|bhopal|chhattisgarh|raipur/.test(
      text
    )
  ) {
    return "west";
  }

  return "north";
}

export function getCentreFallbackImage(cityName?: string, name?: string): string {
  const combined = `${cityName || ""} ${name || ""}`.toLowerCase();
  if (combined.includes("delhi")) {
    return "https://images.unsplash.com/photo-1524178232363-1fb2b075b655?auto=format&fit=crop&w=900&q=80";
  }
  if (combined.includes("kolkata") || combined.includes("bengal")) {
    return "https://images.unsplash.com/photo-1580582932707-520aed937b7b?auto=format&fit=crop&w=900&q=80";
  }
  if (combined.includes("assam") || combined.includes("dibrugarh")) {
    return "https://images.unsplash.com/photo-1522202176988-66273c2fd55f?auto=format&fit=crop&w=900&q=80";
  }
  if (combined.includes("patna") || combined.includes("bihar")) {
    return "https://images.unsplash.com/photo-1531482615713-2afd69097998?auto=format&fit=crop&w=900&q=80";
  }
  return "https://images.unsplash.com/photo-1497633762265-9d179a990aa6?auto=format&fit=crop&w=900&q=80";
}

export const DEFAULT_CENTRES = [
  {
    _id: "jesdc-delhi",
    name: "JESDC Delhi NCR (Central Training Hub)",
    cityName: "New Delhi",
    stateName: "Delhi NCR",
    region: "north",
    address: "IJCC Secretariat, Core 4B, India Habitat Centre / Barakhamba Road, New Delhi, PIN - 110001",
    coordinatorName: "Shri Rajesh Sharma (Senior Skilling Director)",
    phone: "+91-92679 19281",
    email: "delhi@jesdc.ijcc.in",
    timings: "Mon–Sat, 09:00 AM – 06:30 PM",
    googleMapUrl: "https://maps.google.com/?q=New+Delhi",
    imageUrl: "https://images.unsplash.com/photo-1524178232363-1fb2b075b655?auto=format&fit=crop&w=900&q=80",
    programsAvailable: [
      "SSW / TITP Japanese (Blue-Collar)",
      "Japanese for University Students",
      "Japanese for Professionals (IT / Non-IT)",
      "Japanese for Further Studies",
      "University Admission Assistance",
    ],
    facilities: [
      "Japanese Library",
      "Audio-Visual Classroom",
      "Online / Hybrid Classes",
      "Placement Guidance Cell",
    ],
    upcomingBatchDate: "1st November 2026",
    availableSeats: "12 Seats Open",
    order: 10,
  },
  {
    _id: "jesdc-kolkata",
    name: "JESDC Kolkata Regional Centre",
    cityName: "Kolkata",
    stateName: "West Bengal",
    region: "east",
    address: "Salt Lake Sector V, Near IT Corridor, Kolkata, West Bengal, PIN - 700091",
    coordinatorName: "Shri Palash Sen (Regional Skilling Lead)",
    phone: "+91-92679 19281",
    email: "kolkata@jesdc.ijcc.in",
    timings: "Mon–Sat, 09:30 AM – 06:00 PM",
    googleMapUrl: "https://maps.google.com/?q=Salt+Lake+Sector+V+Kolkata",
    imageUrl: "https://images.unsplash.com/photo-1580582932707-520aed937b7b?auto=format&fit=crop&w=900&q=80",
    programsAvailable: [
      "SSW / TITP Japanese (Blue-Collar)",
      "Japanese for University Students",
      "Japanese for Professionals (IT / Non-IT)",
      "Japanese for Further Studies",
      "University Admission Assistance",
    ],
    facilities: [
      "Japanese Library",
      "Audio-Visual Classroom",
      "Online / Hybrid Classes",
      "Placement Guidance Cell",
    ],
    upcomingBatchDate: "15th November 2026",
    availableSeats: "18 Seats Open",
    order: 20,
  },
  {
    _id: "jesdc-patna",
    name: "JESDC Bihar Centre (Patna)",
    cityName: "Patna",
    stateName: "Bihar",
    region: "east",
    address: "Exhibition Road / Fraser Road Institutional Zone, Patna, Bihar, PIN - 800001",
    coordinatorName: "Dr. Vinod K. Yadavendu (State Coordinator)",
    phone: "+91-92679 19281",
    email: "bihar@jesdc.ijcc.in",
    timings: "Mon–Sat, 09:00 AM – 05:30 PM",
    googleMapUrl: "https://maps.google.com/?q=Patna+Exhibition+Road",
    imageUrl: "https://images.unsplash.com/photo-1531482615713-2afd69097998?auto=format&fit=crop&w=900&q=80",
    programsAvailable: [
      "SSW / TITP Japanese (Blue-Collar)",
      "Japanese for University Students",
      "Japanese for Professionals (IT / Non-IT)",
      "Japanese for Further Studies",
      "University Admission Assistance",
    ],
    facilities: [
      "Japanese Library",
      "Audio-Visual Classroom",
      "Online / Hybrid Classes",
      "Placement Guidance Cell",
    ],
    upcomingBatchDate: "10th November 2026",
    availableSeats: "20 Seats Open",
    order: 30,
  },
];

export const JESDC_ENROLMENT_PROGRAMS = [
  {
    value: "SSW / TITP (Blue-Collar Jobs)",
    label: "SSW / TITP (Blue-Collar Jobs)",
    matches: ["ssw", "titp", "blue-collar", "worker", "trade"],
  },
  {
    value: "University Students (B.Tech / BCA / BSc)",
    label: "University Students (B.Tech / BCA / BSc)",
    matches: ["university students", "bca", "b.tech", "b.sc", "bachelor", "college"],
  },
  {
    value: "Professionals (IT & Non-IT Engineers)",
    label: "Professionals (IT & Non-IT Engineers)",
    matches: ["professional", "engineers", "non-it", "it"],
  },
  {
    value: "Further Studies & JLPT Preparation",
    label: "Further Studies & JLPT Preparation",
    matches: ["further study", "further studies", "jlpt", "language schools"],
  },
  {
    value: "Japan University Admissions",
    label: "Japan University Admissions",
    matches: ["admission", "universities", "university admission"],
  },
];

export const matchProgramValue = (input?: string): string => {
  if (!input) return JESDC_ENROLMENT_PROGRAMS[0].value;
  const lower = input.toLowerCase();
  for (const prog of JESDC_ENROLMENT_PROGRAMS) {
    if (prog.value.toLowerCase() === lower || prog.label.toLowerCase() === lower) {
      return prog.value;
    }
    if (prog.matches.some((m) => lower.includes(m))) {
      return prog.value;
    }
  }
  return JESDC_ENROLMENT_PROGRAMS[0].value;
};

export function normalizeCentresList(cmsCentres: any[] | null) {
  if (cmsCentres === null) {
    return DEFAULT_CENTRES;
  }

  return (cmsCentres || [])
    .filter((c: any) => !c.hidden)
    .map((c: any) => {
      const rawImages: string[] = [];
      if (c.imageUrl) rawImages.push(c.imageUrl);
      if (Array.isArray(c.galleryImages)) {
        c.galleryImages.forEach((imgUrl: string) => {
          if (imgUrl && !rawImages.includes(imgUrl)) rawImages.push(imgUrl);
        });
      }
      const effectiveImages =
        rawImages.length > 0
          ? rawImages
          : [getCentreFallbackImage(c.cityName, c.name)];

      const cleanCity = (c.cityName || "").replace(/^["']|["']$/g, "").trim();
      const cleanState = (c.stateName || "").replace(/^["']|["']$/g, "").trim();

      return {
        ...c,
        cityName: cleanCity,
        stateName: cleanState,
        region: inferCentreRegion(c.region, cleanState, cleanCity),
        imageUrl: effectiveImages[0],
        images: effectiveImages,
        programsAvailable:
          Array.isArray(c.programsAvailable) && c.programsAvailable.length > 0
            ? c.programsAvailable
            : [
                "SSW / TITP Japanese (Blue-Collar)",
                "Japanese for University Students",
                "Japanese for Professionals (IT / Non-IT)",
                "Japanese for Further Studies",
                "University Admission Assistance",
              ],
        facilities:
          Array.isArray(c.facilities) && c.facilities.length > 0
            ? c.facilities
            : [
                "Japanese Library",
                "Audio-Visual Classroom",
                "Online / Hybrid Classes",
                "Placement Guidance Cell",
              ],
      };
    })
    .sort((a: any, b: any) => (a.order ?? 50) - (b.order ?? 50));
}
