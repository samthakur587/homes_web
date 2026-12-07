import pins from "@/content/pincodes.json";

const served = new Set(pins);

export type Area = "inside" | "outside";

export function classifyPincode(pincode: string): Area {
  if (!/^560\d{3}$/.test(pincode)) return "outside";
  if (!served.has(pincode)) return "outside";
  return "inside";
}
