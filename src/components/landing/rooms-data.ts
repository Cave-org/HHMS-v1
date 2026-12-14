// Sample room data for the landing page. Replace with real data from the backend later.

export type RoomType = "Single" | "2-in-a-room" | "4-in-a-room";
export type Amenity = "Ensuite" | "With balcony" | "Air-conditioned" | "Wi-Fi";

export type Room = {
  id: string;
  block: "A" | "B" | "C" | "D";
  type: RoomType;
  amenities: Amenity[];
  price: number; // GH₵ per semester, per bed
  rating: number;
  badge?: "Most booked" | "Few left";
  icon: "bed" | "sofa" | "snow" | "double";
  tint: string; // Tailwind gradient classes for the image placeholder
  photo?: string; // Unsplash image id on images.unsplash.com (free under the Unsplash License)
  photoAlt?: string;
};

export const rooms: Room[] = [
  {
    id: "A-204",
    photo: "photo-1648668425549-84b695d2ec2a",
    photoAlt: "Bright bedroom with a cosy bed, lamp and soft pillows",
    block: "A",
    type: "2-in-a-room",
    amenities: ["Ensuite"],
    price: 4200,
    rating: 4.9,
    badge: "Most booked",
    icon: "bed",
    tint: "from-ice to-white",
  },
  {
    id: "B-112",
    photo: "photo-1629140727571-9b5c6f6267b4",
    photoAlt: "Calm single room with a low bed and long curtains",
    block: "B",
    type: "Single",
    amenities: ["With balcony"],
    price: 6800,
    rating: 4.8,
    icon: "sofa",
    tint: "from-sky to-cornflower/60",
  },
  {
    id: "C-305",
    photo: "photo-1600054648630-e10e710825f6",
    photoAlt: "Warm room with a terracotta wall and framed art",
    block: "C",
    type: "4-in-a-room",
    amenities: ["Wi-Fi"],
    price: 2900,
    rating: 4.7,
    badge: "Few left",
    icon: "double",
    tint: "from-cornflower/70 to-sky",
  },
  {
    id: "D-118",
    photo: "photo-1588046130717-0eb0c9a3ba15",
    photoAlt: "Airy white bedroom with crisp linen and side lamps",
    block: "D",
    type: "2-in-a-room",
    amenities: ["Air-conditioned"],
    price: 5100,
    rating: 4.9,
    icon: "snow",
    tint: "from-mist to-ice",
  },
  {
    id: "A-110",
    photo: "photo-1646161249396-941393453032",
    photoAlt: "Bedroom corner with a padded headboard and wooden nightstand",
    block: "A",
    type: "Single",
    amenities: ["Ensuite", "Air-conditioned"],
    price: 7400,
    rating: 4.8,
    icon: "snow",
    tint: "from-sky to-white",
  },
  {
    id: "B-207",
    photo: "photo-1710224002849-a76ea1068b0d",
    photoAlt: "Spacious room with a large window and striped rug",
    block: "B",
    type: "4-in-a-room",
    amenities: ["With balcony", "Wi-Fi"],
    price: 3100,
    rating: 4.6,
    icon: "double",
    tint: "from-ice to-mist",
  },
  {
    id: "C-121",
    photo: "photo-1600494448655-ae58f58bb945",
    photoAlt: "Soft pastel bedroom with a round mirror and shelves",
    block: "C",
    type: "2-in-a-room",
    amenities: ["With balcony"],
    price: 4600,
    rating: 4.7,
    badge: "Few left",
    icon: "bed",
    tint: "from-cornflower/50 to-white",
  },
  {
    id: "D-302",
    photo: "photo-1613252067198-cc29a8368d09",
    photoAlt: "Light room with pink bedding and a rattan pendant",
    block: "D",
    type: "Single",
    amenities: ["Ensuite", "With balcony"],
    price: 7100,
    rating: 4.9,
    icon: "sofa",
    tint: "from-mist to-cornflower/50",
  },
];

export function cedis(n: number) {
  return "GH₵ " + n.toString().replace(/\B(?=(\d{3})+(?!\d))/g, ",");
}
