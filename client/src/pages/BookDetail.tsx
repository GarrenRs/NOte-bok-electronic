import { useQuery } from "@tanstack/react-query";
import { useRoute, Link } from "wouter";
import { Navbar } from "@/components/Navbar";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Skeleton } from "@/components/ui/skeleton";
import { BookOpen, User, Calendar, ChevronLeft, List } from "lucide-react";
import type { Book, Chapter } from "@shared/schema";

export default function BookDetail() {
  const [, params] = useRoute("/book/:id");
  const bookId = params?.id;

  const { data: book, isLoading: isLoadingBook } = useQuery<Book>({
    queryKey: ["/api/books", bookId],
    enabled: !!bookId,
  });

  const { data: chapters = [], isLoading: isLoadingChapters } = useQuery<Chapter[]>({
    queryKey: ["/api/books", bookId, "chapters"],
    enabled: !!bookId,
  });

  const publishedChapters = chapters.filter((ch) => ch.status === "published");

  if (isLoadingBook) {
    return (
      <div className="min-h-screen bg-background">
        <Navbar showSearch={false} />
        <div className="container mx-auto px-4 py-8">
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
            <div className="lg:col-span-1">
              <Skeleton className="aspect-[2/3] w-full rounded-lg" />
            </div>
            <div className="lg:col-span-2 space-y-4">
              <Skeleton className="h-10 w-3/4" />
              <Skeleton className="h-6 w-1/2" />
              <Skeleton className="h-32 w-full" />
            </div>
          </div>
        </div>
      </div>
    );
  }

  if (!book) {
    return (
      <div className="min-h-screen bg-background">
        <Navbar showSearch={false} />
        <div className="container mx-auto px-4 py-16 text-center">
          <BookOpen className="h-16 w-16 mx-auto text-muted-foreground/50 mb-4" />
          <h1 className="text-2xl font-bold mb-2">الرواية غير موجودة</h1>
          <p className="text-muted-foreground mb-4">
            لم نتمكن من العثور على الرواية المطلوبة
          </p>
          <Button asChild>
            <Link href="/">العودة للرئيسية</Link>
          </Button>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-background">
      <Navbar showSearch={false} />

      {/* Breadcrumb */}
      <div className="border-b">
        <div className="container mx-auto px-4 py-3">
          <nav className="flex items-center gap-2 text-sm text-muted-foreground">
            <Link href="/" className="hover:text-foreground transition-colors">
              الرئيسية
            </Link>
            <ChevronLeft className="h-4 w-4" />
            <span className="text-foreground">{book.title}</span>
          </nav>
        </div>
      </div>

      <div className="container mx-auto px-4 py-8">
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          {/* Book Cover & Info - Right Side */}
          <div className="lg:col-span-1">
            <div className="sticky top-24">
              {/* Cover Image */}
              <div className="aspect-[2/3] rounded-lg overflow-hidden mb-6 shadow-lg">
                {book.coverImage ? (
                  <img
                    src={book.coverImage}
                    alt={book.title}
                    className="w-full h-full object-cover"
                    data-testid="img-book-cover"
                  />
                ) : (
                  <div className="w-full h-full bg-gradient-to-br from-primary/20 to-primary/40 flex items-center justify-center">
                    <BookOpen className="h-24 w-24 text-primary/60" />
                  </div>
                )}
              </div>

              {/* Author Info */}
              <Card>
                <CardContent className="p-4">
                  <div className="flex items-center gap-3">
                    <div className="w-12 h-12 rounded-full bg-primary/10 flex items-center justify-center">
                      <User className="h-6 w-6 text-primary" />
                    </div>
                    <div>
                      <p className="text-sm text-muted-foreground">المؤلف</p>
                      <p className="font-semibold" data-testid="text-author-name">
                        {book.authorName}
                      </p>
                    </div>
                  </div>
                </CardContent>
              </Card>
            </div>
          </div>

          {/* Book Details - Left Side */}
          <div className="lg:col-span-2">
            {/* Title & Category */}
            <div className="mb-6">
              <Badge variant="secondary" className="mb-3" data-testid="badge-book-category">
                {book.category}
              </Badge>
              <h1 className="text-3xl md:text-4xl font-bold mb-4" data-testid="text-book-title">
                {book.title}
              </h1>
              <div className="flex flex-wrap items-center gap-4 text-muted-foreground">
                <div className="flex items-center gap-1">
                  <List className="h-4 w-4" />
                  <span data-testid="text-chapters-count">{publishedChapters.length} فصل</span>
                </div>
                <div className="flex items-center gap-1">
                  <Calendar className="h-4 w-4" />
                  <span>{new Date(book.createdAt).toLocaleDateString("ar-SA")}</span>
                </div>
              </div>
            </div>

            {/* Start Reading Button */}
            {publishedChapters.length > 0 && (
              <Button size="lg" className="mb-8" asChild data-testid="button-start-reading">
                <Link href={`/book/${book.id}/chapter/${publishedChapters[0].id}`}>
                  <BookOpen className="h-5 w-5 ml-2" />
                  ابدأ القراءة
                </Link>
              </Button>
            )}

            {/* Description */}
            <Card className="mb-8">
              <CardHeader>
                <CardTitle>عن الرواية</CardTitle>
              </CardHeader>
              <CardContent>
                <p
                  className="text-muted-foreground leading-relaxed whitespace-pre-wrap"
                  data-testid="text-book-description"
                >
                  {book.description}
                </p>
              </CardContent>
            </Card>

            {/* Chapters List */}
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <List className="h-5 w-5" />
                  قائمة الفصول
                </CardTitle>
              </CardHeader>
              <CardContent>
                {isLoadingChapters ? (
                  <div className="space-y-3">
                    {Array.from({ length: 5 }).map((_, i) => (
                      <Skeleton key={i} className="h-14 w-full" />
                    ))}
                  </div>
                ) : publishedChapters.length > 0 ? (
                  <div className="space-y-2">
                    {publishedChapters.map((chapter, index) => (
                      <Link
                        key={chapter.id}
                        href={`/book/${book.id}/chapter/${chapter.id}`}
                      >
                        <div
                          className="flex items-center justify-between p-4 rounded-lg border hover-elevate cursor-pointer"
                          data-testid={`chapter-item-${chapter.id}`}
                        >
                          <div className="flex items-center gap-4">
                            <span className="flex items-center justify-center w-8 h-8 rounded-full bg-primary/10 text-primary text-sm font-bold">
                              {index + 1}
                            </span>
                            <div>
                              <h3 className="font-semibold">{chapter.title}</h3>
                              <p className="text-sm text-muted-foreground">
                                {new Date(chapter.createdAt).toLocaleDateString("ar-SA")}
                              </p>
                            </div>
                          </div>
                          <ChevronLeft className="h-5 w-5 text-muted-foreground" />
                        </div>
                      </Link>
                    ))}
                  </div>
                ) : (
                  <div className="text-center py-8 text-muted-foreground">
                    <BookOpen className="h-12 w-12 mx-auto mb-3 opacity-50" />
                    <p>لا توجد فصول منشورة بعد</p>
                  </div>
                )}
              </CardContent>
            </Card>
          </div>
        </div>
      </div>
    </div>
  );
}
