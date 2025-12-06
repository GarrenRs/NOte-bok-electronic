import {
  type User,
  type InsertUser,
  type Book,
  type InsertBook,
  type Chapter,
  type InsertChapter,
} from "@shared/schema";
import { randomUUID } from "crypto";
import { readFileSync, writeFileSync, existsSync } from "fs";
import { join } from "path";

export interface IStorage {
  getUser(id: string): Promise<User | undefined>;
  getUserByUsername(username: string): Promise<User | undefined>;
  getUserByEmail(email: string): Promise<User | undefined>;
  getUserByToken(token: string): Promise<User | undefined>;
  getAllUsers(): Promise<User[]>;
  createUser(user: InsertUser): Promise<User>;
  updateUser(id: string, user: Partial<User>): Promise<User | undefined>;

  getBooks(): Promise<Book[]>;
  getBook(id: string): Promise<Book | undefined>;
  getBooksByAuthor(authorId: string): Promise<Book[]>;
  getPublishedBooks(): Promise<Book[]>;
  searchBooks(query: string, category?: string): Promise<Book[]>;
  createBook(book: InsertBook, authorName: string): Promise<Book>;
  updateBook(id: string, book: Partial<InsertBook>): Promise<Book | undefined>;
  deleteBook(id: string): Promise<boolean>;

  getChapters(bookId: string): Promise<Chapter[]>;
  getChapter(id: string): Promise<Chapter | undefined>;
  getPublishedChapters(bookId: string): Promise<Chapter[]>;
  createChapter(chapter: InsertChapter): Promise<Chapter>;
  updateChapter(id: string, chapter: Partial<InsertChapter>): Promise<Chapter | undefined>;
  deleteChapter(id: string): Promise<boolean>;
  deleteChaptersByBook(bookId: string): Promise<boolean>;
}

export class MemStorage implements IStorage {
  private users: Map<string, User>;
  private books: Map<string, Book>;
  private chapters: Map<string, Chapter>;

  constructor() {
    this.users = new Map();
    this.books = new Map();
    this.chapters = new Map();

    this.seedData();
    this.load();
  }

  private seedData() {
    const author1Id = randomUUID();
    const author2Id = randomUUID();

    this.users.set(author1Id, {
      id: author1Id,
      username: "sarahwriter",
      email: "sarah@example.com",
      password: "password123",
      displayName: "سارة الكاتبة",
      bio: "كاتبة روايات رومانسية وخيال علمي",
    });

    this.users.set(author2Id, {
      id: author2Id,
      username: "ahmednovel",
      email: "ahmed@example.com",
      password: "password123",
      displayName: "أحمد الروائي",
      bio: "أكتب روايات المغامرات والإثارة",
    });

    const book1Id = randomUUID();
    const book2Id = randomUUID();
    const book3Id = randomUUID();

    this.books.set(book1Id, {
      id: book1Id,
      title: "أسرار الماضي البعيد",
      description: "رواية مشوقة تجمع بين الغموض والإثارة، تدور أحداثها في قرية صغيرة تخفي أسراراً خطيرة. يكتشف البطل حقائق صادمة عن عائلته وعن ماضي القرية المظلم.",
      coverImage: "",
      category: "غموض وإثارة",
      authorId: author1Id,
      authorName: "سارة الكاتبة",
      status: "published",
      chaptersCount: 3,
      createdAt: new Date().toISOString(),
    });

    this.books.set(book2Id, {
      id: book2Id,
      title: "رحلة إلى النجوم",
      description: "مغامرة فضائية مثيرة تأخذنا إلى أبعد نقاط الكون. فريق من العلماء يكتشفون إشارة غامضة من كوكب بعيد ويقررون الانطلاق في رحلة محفوفة بالمخاطر.",
      coverImage: "",
      category: "خيال علمي",
      authorId: author2Id,
      authorName: "أحمد الروائي",
      status: "published",
      chaptersCount: 2,
      createdAt: new Date().toISOString(),
    });

    this.books.set(book3Id, {
      id: book3Id,
      title: "قلوب متيمة",
      description: "قصة حب رقيقة تدور بين طبيبة شابة وفنان موهوب. يلتقيان بالصدفة في مقهى صغير، لتبدأ بينهما قصة مليئة بالمشاعر والتحديات.",
      coverImage: "",
      category: "رومانسية",
      authorId: author1Id,
      authorName: "سارة الكاتبة",
      status: "published",
      chaptersCount: 2,
      createdAt: new Date().toISOString(),
    });

    const chapter1 = randomUUID();
    this.chapters.set(chapter1, {
      id: chapter1,
      bookId: book1Id,
      title: "البداية الغامضة",
      content: `<h2>الفصل الأول: البداية الغامضة</h2>
<p>في ليلة ممطرة من ليالي الشتاء القارس، وصل كريم إلى قرية الوادي الصغيرة. كانت السماء ملبدة بالغيوم السوداء، والرياح تعوي بين الأشجار العارية كأنها تحمل أصوات أرواح قديمة.</p>
<p>نزل من سيارته وتأمل المنزل القديم الذي ورثه عن جده. كان البناء ضخماً ومهيباً، بجدرانه الحجرية المتآكلة ونوافذه المظلمة التي بدت وكأنها عيون تراقبه.</p>
<p>"هذا هو المكان إذاً،" همس لنفسه، وهو يتذكر الرسالة الغامضة التي وصلته قبل أسبوعين.</p>
<p>كانت الرسالة تقول: <strong>"حان الوقت لتعرف الحقيقة. تعال إلى المنزل القديم."</strong></p>`,
      order: 1,
      status: "published",
      createdAt: new Date().toISOString(),
    });

    const chapter2 = randomUUID();
    this.chapters.set(chapter2, {
      id: chapter2,
      bookId: book1Id,
      title: "أسرار القبو",
      content: `<h2>الفصل الثاني: أسرار القبو</h2>
<p>في الصباح التالي، استيقظ كريم على صوت طرقات خفيفة على نافذة غرفته. فتح عينيه ببطء ليجد غراباً أسود يحدق إليه من خلف الزجاج.</p>
<p>بعد تناول فطور خفيف، قرر استكشاف المنزل. كانت الغرف مليئة بالأثاث القديم المغطى بالغبار، واللوحات الزيتية التي تصور أفراداً من عائلته لم يرهم من قبل.</p>
<p>وجد نفسه أمام باب صغير يقود إلى القبو. عندما دفعه، صدر صرير مخيف. نزل الدرج الحجري ببطء، والرطوبة تتسلل إلى عظامه.</p>
<p>ما وجده في الأسفل جعل قلبه يتوقف للحظة: <em>صندوق خشبي كبير عليه نقوش غريبة، وبجانبه مجموعة من الرسائل القديمة.</em></p>`,
      order: 2,
      status: "published",
      createdAt: new Date().toISOString(),
    });

    const chapter3 = randomUUID();
    this.chapters.set(chapter3, {
      id: chapter3,
      bookId: book1Id,
      title: "الحقيقة المرة",
      content: `<h2>الفصل الثالث: الحقيقة المرة</h2>
<p>قرأ كريم الرسائل الواحدة تلو الأخرى، وكل كلمة كانت تكشف له جزءاً من لغز عائلته. اكتشف أن جده لم يكن مجرد رجل عادي، بل كان حارساً لسر خطير.</p>
<p>السر كان متعلقاً بكنز مدفون تحت القرية، كنز سعى إليه كثيرون عبر الأجيال. وقد قتل بعضهم من أجله.</p>
<p>وجد في آخر رسالة خريطة صغيرة وهذه الكلمات:</p>
<blockquote>"ابني العزيز، إذا كنت تقرأ هذا، فأنت الآن الحارس الجديد. احفظ السر، واحمِ القرية من الطامعين."</blockquote>`,
      order: 3,
      status: "published",
      createdAt: new Date().toISOString(),
    });

    const chapter4 = randomUUID();
    this.chapters.set(chapter4, {
      id: chapter4,
      bookId: book2Id,
      title: "الإشارة الغامضة",
      content: `<h2>الفصل الأول: الإشارة الغامضة</h2>
<p>في مرصد الفضاء الدولي، جلست الدكتورة ليلى أمام شاشاتها تراقب البيانات القادمة من أعماق الفضاء. كانت ليلة هادئة كالمعتاد، حتى بدأ الجهاز يصدر إشارات غير طبيعية.</p>
<p>قفزت من مقعدها وحدقت في الشاشة. كانت الإشارة منتظمة، ومعقدة، وواضح أنها ليست طبيعية.</p>
<p><strong>"هذا مستحيل!"</strong> همست بصوت مرتجف.</p>
<p>اتصلت فوراً بالمدير العام وأخبرته بما اكتشفته. في غضون ساعات، تجمع فريق من أفضل العلماء من حول العالم لتحليل الإشارة.</p>
<p>بعد أسبوع من العمل المكثف، توصلوا إلى نتيجة مذهلة: الإشارة قادمة من كوكب على بعد خمسين سنة ضوئية، وتحمل رسالة مشفرة.</p>`,
      order: 1,
      status: "published",
      createdAt: new Date().toISOString(),
    });

    const chapter5 = randomUUID();
    this.chapters.set(chapter5, {
      id: chapter5,
      bookId: book2Id,
      title: "الانطلاق",
      content: `<h2>الفصل الثاني: الانطلاق</h2>
<p>بعد شهور من التحضيرات المكثفة، وقفت الدكتورة ليلى أمام المركبة الفضائية "الأمل" وهي ترتدي بدلتها الفضائية.</p>
<p>كان الفريق يتكون من ستة أشخاص: ليلى كقائدة للمهمة العلمية، والكابتن سامي كقائد للمركبة، وأربعة علماء آخرين متخصصين في مجالات مختلفة.</p>
<p>ودعت عائلتها بدموع حارة، فهي تعلم أن الرحلة قد تستغرق سنوات طويلة.</p>
<p>"سأعود، أعدكم بذلك،" قالت لابنتها الصغيرة.</p>
<p>انطلقت المركبة بسرعة هائلة نحو المجهول، تاركة خلفها كوكب الأرض يصغر شيئاً فشيئاً حتى أصبح نقطة زرقاء صغيرة في ظلام الفضاء اللانهائي.</p>`,
      order: 2,
      status: "published",
      createdAt: new Date().toISOString(),
    });

    const chapter6 = randomUUID();
    this.chapters.set(chapter6, {
      id: chapter6,
      bookId: book3Id,
      title: "لقاء القدر",
      content: `<h2>الفصل الأول: لقاء القدر</h2>
<p>دخلت نورا المقهى الصغير هرباً من المطر الغزير. كانت متعبة بعد يوم طويل في المستشفى، وكل ما تحتاجه هو فنجان قهوة ساخن ودقائق من الهدوء.</p>
<p>جلست عند طاولة قرب النافذة، وبدأت تراقب حبات المطر وهي تنساب على الزجاج. لم تنتبه للشاب الذي جلس على الطاولة المجاورة وهو يرسم في دفتره.</p>
<p>"عفواً، هل يمكنني استعارة الملح؟" سأل بصوت هادئ.</p>
<p>التفتت إليه، والتقت عيناهما للمرة الأولى. شعرت بشيء غريب، كأن العالم توقف للحظة.</p>
<p><em>"نعم، بالطبع."</em></p>
<p>ابتسم لها وقال: "أنا طارق. وأنتِ؟"</p>`,
      order: 1,
      status: "published",
      createdAt: new Date().toISOString(),
    });

    const chapter7 = randomUUID();
    this.chapters.set(chapter7, {
      id: chapter7,
      bookId: book3Id,
      title: "بداية الحب",
      content: `<h2>الفصل الثاني: بداية الحب</h2>
<p>أصبح لقاء المقهى طقساً يومياً. كانت نورا تأتي بعد عملها، وطارق يكون هناك دائماً مع دفتر رسومه.</p>
<p>اكتشفت أنه فنان موهوب يرسم لوحات رائعة، لكنه يعاني من صعوبة في بيع أعماله. بينما أخبرته هي عن حلمها بأن تصبح جراحة قلب.</p>
<p>"لماذا القلب تحديداً؟" سألها ذات مساء.</p>
<p>أجابته بصوت خفيض: "لأن القلب هو مركز كل شيء. إذا شفيت القلب، شفيت الإنسان كله."</p>
<p>نظر إليها بإعجاب وقال: <strong>"أنتِ مذهلة حقاً."</strong></p>
<p>احمرت وجنتاها، وابتسمت ابتسامة خجولة. في تلك اللحظة، علما كلاهما أن شيئاً جميلاً قد بدأ بينهما.</p>`,
      order: 2,
      status: "published",
      createdAt: new Date().toISOString(),
    });
  }

  private save() {
    const data = {
      users: Array.from(this.users.entries()),
      books: Array.from(this.books.entries()),
      chapters: Array.from(this.chapters.entries()),
    };
    const dbPath = join(process.cwd(), "db.json");
    writeFileSync(dbPath, JSON.stringify(data, null, 2));
  }

  private load() {
    const dbPath = join(process.cwd(), "db.json");
    if (existsSync(dbPath)) {
      const data = readFileSync(dbPath, "utf-8");
      const parsedData = JSON.parse(data);
      this.users = new Map(parsedData.users);
      this.books = new Map(parsedData.books);
      this.chapters = new Map(parsedData.chapters);
    }
  }

  async getUser(id: string): Promise<User | undefined> {
    return this.users.get(id);
  }

  async getAllUsers(): Promise<User[]> {
    return Array.from(this.users.values());
  }

  async getUserByUsername(username: string): Promise<User | undefined> {
    return Array.from(this.users.values()).find(
      (user) => user.username === username
    );
  }

  async getUserByEmail(email: string): Promise<User | undefined> {
    return Array.from(this.users.values()).find((user) => user.email === email);
  }

  async getUserByToken(token: string): Promise<User | undefined> {
    return Array.from(this.users.values()).find((user) => (user as any).token === token);
  }

  async createUser(insertUser: InsertUser): Promise<User> {
    const id = randomUUID();
    const user: User = { ...insertUser, id };
    this.users.set(id, user);
    this.save();
    return user;
  }

  async updateUser(id: string, data: Partial<User>): Promise<User | undefined> {
    const user = this.users.get(id);
    if (!user) return undefined;

    const updatedUser = { ...user, ...data };
    this.users.set(id, updatedUser);
    this.save();
    return updatedUser;
  }

  async getBooks(): Promise<Book[]> {
    return Array.from(this.books.values());
  }

  async getBook(id: string): Promise<Book | undefined> {
    return this.books.get(id);
  }

  async getBooksByAuthor(authorId: string): Promise<Book[]> {
    return Array.from(this.books.values()).filter(
      (book) => book.authorId === authorId
    );
  }

  async getPublishedBooks(): Promise<Book[]> {
    return Array.from(this.books.values()).filter(
      (book) => book.status === "published"
    );
  }

  async searchBooks(query: string, category?: string): Promise<Book[]> {
    let books = Array.from(this.books.values()).filter(
      (book) => book.status === "published"
    );

    if (query) {
      const lowerQuery = query.toLowerCase();
      books = books.filter(
        (book) =>
          book.title.toLowerCase().includes(lowerQuery) ||
          book.description.toLowerCase().includes(lowerQuery) ||
          book.authorName.toLowerCase().includes(lowerQuery)
      );
    }

    if (category) {
      books = books.filter((book) => book.category === category);
    }

    return books;
  }

  async createBook(insertBook: InsertBook, authorName: string): Promise<Book> {
    const id = randomUUID();
    const book: Book = {
      ...insertBook,
      id,
      authorName,
      chaptersCount: 0,
      createdAt: new Date().toISOString(),
    };
    this.books.set(id, book);
    this.save();
    return book;
  }

  async updateBook(
    id: string,
    updates: Partial<InsertBook>
  ): Promise<Book | undefined> {
    const book = this.books.get(id);
    if (!book) return undefined;

    const updatedBook: Book = { ...book, ...updates };
    this.books.set(id, updatedBook);
    this.save();
    return updatedBook;
  }

  async deleteBook(id: string): Promise<boolean> {
    const deleted = this.books.delete(id);
    if (deleted) {
      this.save();
    }
    return deleted;
  }

  async getChapters(bookId: string): Promise<Chapter[]> {
    return Array.from(this.chapters.values())
      .filter((chapter) => chapter.bookId === bookId)
      .sort((a, b) => a.order - b.order);
  }

  async getChapter(id: string): Promise<Chapter | undefined> {
    return this.chapters.get(id);
  }

  async getPublishedChapters(bookId: string): Promise<Chapter[]> {
    return Array.from(this.chapters.values())
      .filter(
        (chapter) => chapter.bookId === bookId && chapter.status === "published"
      )
      .sort((a, b) => a.order - b.order);
  }

  async createChapter(insertChapter: InsertChapter): Promise<Chapter> {
    const id = randomUUID();
    const chapter: Chapter = {
      ...insertChapter,
      id,
      createdAt: new Date().toISOString(),
    };
    this.chapters.set(id, chapter);
    this.save();

    const book = this.books.get(insertChapter.bookId);
    if (book) {
      book.chaptersCount = (await this.getChapters(insertChapter.bookId)).length;
      this.books.set(book.id, book);
      this.save();
    }

    return chapter;
  }

  async updateChapter(
    id: string,
    updates: Partial<InsertChapter>
  ): Promise<Chapter | undefined> {
    const chapter = this.chapters.get(id);
    if (!chapter) return undefined;

    const updatedChapter: Chapter = { ...chapter, ...updates };
    this.chapters.set(id, updatedChapter);
    this.save();
    return updatedChapter;
  }

  async deleteChapter(id: string): Promise<boolean> {
    const chapter = this.chapters.get(id);
    if (chapter) {
      const deleted = this.chapters.delete(id);
      if (deleted) {
        this.save();
        const book = this.books.get(chapter.bookId);
        if (book) {
          book.chaptersCount = (await this.getChapters(chapter.bookId)).length;
          this.books.set(book.id, book);
          this.save();
        }
      }
      return deleted;
    }
    return false;
  }

  async deleteChaptersByBook(bookId: string): Promise<boolean> {
    const chapters = await this.getChapters(bookId);
    for (const chapter of chapters) {
      this.chapters.delete(chapter.id);
    }
    this.save();
    return true;
  }
}

export const storage = new MemStorage();