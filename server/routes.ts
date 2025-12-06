import type { Express } from "express";
import { createServer, type Server } from "http";
import { storage } from "./storage";
import {
  insertUserSchema,
  loginSchema,
  insertBookSchema,
  insertChapterSchema,
} from "@shared/schema";
import { randomUUID } from "crypto";
import * as crypto from 'crypto';

export async function registerRoutes(
  httpServer: Server,
  app: Express
): Promise<Server> {

  const authenticateToken = async (req: any, res: any, next: any) => {
    const authHeader = req.headers.authorization;
    const token = authHeader?.split(" ")[1];

    if (!token) {
      return res.status(401).json({ error: "غير مصرح" });
    }

    const user = await storage.getUserByToken(token);

    if (!user) {
      return res.status(403).json({ error: "رمز غير صالح" });
    }

    req.user = user;
    next();
  };

  app.post("/api/auth/register", async (req, res) => {
    try {
      const result = insertUserSchema.safeParse(req.body);
      if (!result.success) {
        return res.status(400).json({ error: result.error.issues[0].message });
      }

      const existingEmail = await storage.getUserByEmail(result.data.email);
      if (existingEmail) {
        return res.status(400).json({ error: "البريد الإلكتروني مستخدم بالفعل" });
      }

      const existingUsername = await storage.getUserByUsername(result.data.username);
      if (existingUsername) {
        return res.status(400).json({ error: "اسم المستخدم مستخدم بالفعل" });
      }

      const user = await storage.createUser(result.data);
      const token = crypto.randomBytes(32).toString("hex");
      
      // حفظ التوكن في بيانات المستخدم
      await storage.updateUser(user.id, { token } as any);

      const { password: _, ...userWithoutPassword } = user;
      res.json({ user: userWithoutPassword, token });
    } catch (error) {
      res.status(500).json({ error: "خطأ في الخادم" });
    }
  });

  app.post("/api/auth/login", async (req, res) => {
    try {
      const { email, password } = req.body;
      const user = await storage.getUserByEmail(email);

      if (!user || user.password !== password) {
        return res.status(401).json({ error: "بيانات الدخول غير صحيحة" });
      }

      const token = crypto.randomBytes(32).toString("hex");
      
      // حفظ التوكن في بيانات المستخدم
      await storage.updateUser(user.id, { token } as any);

      const { password: _, ...userWithoutPassword } = user;
      res.json({ user: userWithoutPassword, token });
    } catch (error) {
      console.error("Login error:", error);
      res.status(500).json({ error: "خطأ في الخادم" });
    }
  });

  app.get("/api/books", async (req, res) => {
    try {
      const { query, category } = req.query;
      let books;
      if (query || category) {
        books = await storage.searchBooks(
          query as string || "",
          category as string | undefined
        );
      } else {
        books = await storage.getPublishedBooks();
      }
      res.json(books);
    } catch (error) {
      res.status(500).json({ error: "خطأ في الخادم" });
    }
  });

  app.get("/api/books/:id", async (req, res) => {
    try {
      const book = await storage.getBook(req.params.id);
      if (!book) {
        return res.status(404).json({ error: "الكتاب غير موجود" });
      }
      res.json(book);
    } catch (error) {
      res.status(500).json({ error: "خطأ في الخادم" });
    }
  });

  app.get("/api/author/books", authenticateToken, async (req: any, res) => {
    try {
      const books = await storage.getBooksByAuthor(req.user.id);
      res.json(books);
    } catch (error) {
      res.status(500).json({ error: "خطأ في الخادم" });
    }
  });

  app.post("/api/books", authenticateToken, async (req: any, res) => {
    try {
      const result = insertBookSchema.safeParse(req.body);
      if (!result.success) {
        return res.status(400).json({ error: result.error.issues[0].message });
      }

      if (result.data.authorId !== req.user.id) {
        return res.status(403).json({ error: "غير مصرح" });
      }

      const book = await storage.createBook(result.data, req.user.displayName);
      res.json(book);
    } catch (error) {
      res.status(500).json({ error: "خطأ في الخادم" });
    }
  });

  app.patch("/api/books/:id", authenticateToken, async (req: any, res) => {
    try {
      const book = await storage.getBook(req.params.id);
      if (!book) {
        return res.status(404).json({ error: "الكتاب غير موجود" });
      }
      if (book.authorId !== req.user.id) {
        return res.status(403).json({ error: "غير مصرح" });
      }

      const updatedBook = await storage.updateBook(req.params.id, req.body);
      res.json(updatedBook);
    } catch (error) {
      res.status(500).json({ error: "خطأ في الخادم" });
    }
  });

  app.delete("/api/books/:id", authenticateToken, async (req: any, res) => {
    try {
      const book = await storage.getBook(req.params.id);
      if (!book) {
        return res.status(404).json({ error: "الكتاب غير موجود" });
      }
      if (book.authorId !== req.user.id) {
        return res.status(403).json({ error: "غير مصرح" });
      }

      await storage.deleteChaptersByBook(req.params.id);
      await storage.deleteBook(req.params.id);
      res.json({ success: true });
    } catch (error) {
      res.status(500).json({ error: "خطأ في الخادم" });
    }
  });

  app.get("/api/books/:bookId/chapters", async (req, res) => {
    try {
      const authHeader = req.headers.authorization;
      const token = authHeader?.split(" ")[1];
      let isAuthor = false;

      if (token) {
        const user = await storage.getUserByToken(token);
        if (user) {
          const book = await storage.getBook(req.params.bookId);
          if (book && book.authorId === user.id) {
            isAuthor = true;
          }
        }
      }

      let chapters;
      if (isAuthor) {
        chapters = await storage.getChapters(req.params.bookId);
      } else {
        chapters = await storage.getPublishedChapters(req.params.bookId);
      }
      res.json(chapters);
    } catch (error) {
      res.status(500).json({ error: "خطأ في الخادم" });
    }
  });

  app.get("/api/chapters/:id", async (req, res) => {
    try {
      const chapter = await storage.getChapter(req.params.id);
      if (!chapter) {
        return res.status(404).json({ error: "الفصل غير موجود" });
      }
      res.json(chapter);
    } catch (error) {
      res.status(500).json({ error: "خطأ في الخادم" });
    }
  });

  app.post("/api/chapters", authenticateToken, async (req: any, res) => {
    try {
      const result = insertChapterSchema.safeParse(req.body);
      if (!result.success) {
        return res.status(400).json({ error: result.error.issues[0].message });
      }

      const book = await storage.getBook(result.data.bookId);
      if (!book) {
        return res.status(404).json({ error: "الكتاب غير موجود" });
      }
      if (book.authorId !== req.user.id) {
        return res.status(403).json({ error: "غير مصرح" });
      }

      const chapter = await storage.createChapter(result.data);
      res.json(chapter);
    } catch (error) {
      res.status(500).json({ error: "خطأ في الخادم" });
    }
  });

  app.patch("/api/chapters/:id", authenticateToken, async (req: any, res) => {
    try {
      const chapter = await storage.getChapter(req.params.id);
      if (!chapter) {
        return res.status(404).json({ error: "الفصل غير موجود" });
      }

      const book = await storage.getBook(chapter.bookId);
      if (!book || book.authorId !== req.user.id) {
        return res.status(403).json({ error: "غير مصرح" });
      }

      const updatedChapter = await storage.updateChapter(req.params.id, req.body);
      res.json(updatedChapter);
    } catch (error) {
      res.status(500).json({ error: "خطأ في الخادم" });
    }
  });

  app.delete("/api/chapters/:id", authenticateToken, async (req: any, res) => {
    try {
      const chapter = await storage.getChapter(req.params.id);
      if (!chapter) {
        return res.status(404).json({ error: "الفصل غير موجود" });
      }

      const book = await storage.getBook(chapter.bookId);
      if (!book || book.authorId !== req.user.id) {
        return res.status(403).json({ error: "غير مصرح" });
      }

      await storage.deleteChapter(req.params.id);
      res.json({ success: true });
    } catch (error) {
      res.status(500).json({ error: "خطأ في الخادم" });
    }
  });

  return httpServer;
}