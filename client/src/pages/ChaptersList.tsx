import { useState } from "react";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { Link, useRoute } from "wouter";
import { useEffect } from "react";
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
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { useAuthStore } from "@/lib/store";
import { useToast } from "@/hooks/use-toast";
import { apiRequest, queryClient } from "@/lib/queryClient";
import {
  BookOpen,
  Plus,
  Edit,
  Trash2,
  Eye,
  ChevronLeft,
  MoreVertical,
  GripVertical,
  FileText,
  Loader2,
} from "lucide-react";
import type { Book, Chapter } from "@shared/schema";

export default function ChaptersList() {
  const [, params] = useRoute("/dashboard/book/:bookId/chapters");
  const bookId = params?.bookId;

  const [, setLocation] = useLocation();
  const { user, isAuthenticated } = useAuthStore();
  const { toast } = useToast();
  const queryClient = useQueryClient();

  useEffect(() => {
    if (!isAuthenticated || !user) {
      setLocation("/login");
    } else if (!bookId) {
      setLocation("/dashboard");
    }
  }, [isAuthenticated, user, bookId, setLocation]);

  const { data: book, isLoading: isLoadingBook } = useQuery<Book>({
    queryKey: ["/api/books", bookId],
  });

  const { data: chapters = [], isLoading: isLoadingChapters } = useQuery<Chapter[]>({
    queryKey: ["/api/books", bookId, "chapters"],
  });

  const deleteMutation = useMutation({
    mutationFn: async (chapterId: string) => {
      await apiRequest("DELETE", `/api/chapters/${chapterId}`);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/books", bookId, "chapters"] });
      queryClient.invalidateQueries({ queryKey: ["/api/author/books"] });
      toast({
        title: "تم الحذف",
        description: "تم حذف الفصل بنجاح",
      });
      setDeleteChapterId(null);
    },
    onError: () => {
      toast({
        title: "خطأ",
        description: "فشل في حذف الفصل",
        variant: "destructive",
      });
    },
  });

  const togglePublishMutation = useMutation({
    mutationFn: async ({ chapterId, status }: { chapterId: string; status: "draft" | "published" }) => {
      await apiRequest("PATCH", `/api/chapters/${chapterId}`, { status });
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/books", bookId, "chapters"] });
      toast({
        title: "تم التحديث",
        description: "تم تحديث حالة الفصل",
      });
    },
    onError: () => {
      toast({
        title: "خطأ",
        description: "فشل في تحديث حالة الفصل",
        variant: "destructive",
      });
    },
  });

  const isLoading = isLoadingBook || isLoadingChapters;

  if (isLoading) {
    return (
      <div className="min-h-screen bg-background">
        <Navbar showSearch={false} />
        <div className="container mx-auto px-4 py-8">
          <div className="max-w-4xl mx-auto">
            <Skeleton className="h-8 w-64 mb-8" />
            <Card>
              <CardContent className="p-4">
                <div className="space-y-4">
                  {Array.from({ length: 3 }).map((_, i) => (
                    <div key={i} className="flex items-center gap-4 p-4 border rounded-lg">
                      <Skeleton className="w-8 h-8 rounded" />
                      <div className="flex-1 space-y-2">
                        <Skeleton className="h-5 w-1/2" />
                        <Skeleton className="h-4 w-1/4" />
                      </div>
                    </div>
                  ))}
                </div>
              </CardContent>
            </Card>
          </div>
        </div>
      </div>
    );
  }

  if (!book) {
    return (
      <div className="min-h-screen bg-background">
        <Navbar showSearch={false} />
        <div className="container mx-auto px-4 py-8">
          <div className="max-w-4xl mx-auto text-center">
            <BookOpen className="h-16 w-16 mx-auto text-muted-foreground/50 mb-4" />
            <h2 className="text-xl font-semibold mb-2">الكتاب غير موجود</h2>
            <p className="text-muted-foreground mb-4">لم يتم العثور على الكتاب المطلوب</p>
            <Button asChild>
              <Link href="/dashboard">العودة للوحة التحكم</Link>
            </Button>
          </div>
        </div>
      </div>
    );
  }

  const sortedChapters = [...chapters].sort((a, b) => a.order - b.order);

  return (
    <div className="min-h-screen bg-background">
      <Navbar showSearch={false} />

      <div className="border-b">
        <div className="container mx-auto px-4 py-3">
          <nav className="flex items-center gap-2 text-sm text-muted-foreground">
            <Link href="/dashboard" className="hover:text-foreground transition-colors">
              لوحة التحكم
            </Link>
            <ChevronLeft className="h-4 w-4" />
            <span className="text-foreground">{book.title}</span>
            <ChevronLeft className="h-4 w-4" />
            <span className="text-foreground">الفصول</span>
          </nav>
        </div>
      </div>

      <div className="container mx-auto px-4 py-8">
        <div className="max-w-4xl mx-auto">
          <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4 mb-6">
            <div className="flex items-center gap-4">
              {book.coverImage ? (
                <img
                  src={book.coverImage}
                  alt={book.title}
                  className="w-16 h-24 rounded object-cover"
                />
              ) : (
                <div className="w-16 h-24 rounded bg-gradient-to-br from-primary/20 to-primary/40 flex items-center justify-center">
                  <BookOpen className="h-6 w-6 text-primary/60" />
                </div>
              )}
              <div>
                <h1 className="text-2xl font-bold" data-testid="text-book-title">
                  {book.title}
                </h1>
                <p className="text-muted-foreground">{chapters.length} فصل</p>
              </div>
            </div>
            <Button asChild data-testid="button-add-chapter">
              <Link href={`/dashboard/book/${bookId}/chapter/create`}>
                <Plus className="h-4 w-4 ml-2" />
                إضافة فصل جديد
              </Link>
            </Button>
          </div>

          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <FileText className="h-5 w-5" />
                الفصول
              </CardTitle>
            </CardHeader>
            <CardContent>
              {sortedChapters.length > 0 ? (
                <div className="space-y-2">
                  {sortedChapters.map((chapter) => (
                    <div
                      key={chapter.id}
                      className="flex items-center gap-4 p-4 border rounded-lg hover-elevate group"
                      data-testid={`chapter-item-${chapter.id}`}
                    >
                      <div className="flex items-center gap-3 flex-shrink-0">
                        <GripVertical className="h-5 w-5 text-muted-foreground/50 invisible group-hover:visible cursor-grab" />
                        <div className="w-8 h-8 rounded-md bg-primary/10 flex items-center justify-center text-sm font-medium text-primary">
                          {chapter.order}
                        </div>
                      </div>

                      <div className="flex-1 min-w-0">
                        <div className="flex items-center gap-2 mb-1">
                          <h3 className="font-medium truncate">{chapter.title}</h3>
                          <Badge
                            variant={chapter.status === "published" ? "default" : "secondary"}
                            className="flex-shrink-0"
                          >
                            {chapter.status === "published" ? "منشور" : "مسودة"}
                          </Badge>
                        </div>
                        <p className="text-sm text-muted-foreground">
                          {new Date(chapter.createdAt).toLocaleDateString("ar-SA")}
                        </p>
                      </div>

                      <div className="flex items-center gap-2 flex-shrink-0">
                        <Button
                          variant="outline"
                          size="sm"
                          asChild
                          data-testid={`button-edit-chapter-${chapter.id}`}
                        >
                          <Link href={`/dashboard/book/${bookId}/chapter/${chapter.id}/edit`}>
                            <Edit className="h-4 w-4 ml-1" />
                            تعديل
                          </Link>
                        </Button>

                        <DropdownMenu>
                          <DropdownMenuTrigger asChild>
                            <Button variant="ghost" size="icon" data-testid={`button-chapter-menu-${chapter.id}`}>
                              <MoreVertical className="h-4 w-4" />
                            </Button>
                          </DropdownMenuTrigger>
                          <DropdownMenuContent align="end">
                            <DropdownMenuItem asChild>
                              <Link
                                href={`/book/${bookId}/chapter/${chapter.id}`}
                                className="flex items-center gap-2 cursor-pointer"
                              >
                                <Eye className="h-4 w-4" />
                                معاينة
                              </Link>
                            </DropdownMenuItem>
                            <DropdownMenuItem
                              onClick={() =>
                                togglePublishMutation.mutate({
                                  chapterId: chapter.id,
                                  status: chapter.status === "published" ? "draft" : "published",
                                })
                              }
                              className="cursor-pointer"
                            >
                              {chapter.status === "published" ? (
                                <>
                                  <FileText className="h-4 w-4 ml-2" />
                                  إلغاء النشر
                                </>
                              ) : (
                                <>
                                  <Eye className="h-4 w-4 ml-2" />
                                  نشر
                                </>
                              )}
                            </DropdownMenuItem>
                            <DropdownMenuItem
                              onClick={() => setDeleteChapterId(chapter.id)}
                              className="text-destructive focus:text-destructive cursor-pointer"
                            >
                              <Trash2 className="h-4 w-4 ml-2" />
                              حذف
                            </DropdownMenuItem>
                          </DropdownMenuContent>
                        </DropdownMenu>
                      </div>
                    </div>
                  ))}
                </div>
              ) : (
                <div className="text-center py-12">
                  <FileText className="h-16 w-16 mx-auto text-muted-foreground/50 mb-4" />
                  <h3 className="text-xl font-semibold mb-2" data-testid="text-no-chapters">
                    لا توجد فصول بعد
                  </h3>
                  <p className="text-muted-foreground mb-4">ابدأ بإضافة الفصل الأول لكتابك</p>
                  <Button asChild>
                    <Link href={`/dashboard/book/${bookId}/chapter/create`}>
                      <Plus className="h-4 w-4 ml-2" />
                      إضافة فصل جديد
                    </Link>
                  </Button>
                </div>
              )}
            </CardContent>
          </Card>
        </div>
      </div>

      <AlertDialog open={!!deleteChapterId} onOpenChange={() => setDeleteChapterId(null)}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>حذف الفصل</AlertDialogTitle>
            <AlertDialogDescription>
              هل أنت متأكد من حذف هذا الفصل؟ هذا الإجراء لا يمكن التراجع عنه.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter className="gap-2">
            <AlertDialogCancel>إلغاء</AlertDialogCancel>
            <AlertDialogAction
              onClick={() => deleteChapterId && deleteMutation.mutate(deleteChapterId)}
              className="bg-destructive text-destructive-foreground hover:bg-destructive/90"
              disabled={deleteMutation.isPending}
            >
              {deleteMutation.isPending ? (
                <>
                  <Loader2 className="h-4 w-4 ml-2 animate-spin" />
                  جاري الحذف...
                </>
              ) : (
                "حذف"
              )}
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </div>
  );
}