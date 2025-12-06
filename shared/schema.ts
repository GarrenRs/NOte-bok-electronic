import { z } from "zod";

// Categories for books
export const categories = [
  "رومانسية",
  "خيال علمي",
  "فانتازيا",
  "غموض وإثارة",
  "تاريخية",
  "اجتماعية",
  "رعب",
  "مغامرات",
  "كوميديا",
  "درامية"
] as const;

export type Category = typeof categories[number];

// User/Author schema
export const insertUserSchema = z.object({
  username: z.string().min(3, "اسم المستخدم يجب أن يكون 3 أحرف على الأقل"),
  email: z.string().email("بريد إلكتروني غير صالح"),
  password: z.string().min(6, "كلمة المرور يجب أن تكون 6 أحرف على الأقل"),
  displayName: z.string().min(2, "الاسم يجب أن يكون حرفين على الأقل"),
  bio: z.string().optional(),
  avatar: z.string().optional(),
});

export type InsertUser = z.infer<typeof insertUserSchema>;

export interface User {
  id: string;
  username: string;
  email: string;
  password: string;
  displayName: string;
  bio?: string;
  avatar?: string;
}

// Login schema
export const loginSchema = z.object({
  email: z.string().email("بريد إلكتروني غير صالح"),
  password: z.string().min(1, "كلمة المرور مطلوبة"),
});

export type LoginInput = z.infer<typeof loginSchema>;

// Book schema
export const insertBookSchema = z.object({
  title: z.string().min(2, "عنوان الكتاب يجب أن يكون حرفين على الأقل"),
  description: z.string().min(10, "الوصف يجب أن يكون 10 أحرف على الأقل"),
  coverImage: z.string().optional(),
  category: z.string(),
  authorId: z.string(),
  status: z.enum(["draft", "published"]).default("draft"),
});

export type InsertBook = z.infer<typeof insertBookSchema>;

export interface Book {
  id: string;
  title: string;
  description: string;
  coverImage?: string;
  category: string;
  authorId: string;
  authorName: string;
  status: "draft" | "published";
  chaptersCount: number;
  createdAt: string;
}

// Chapter schema
export const insertChapterSchema = z.object({
  bookId: z.string(),
  title: z.string().min(2, "عنوان الفصل يجب أن يكون حرفين على الأقل"),
  content: z.string(),
  order: z.number().int().positive(),
  status: z.enum(["draft", "published"]).default("draft"),
});

export type InsertChapter = z.infer<typeof insertChapterSchema>;

export interface Chapter {
  id: string;
  bookId: string;
  title: string;
  content: string;
  order: number;
  status: "draft" | "published";
  createdAt: string;
}

// Search params
export interface SearchParams {
  query?: string;
  category?: string;
  author?: string;
}

// Auth response
export interface AuthResponse {
  user: Omit<User, "password">;
  token: string;
}
