import { useQuery } from "@tanstack/react-query";
import { useRoute, Link } from "wouter";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import { useReadingStore, useThemeStore } from "@/lib/store";
import {
  BookOpen,
  ChevronRight,
  ChevronLeft,
  Home,
  List,
  Settings,
  Moon,
  Sun,
  Minus,
  Plus,
} from "lucide-react";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import type { Book, Chapter } from "@shared/schema";

export default function ChapterViewer() {
  const [, params] = useRoute("/book/:bookId/chapter/:chapterId");
  const bookId = params?.bookId;
  const chapterId = params?.chapterId;

  const { fontSize, setFontSize } = useReadingStore();
  const { theme, toggleTheme } = useThemeStore();

  const { data: book } = useQuery<Book>({
    queryKey: ["/api/books", bookId],
    enabled: !!bookId,
  });

  const { data: chapters = [] } = useQuery<Chapter[]>({
    queryKey: ["/api/books", bookId, "chapters"],
    enabled: !!bookId,
  });

  const { data: chapter, isLoading } = useQuery<Chapter>({
    queryKey: ["/api/chapters", chapterId],
    enabled: !!chapterId,
  });

  const publishedChapters = chapters.filter((ch) => ch.status === "published");
  const currentIndex = publishedChapters.findIndex((ch) => ch.id === chapterId);
  const prevChapter = currentIndex > 0 ? publishedChapters[currentIndex - 1] : null;
  const nextChapter =
    currentIndex < publishedChapters.length - 1 ? publishedChapters[currentIndex + 1] : null;

  const fontSizeClass = {
    small: "text-base",
    medium: "text-lg",
    large: "text-xl",
  }[fontSize];

  if (isLoading) {
    return (
      <div className="min-h-screen bg-background">
        <div className="max-w-3xl mx-auto px-4 py-8">
          <Skeleton className="h-10 w-3/4 mb-8" />
          <div className="space-y-4">
            {Array.from({ length: 10 }).map((_, i) => (
              <Skeleton key={i} className="h-6 w-full" />
            ))}
          </div>
        </div>
      </div>
    );
  }

  if (!chapter || !book) {
    return (
      <div className="min-h-screen bg-background flex items-center justify-center">
        <div className="text-center">
          <BookOpen className="h-16 w-16 mx-auto text-muted-foreground/50 mb-4" />
          <h1 className="text-2xl font-bold mb-2">الفصل غير موجود</h1>
          <p className="text-muted-foreground mb-4">لم نتمكن من العثور على الفصل المطلوب</p>
          <Button asChild>
            <Link href="/">العودة للرئيسية</Link>
          </Button>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-background">
      {/* Reading Header */}
      <header className="sticky top-0 z-50 border-b bg-background/95 backdrop-blur supports-[backdrop-filter]:bg-background/60">
        <div className="max-w-5xl mx-auto px-4">
          <div className="flex items-center justify-between h-14 gap-4">
            {/* Right: Navigation */}
            <div className="flex items-center gap-2">
              <Button variant="ghost" size="icon" asChild data-testid="button-home">
                <Link href="/">
                  <Home className="h-5 w-5" />
                </Link>
              </Button>
              <Button variant="ghost" size="icon" asChild data-testid="button-book-detail">
                <Link href={`/book/${bookId}`}>
                  <List className="h-5 w-5" />
                </Link>
              </Button>
            </div>

            {/* Center: Title */}
            <div className="flex-1 text-center min-w-0">
              <h1 className="font-semibold truncate" data-testid="text-chapter-title">
                {chapter.title}
              </h1>
              <p className="text-xs text-muted-foreground truncate">{book.title}</p>
            </div>

            {/* Left: Settings */}
            <div className="flex items-center gap-2">
              <Button
                variant="ghost"
                size="icon"
                onClick={toggleTheme}
                data-testid="button-theme-toggle"
              >
                {theme === "dark" ? <Sun className="h-5 w-5" /> : <Moon className="h-5 w-5" />}
              </Button>

              <DropdownMenu>
                <DropdownMenuTrigger asChild>
                  <Button variant="ghost" size="icon" data-testid="button-reading-settings">
                    <Settings className="h-5 w-5" />
                  </Button>
                </DropdownMenuTrigger>
                <DropdownMenuContent align="start">
                  <DropdownMenuLabel>إعدادات القراءة</DropdownMenuLabel>
                  <DropdownMenuSeparator />
                  <div className="p-2">
                    <p className="text-sm text-muted-foreground mb-2">حجم الخط</p>
                    <div className="flex items-center gap-2">
                      <Button
                        variant="outline"
                        size="icon"
                        onClick={() => setFontSize("small")}
                        className={fontSize === "small" ? "bg-muted" : ""}
                        data-testid="button-font-small"
                      >
                        <Minus className="h-4 w-4" />
                      </Button>
                      <Button
                        variant="outline"
                        size="icon"
                        onClick={() => setFontSize("medium")}
                        className={fontSize === "medium" ? "bg-muted" : ""}
                        data-testid="button-font-medium"
                      >
                        أ
                      </Button>
                      <Button
                        variant="outline"
                        size="icon"
                        onClick={() => setFontSize("large")}
                        className={fontSize === "large" ? "bg-muted" : ""}
                        data-testid="button-font-large"
                      >
                        <Plus className="h-4 w-4" />
                      </Button>
                    </div>
                  </div>
                </DropdownMenuContent>
              </DropdownMenu>
            </div>
          </div>
        </div>

        {/* Progress Bar */}
        <div className="h-1 bg-muted">
          <div
            className="h-full bg-primary transition-all duration-300"
            style={{
              width: `${((currentIndex + 1) / publishedChapters.length) * 100}%`,
            }}
            data-testid="progress-bar"
          />
        </div>
      </header>

      {/* Chapter Content */}
      <main className="max-w-3xl mx-auto px-6 py-12">
        <article className={`reading-content ${fontSizeClass}`} style={{ lineHeight: "1.9" }}>
          <h1 className="text-3xl font-bold mb-8 text-center" data-testid="text-chapter-heading">
            {chapter.title}
          </h1>
          <div
            className="prose prose-lg dark:prose-invert max-w-none"
            dangerouslySetInnerHTML={{ __html: chapter.content }}
            data-testid="chapter-content"
          />
        </article>
      </main>

      {/* Chapter Navigation */}
      <footer className="border-t py-6">
        <div className="max-w-3xl mx-auto px-4">
          <div className="flex items-center justify-between gap-4">
            {prevChapter ? (
              <Button variant="outline" asChild className="flex-1" data-testid="button-prev-chapter">
                <Link href={`/book/${bookId}/chapter/${prevChapter.id}`}>
                  <ChevronRight className="h-4 w-4 ml-2" />
                  <span className="truncate">{prevChapter.title}</span>
                </Link>
              </Button>
            ) : (
              <div className="flex-1" />
            )}

            <Button variant="ghost" size="icon" asChild>
              <Link href={`/book/${bookId}`}>
                <List className="h-5 w-5" />
              </Link>
            </Button>

            {nextChapter ? (
              <Button variant="outline" asChild className="flex-1" data-testid="button-next-chapter">
                <Link href={`/book/${bookId}/chapter/${nextChapter.id}`}>
                  <span className="truncate">{nextChapter.title}</span>
                  <ChevronLeft className="h-4 w-4 mr-2" />
                </Link>
              </Button>
            ) : (
              <div className="flex-1" />
            )}
          </div>

          {/* Chapter info */}
          <p className="text-center text-sm text-muted-foreground mt-4">
            الفصل {currentIndex + 1} من {publishedChapters.length}
          </p>
        </div>
      </footer>
    </div>
  );
}
