import { sql } from "drizzle-orm";
import { pgTable, text, varchar, integer, real } from "drizzle-orm/pg-core";
import { createInsertSchema } from "drizzle-zod";
import { z } from "zod";

export const users = pgTable("users", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  username: text("username").notNull().unique(),
  password: text("password").notNull(),
});

export const insertUserSchema = createInsertSchema(users).pick({
  username: true,
  password: true,
});

export type InsertUser = z.infer<typeof insertUserSchema>;
export type User = typeof users.$inferSelect;

export interface Product {
  id: number;
  name: string;
  price: number;
  installmentPrice: number;
  image: string;
}

export interface Promotion {
  id: number;
  brand: string;
  title: string;
  discount: string;
  discountLabel: string;
  subtitle: string;
  note?: string;
  buttonText?: string;
  bgColor: string;
}

export interface CashbackBrand {
  id: number;
  name: string;
  percentage: string;
  color: string;
  letter: string;
}

export interface Category {
  id: number;
  name: string;
  image: string;
}

export interface AccountData {
  balance: number;
  creditBill: number;
}

// Kevel Ad Types
export interface KevelAdContent {
  type: string;
  data: {
    ctproduct_name: string;
    ctretail_price: number;
    ctcash_price: number;
    ctinstallment_price: number;
    ctinstallment_term: number;
    ctproduct_image_url: string;
    ctproduct_id: string;
    ctbrand_name: string;
    ctbadge_text?: string;
    cttarget_url: string;
  };
}

export interface KevelAdDecision {
  adId: number;
  creativeId: number;
  advertiserId: number;
  clickUrl: string;
  impressionUrl: string;
  contents: KevelAdContent[];
}

export interface KevelResponse {
  decisions: {
    products: KevelAdDecision[] | null;
  };
}

export interface KevelProductAd {
  id: string;
  name: string;
  price: number;
  cashPrice: number;
  installmentPrice: number;
  installmentTerm: number;
  image: string;
  brandName: string;
  badgeText?: string;
  clickUrl: string;
  impressionUrl: string;
  advertiserId: number;
}
