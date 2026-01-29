import { type User, type InsertUser, type Product, type Promotion, type CashbackBrand, type Category, type AccountData } from "@shared/schema";
import { randomUUID } from "crypto";

export interface IStorage {
  getUser(id: string): Promise<User | undefined>;
  getUserByUsername(username: string): Promise<User | undefined>;
  createUser(user: InsertUser): Promise<User>;
  getProducts(): Promise<Product[]>;
  getPromotions(): Promise<Promotion[]>;
  getCashbackBrands(): Promise<CashbackBrand[]>;
  getCategories(): Promise<Category[]>;
  getAccountData(): Promise<AccountData>;
}

export class MemStorage implements IStorage {
  private users: Map<string, User>;
  private products: Product[];
  private promotions: Promotion[];
  private cashbackBrands: CashbackBrand[];
  private categories: Category[];
  private accountData: AccountData;

  constructor() {
    this.users = new Map();
    
    this.products = [
      {
        id: 1,
        name: "Celular Motorola Moto G15 Tela 6.7\" 256GB 4G Câmera ...",
        price: 925.67,
        installmentPrice: 839.00,
        image: "https://images.unsplash.com/photo-1598327105666-5b89351aff97?w=200&h=200&fit=crop"
      },
      {
        id: 2,
        name: "Sofá 3 lugares Cama inBox Clean com Assento Retrátil, ...",
        price: 1306.83,
        installmentPrice: 1199.00,
        image: "https://images.unsplash.com/photo-1555041469-a586c61ea9bc?w=200&h=200&fit=crop"
      },
      {
        id: 3,
        name: "Sofá 3 Lugares Belém Retrátil ...",
        price: 1850.00,
        installmentPrice: 1650.00,
        image: "https://images.unsplash.com/photo-1493663284031-b7e3aefcae8e?w=200&h=200&fit=crop"
      }
    ];

    this.promotions = [
      {
        id: 1,
        brand: "Tem no Magalu",
        title: "Tudo para o seu Natal com até",
        discount: "10%",
        discountLabel: "de",
        subtitle: "cashback",
        note: "(era 3%)",
        buttonText: "Quero conferir",
        bgColor: "#820AD1"
      },
      {
        id: 2,
        brand: "magalu",
        title: "presentes com até",
        discount: "50%",
        discountLabel: "",
        subtitle: "OFF",
        bgColor: "#00A8E8"
      },
      {
        id: 3,
        brand: "Gift Cards",
        title: "Seus jogos com",
        discount: "12%",
        discountLabel: "de",
        subtitle: "desconto",
        buttonText: "Comprar",
        bgColor: "#9B2DD6"
      }
    ];

    this.cashbackBrands = [
      { id: 1, name: "Natura", percentage: "15%", color: "#D32F2F", letter: "N" },
      { id: 2, name: "Voitto", percentage: "15%", color: "#FFD700", letter: "V" },
      { id: 3, name: "Magazine...", percentage: "10%", color: "#0066CC", letter: "M" },
      { id: 4, name: "Quem Dis...", percentage: "9%", color: "#E0E0E0", letter: "Q" },
      { id: 5, name: "Extra", percentage: "8%", color: "#E53935", letter: "E" }
    ];

    this.categories = [
      { id: 1, name: "Celulares e Acessórios", image: "https://images.unsplash.com/photo-1511707171634-5f897ff02aa9?w=150&h=150&fit=crop" },
      { id: 2, name: "Games", image: "https://images.unsplash.com/photo-1486401899868-0e435ed85128?w=150&h=150&fit=crop" },
      { id: 3, name: "TV, Vídeo e Áudio", image: "https://images.unsplash.com/photo-1593784991095-a205069470b6?w=150&h=150&fit=crop" },
      { id: 4, name: "Informática", image: "https://images.unsplash.com/photo-1496181133206-80ce9b88a853?w=150&h=150&fit=crop" }
    ];

    this.accountData = {
      balance: 20555.65,
      creditBill: 3012.44
    };
  }

  async getUser(id: string): Promise<User | undefined> {
    return this.users.get(id);
  }

  async getUserByUsername(username: string): Promise<User | undefined> {
    return Array.from(this.users.values()).find(
      (user) => user.username === username,
    );
  }

  async createUser(insertUser: InsertUser): Promise<User> {
    const id = randomUUID();
    const user: User = { ...insertUser, id };
    this.users.set(id, user);
    return user;
  }

  async getProducts(): Promise<Product[]> {
    return this.products;
  }

  async getPromotions(): Promise<Promotion[]> {
    return this.promotions;
  }

  async getCashbackBrands(): Promise<CashbackBrand[]> {
    return this.cashbackBrands;
  }

  async getCategories(): Promise<Category[]> {
    return this.categories;
  }

  async getAccountData(): Promise<AccountData> {
    return this.accountData;
  }
}

export const storage = new MemStorage();
