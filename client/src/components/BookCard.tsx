import { Link } from "wouter";
import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { BookOpen, User } from "lucide-react";
import type { Book } from "@shared/schema";

interface BookCardProps {
  book: Book;
}

export function BookCard({ book }: BookCardProps) {
  return (
    <Link href={`/book/${book.id}`}>
      <Card className="book-card overflow-visible cursor-pointer h-full hover-elevate">
        <div className="relative aspect-[2/3] overflow-hidden rounded-t-md">
          {book.coverImage ? (
            <img
              src={book.coverImage}
              alt={book.title}
              className="w-full h-full object-cover"
              data-testid={`img-book-cover-${book.id}`}
            />
          ) : (
            <div className="w-full h-full bg-gradient-to-br from-primary/20 to-primary/40 flex items-center justify-center">
              <BookOpen className="h-16 w-16 text-primary/60" />
            </div>
          )}
          <Badge
            className="absolute top-2 left-2"
            variant="secondary"
            data-testid={`badge-category-${book.id}`}
          >
            {book.category}
          </Badge>
        </div>
        <CardContent className="p-4">
          <h3
            className="font-bold text-lg mb-2 line-clamp-2"
            data-testid={`text-book-title-${book.id}`}
          >
            {book.title}
          </h3>
          <div className="flex items-center gap-1 text-muted-foreground text-sm mb-2">
            <User className="h-3.5 w-3.5" />
            <span data-testid={`text-book-author-${book.id}`}>{book.authorName}</span>
          </div>
          <p
            className="text-sm text-muted-foreground line-clamp-2 mb-3"
            data-testid={`text-book-description-${book.id}`}
          >
            {book.description}
          </p>
          <div className="flex items-center justify-between text-sm">
            <div className="flex items-center gap-1 text-muted-foreground">
              <BookOpen className="h-3.5 w-3.5" />
              <span data-testid={`text-chapters-count-${book.id}`}>
                {book.chaptersCount} فصل
              </span>
            </div>
          </div>
        </CardContent>
      </Card>
    </Link>
  );
}

export function BookCardSkeleton() {
  return (
    <Card className="overflow-hidden">
      <div className="aspect-[2/3] bg-muted animate-pulse" />
      <CardContent className="p-4 space-y-3">
        <div className="h-6 bg-muted animate-pulse rounded" />
        <div className="h-4 bg-muted animate-pulse rounded w-2/3" />
        <div className="h-4 bg-muted animate-pulse rounded" />
        <div className="h-4 bg-muted animate-pulse rounded w-1/2" />
      </CardContent>
    </Card>
  );
}
