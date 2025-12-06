import { useQuery, useMutation } from "@tanstack/react-query";
import { Link, useLocation } from "wouter";
import { Navbar } from "@/components/Navbar";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Skeleton } from "@/components/ui/skeleton";
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
  AlertDialogTrigger,
} from "@/components/ui/alert-dialog";
import { useAuthStore } from "@/lib/store";
import { useToast } from "@/hooks/use-toast";
import { apiRequest, queryClient } from "@/lib/queryClient";
import { BookOpen, Plus, Edit, Trash2, Eye, List, FileText } from "lucide-react";
import type { Book } from "@shared/schema";

export default function Dashboard() {
  const [, setLocation] = useLocation();
  const { user, isAuthenticated } = useAuthStore();
  const { toast } = useToast();

  // Redirect if not authenticated
  if (!isAuthenticated || !user) {
    setLocation("/login");
    return null;
  }

  const { data: books = [], isLoading } = useQuery<Book[]>({
    queryKey: ["/api/author/books"],
  });

  const deleteMutation = useMutation({
    mutationFn: async (bookId: string) => {
      await apiRequest("DELETE", `/api/books/${bookId}`);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/author/books"] });
      queryClient.invalidateQueries({ queryKey: ["/api/books"] });
      toast({
        title: "تم الحذف",
        description: "تم حذف الكتاب بنجاح",
      });
    },
    onError: () => {
      toast({
        title: "خطأ",
        description: "فشل في حذف الكتاب",
        variant: "destructive",
      });
    },
  });

  const stats = {
    totalBooks: books.length,
    publishedBooks: books.filter((b) => b.status === "published").length,
    draftBooks: books.filter((b) => b.status === "draft").length,
    totalChapters: books.reduce((acc, b) => acc + b.chaptersCount, 0),
  };

  return (
    <div className="min-h-screen bg-background">
      <Navbar showSearch={false} />

      <div className="container mx-auto px-4 py-8">
        {/* Header */}
        <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4 mb-8">
          <div>
            <h1 className="text-3xl font-bold" data-testid="text-dashboard-title">
              مرحباً، {user.displayName}
            </h1>
            <p className="text-muted-foreground mt-1">إدارة رواياتك ومحتواك</p>
          </div>
          <Button asChild data-testid="button-create-book">
            <Link href="/dashboard/book/create">
              <Plus className="h-4 w-4 ml-2" />
              إضافة كتاب جديد
            </Link>
          </Button>
        </div>

        {/* Stats Cards */}
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-8">
          <Card>
            <CardContent className="p-4">
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 rounded-md bg-primary/10 flex items-center justify-center">
                  <BookOpen className="h-5 w-5 text-primary" />
                </div>
                <div>
                  <p className="text-2xl font-bold" data-testid="stat-total-books">
                    {stats.totalBooks}
                  </p>
                  <p className="text-sm text-muted-foreground">إجمالي الكتب</p>
                </div>
              </div>
            </CardContent>
          </Card>
          <Card>
            <CardContent className="p-4">
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 rounded-md bg-green-500/10 flex items-center justify-center">
                  <Eye className="h-5 w-5 text-green-500" />
                </div>
                <div>
                  <p className="text-2xl font-bold" data-testid="stat-published">
                    {stats.publishedBooks}
                  </p>
                  <p className="text-sm text-muted-foreground">منشورة</p>
                </div>
              </div>
            </CardContent>
          </Card>
          <Card>
            <CardContent className="p-4">
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 rounded-md bg-yellow-500/10 flex items-center justify-center">
                  <FileText className="h-5 w-5 text-yellow-500" />
                </div>
                <div>
                  <p className="text-2xl font-bold" data-testid="stat-drafts">
                    {stats.draftBooks}
                  </p>
                  <p className="text-sm text-muted-foreground">مسودات</p>
                </div>
              </div>
            </CardContent>
          </Card>
          <Card>
            <CardContent className="p-4">
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 rounded-md bg-blue-500/10 flex items-center justify-center">
                  <List className="h-5 w-5 text-blue-500" />
                </div>
                <div>
                  <p className="text-2xl font-bold" data-testid="stat-chapters">
                    {stats.totalChapters}
                  </p>
                  <p className="text-sm text-muted-foreground">الفصول</p>
                </div>
              </div>
            </CardContent>
          </Card>
        </div>

        {/* Books List */}
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <BookOpen className="h-5 w-5" />
              كتبي
            </CardTitle>
          </CardHeader>
          <CardContent>
            {isLoading ? (
              <div className="space-y-4">
                {Array.from({ length: 3 }).map((_, i) => (
                  <div key={i} className="flex items-center gap-4 p-4 border rounded-lg">
                    <Skeleton className="w-16 h-24 rounded" />
                    <div className="flex-1 space-y-2">
                      <Skeleton className="h-6 w-1/3" />
                      <Skeleton className="h-4 w-1/4" />
                      <Skeleton className="h-4 w-full" />
                    </div>
                  </div>
                ))}
              </div>
            ) : books.length > 0 ? (
              <div className="space-y-4">
                {books.map((book) => (
                  <div
                    key={book.id}
                    className="flex flex-col sm:flex-row items-start sm:items-center gap-4 p-4 border rounded-lg hover-elevate"
                    data-testid={`book-item-${book.id}`}
                  >
                    {/* Book Cover */}
                    <div className="w-16 h-24 rounded overflow-hidden flex-shrink-0">
                      {book.coverImage ? (
                        <img
                          src={book.coverImage}
                          alt={book.title}
                          className="w-full h-full object-cover"
                        />
                      ) : (
                        <div className="w-full h-full bg-gradient-to-br from-primary/20 to-primary/40 flex items-center justify-center">
                          <BookOpen className="h-6 w-6 text-primary/60" />
                        </div>
                      )}
                    </div>

                    {/* Book Info */}
                    <div className="flex-1 min-w-0">
                      <div className="flex items-center gap-2 mb-1">
                        <h3 className="font-bold text-lg truncate">{book.title}</h3>
                        <Badge variant={book.status === "published" ? "default" : "secondary"}>
                          {book.status === "published" ? "منشور" : "مسودة"}
                        </Badge>
                      </div>
                      <p className="text-sm text-muted-foreground mb-1">
                        {book.category} • {book.chaptersCount} فصل
                      </p>
                      <p className="text-sm text-muted-foreground line-clamp-1">
                        {book.description}
                      </p>
                    </div>

                    {/* Actions */}
                    <div className="flex items-center gap-2 flex-shrink-0">
                      <Button variant="outline" size="sm" asChild data-testid={`button-edit-${book.id}`}>
                        <Link href={`/dashboard/book/${book.id}/edit`}>
                          <Edit className="h-4 w-4 ml-1" />
                          تعديل
                        </Link>
                      </Button>
                      <Button variant="outline" size="sm" asChild data-testid={`button-chapters-${book.id}`}>
                        <Link href={`/dashboard/book/${book.id}/chapters`}>
                          <List className="h-4 w-4 ml-1" />
                          الفصول
                        </Link>
                      </Button>
                      <AlertDialog>
                        <AlertDialogTrigger asChild>
                          <Button variant="outline" size="icon" data-testid={`button-delete-${book.id}`}>
                            <Trash2 className="h-4 w-4 text-destructive" />
                          </Button>
                        </AlertDialogTrigger>
                        <AlertDialogContent>
                          <AlertDialogHeader>
                            <AlertDialogTitle>حذف الكتاب</AlertDialogTitle>
                            <AlertDialogDescription>
                              هل أنت متأكد من حذف "{book.title}"؟ سيتم حذف جميع الفصول المرتبطة. هذا
                              الإجراء لا يمكن التراجع عنه.
                            </AlertDialogDescription>
                          </AlertDialogHeader>
                          <AlertDialogFooter className="gap-2">
                            <AlertDialogCancel>إلغاء</AlertDialogCancel>
                            <AlertDialogAction
                              onClick={() => deleteMutation.mutate(book.id)}
                              className="bg-destructive text-destructive-foreground hover:bg-destructive/90"
                            >
                              حذف
                            </AlertDialogAction>
                          </AlertDialogFooter>
                        </AlertDialogContent>
                      </AlertDialog>
                    </div>
                  </div>
                ))}
              </div>
            ) : (
              <div className="text-center py-12">
                <BookOpen className="h-16 w-16 mx-auto text-muted-foreground/50 mb-4" />
                <h3 className="text-xl font-semibold mb-2" data-testid="text-no-books">
                  لا توجد كتب بعد
                </h3>
                <p className="text-muted-foreground mb-4">ابدأ بإضافة كتابك الأول</p>
                <Button asChild>
                  <Link href="/dashboard/book/create">
                    <Plus className="h-4 w-4 ml-2" />
                    إضافة كتاب جديد
                  </Link>
                </Button>
              </div>
            )}
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
