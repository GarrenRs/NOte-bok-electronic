import { useState, useMemo } from "react";
import { useQuery } from "@tanstack/react-query";
import { Navbar } from "@/components/Navbar";
import { BookCard, BookCardSkeleton } from "@/components/BookCard";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import { Card } from "@/components/ui/card";
import { Search, BookOpen, Filter, X } from "lucide-react";
import type { Book } from "@shared/schema";
import { categories } from "@shared/schema";
import { Link } from "wouter";

export default function Home() {
  const [searchQuery, setSearchQuery] = useState("");
  const [selectedCategory, setSelectedCategory] = useState<string | null>(null);
  const [showFilters, setShowFilters] = useState(false);

  const { data: books = [], isLoading } = useQuery<Book[]>({
    queryKey: ["/api/books"],
  });

  const filteredBooks = useMemo(() => {
    return books.filter((book) => {
      const matchesSearch =
        !searchQuery ||
        book.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
        book.authorName.toLowerCase().includes(searchQuery.toLowerCase()) ||
        book.description.toLowerCase().includes(searchQuery.toLowerCase());

      const matchesCategory = !selectedCategory || book.category === selectedCategory;

      return matchesSearch && matchesCategory && book.status === "published";
    });
  }, [books, searchQuery, selectedCategory]);

  const featuredBooks = useMemo(() => {
    return filteredBooks.slice(0, 3);
  }, [filteredBooks]);

  const handleSearch = (query: string) => {
    setSearchQuery(query);
  };

  const clearFilters = () => {
    setSearchQuery("");
    setSelectedCategory(null);
  };

  return (
    <div className="min-h-screen bg-background">
      <Navbar onSearch={handleSearch} />

      {/* Hero Section */}
      {!searchQuery && !selectedCategory && (
        <section className="relative bg-gradient-to-br from-primary/10 via-primary/5 to-background py-16 md:py-24">
          <div className="container mx-auto px-4">
            <div className="max-w-3xl mx-auto text-center">
              <h1 className="text-4xl md:text-5xl font-bold mb-6" data-testid="text-hero-title">
                اكتشف عالماً من الروايات العربية
              </h1>
              <p className="text-lg md:text-xl text-muted-foreground mb-8" data-testid="text-hero-subtitle">
                منصتك الأولى لقراءة ونشر أفضل الروايات والقصص العربية
              </p>
              <div className="flex flex-col sm:flex-row gap-4 justify-center">
                <Button size="lg" asChild data-testid="button-start-reading">
                  <Link href="#books">ابدأ القراءة</Link>
                </Button>
                <Button size="lg" variant="outline" asChild data-testid="button-become-author">
                  <Link href="/register">انضم كمؤلف</Link>
                </Button>
              </div>
            </div>
          </div>
        </section>
      )}

      {/* Featured Books */}
      {!searchQuery && !selectedCategory && featuredBooks.length > 0 && (
        <section className="py-12 bg-muted/30">
          <div className="container mx-auto px-4">
            <h2 className="text-2xl font-bold mb-8" data-testid="text-featured-title">
              روايات مميزة
            </h2>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
              {featuredBooks.map((book) => (
                <Link key={book.id} href={`/book/${book.id}`}>
                  <Card className="overflow-visible h-full hover-elevate cursor-pointer">
                    <div className="flex gap-4 p-4">
                      <div className="w-24 h-36 flex-shrink-0 rounded-md overflow-hidden">
                        {book.coverImage ? (
                          <img
                            src={book.coverImage}
                            alt={book.title}
                            className="w-full h-full object-cover"
                          />
                        ) : (
                          <div className="w-full h-full bg-gradient-to-br from-primary/20 to-primary/40 flex items-center justify-center">
                            <BookOpen className="h-8 w-8 text-primary/60" />
                          </div>
                        )}
                      </div>
                      <div className="flex-1 min-w-0">
                        <Badge variant="secondary" className="mb-2">
                          {book.category}
                        </Badge>
                        <h3 className="font-bold text-lg mb-1 line-clamp-2">
                          {book.title}
                        </h3>
                        <p className="text-sm text-muted-foreground mb-2">
                          {book.authorName}
                        </p>
                        <p className="text-sm text-muted-foreground line-clamp-2">
                          {book.description}
                        </p>
                      </div>
                    </div>
                  </Card>
                </Link>
              ))}
            </div>
          </div>
        </section>
      )}

      {/* Main Books Section */}
      <section id="books" className="py-12">
        <div className="container mx-auto px-4">
          {/* Search and Filters Header */}
          <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4 mb-8">
            <div>
              <h2 className="text-2xl font-bold" data-testid="text-books-section-title">
                {searchQuery || selectedCategory ? "نتائج البحث" : "جميع الروايات"}
              </h2>
              <p className="text-muted-foreground mt-1">
                {filteredBooks.length} رواية
                {(searchQuery || selectedCategory) && (
                  <Button
                    variant="link"
                    className="text-primary mr-2 p-0 h-auto"
                    onClick={clearFilters}
                    data-testid="button-clear-filters"
                  >
                    <X className="h-3 w-3 ml-1" />
                    إزالة الفلاتر
                  </Button>
                )}
              </p>
            </div>

            <div className="flex items-center gap-2">
              {/* Mobile Search */}
              <div className="relative md:hidden">
                <Search className="absolute right-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
                <Input
                  type="search"
                  placeholder="ابحث..."
                  className="pr-10 w-48"
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  data-testid="input-search-section"
                />
              </div>
              <Button
                variant="outline"
                onClick={() => setShowFilters(!showFilters)}
                className="gap-2"
                data-testid="button-toggle-filters"
              >
                <Filter className="h-4 w-4" />
                التصنيفات
              </Button>
            </div>
          </div>

          {/* Category Filters */}
          {showFilters && (
            <div className="flex flex-wrap gap-2 mb-8 p-4 bg-muted/30 rounded-lg">
              <Button
                variant={selectedCategory === null ? "default" : "outline"}
                size="sm"
                onClick={() => setSelectedCategory(null)}
                data-testid="button-category-all"
              >
                الكل
              </Button>
              {categories.map((category) => (
                <Button
                  key={category}
                  variant={selectedCategory === category ? "default" : "outline"}
                  size="sm"
                  onClick={() => setSelectedCategory(category)}
                  data-testid={`button-category-${category}`}
                >
                  {category}
                </Button>
              ))}
            </div>
          )}

          {/* Books Grid */}
          {isLoading ? (
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
              {Array.from({ length: 8 }).map((_, i) => (
                <BookCardSkeleton key={i} />
              ))}
            </div>
          ) : filteredBooks.length > 0 ? (
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
              {filteredBooks.map((book) => (
                <BookCard key={book.id} book={book} />
              ))}
            </div>
          ) : (
            <div className="text-center py-16">
              <BookOpen className="h-16 w-16 mx-auto text-muted-foreground/50 mb-4" />
              <h3 className="text-xl font-semibold mb-2" data-testid="text-no-books">
                لا توجد روايات
              </h3>
              <p className="text-muted-foreground mb-4">
                {searchQuery || selectedCategory
                  ? "جرب تغيير معايير البحث"
                  : "لم يتم نشر أي روايات بعد"}
              </p>
              {(searchQuery || selectedCategory) && (
                <Button onClick={clearFilters} data-testid="button-clear-all">
                  عرض جميع الروايات
                </Button>
              )}
            </div>
          )}
        </div>
      </section>

      {/* Footer */}
      <footer className="border-t py-8 mt-12">
        <div className="container mx-auto px-4 text-center text-muted-foreground">
          <p>جميع الحقوق محفوظة © روايتي {new Date().getFullYear()}</p>
        </div>
      </footer>
    </div>
  );
}
