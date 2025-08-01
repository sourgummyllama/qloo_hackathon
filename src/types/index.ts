export interface Product {
  id: string;
  name: string;
  description: string;
  category: string;
  price: string;
  popularity: number;
  imageUrl: string;
}

export interface QlooEntity {
  name: string;
  entity_id: string;
  external_links: { [key: string]: string };
  image_url: string;
  short_description: string;
  tags: Array<{ name: string; tag_id: string }>;
}

export interface QlooResultsByTag {
  [tagName: string]: QlooEntity[];
}
export interface TrendSearchResult {
  trend: string;
  products: Product[];
  timestamp: number;
}

export interface Demographics {
  age: {
    "24_and_younger": number;
    "25_to_29": number;
    "30_to_34": number;
    "35_to_44": number;
    "45_to_54": number;
    "55_and_older": number;
  };
  gender: {
    male: number;
    female: number;
  };
}