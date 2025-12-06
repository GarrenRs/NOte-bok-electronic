import { useState, useEffect } from "react";
import { useLocation, Link, useRoute } from "wouter";
import { useQuery, useMutation } from "@tanstack/react-query";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { Navbar } from "@/components/Navbar";
import { RichTextEditor } from "@/components/RichTextEditor";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Switch } from "@/components/ui/switch";
import {
  Form,
  FormControl,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
} from "@/components/ui/form";
import { useAuthStore } from "@/lib/store";
import { useToast } from "@/hooks/use-toast";
import { apiRequest, queryClient } from "@/lib/queryClient";
import { insertChapterSchema, type InsertChapter, type Chapter, type Book } from "@shared/schema";
import { FileText, Loader2, ChevronLeft, Save, Eye } from "lucide-react";
import { z } from "zod";

const chapterFormSchema = insertChapterSchema.omit({ bookId: true, order: true }).extend({
  status: z.enum(["draft", "published"]),
});

type ChapterFormData = z.infer<typeof chapterFormSchema>;

export default function ChapterEditor() {
  const [, createParams] = useRoute("/dashboard/book/:bookId/chapter/create");
  const [, editParams] = useRoute("/dashboard/book/:bookId/chapter/:chapterId/edit");

  const bookId = createParams?.bookId || editParams?.bookId;
  const chapterId = editParams?.chapterId;
  const isEditing = !!chapterId;

  const [, setLocation] = useLocation();
  const { user, isAuthenticated } = useAuthStore();
  const { toast } = useToast();
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [editorContent, setEditorContent] = useState("");

  const { data: book, isLoading: isLoadingBook } = useQuery<Book>({
    queryKey: ["/api/books", bookId],
    enabled: !!bookId && isAuthenticated,
  });

  const { data: existingChapter, isLoading: isLoadingChapter } = useQuery<Chapter>({
    queryKey: ["/api/chapters", chapterId],
    enabled: isEditing && isAuthenticated,
  });

  const { data: chapters = [] } = useQuery<Chapter[]>({
    queryKey: ["/api/books", bookId, "chapters"],
    enabled: !!bookId && isAuthenticated,
  });

  useEffect(() => {
    if (!isAuthenticated || !user) {
      setLocation("/login");
    } else if (!bookId) {
      setLocation("/dashboard");
    }
  }, [isAuthenticated, user, bookId, setLocation]);

  const form = useForm<ChapterFormData>({
    resolver: zodResolver(chapterFormSchema),
    defaultValues: {
      title: "",
      content: "",
      status: "draft",
    },
  });

  useEffect(() => {
    if (existingChapter) {
      form.reset({
        title: existingChapter.title,
        content: existingChapter.content,
        status: existingChapter.status,
      });
      setEditorContent(existingChapter.content);
    }
  }, [existingChapter, form]);

  const createMutation = useMutation({
    mutationFn: async (data: ChapterFormData) => {
      const nextOrder = chapters.length > 0 
        ? Math.max(...chapters.map(c => c.order)) + 1 
        : 1;
      
      const payload = {
        ...data,
        bookId,
        order: isEditing ? existingChapter?.order : nextOrder,
      };

      if (isEditing) {
        return await apiRequest("PATCH", `/api/chapters/${chapterId}`, payload);
      }
      return await apiRequest("POST", "/api/chapters", payload);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/books", bookId, "chapters"] });
      queryClient.invalidateQueries({ queryKey: ["/api/author/books"] });
      if (isEditing) {
        queryClient.invalidateQueries({ queryKey: ["/api/chapters", chapterId] });
      }
      toast({
        title: isEditing ? "تم التحديث" : "تم الإنشاء",
        description: isEditing ? "تم تحديث الفصل بنجاح" : "تم إنشاء الفصل بنجاح",
      });
      setLocation(`/dashboard/book/${bookId}/chapters`);
    },
    onError: (error: Error) => {
      toast({
        title: "خطأ",
        description: error.message || "حدث خطأ أثناء حفظ الفصل",
        variant: "destructive",
      });
    },
  });

  const handleEditorChange = (content: string) => {
    setEditorContent(content);
    form.setValue("content", content);
  };

  const onSubmit = async (data: ChapterFormData) => {
    setIsSubmitting(true);
    try {
      await createMutation.mutateAsync({ ...data, content: editorContent });
    } finally {
      setIsSubmitting(false);
    }
  };

  const isLoading = isLoadingBook || (isEditing && isLoadingChapter);

  if (!isAuthenticated || !user || !bookId) {
    return null;
  }

  if (isLoading) {
    return (
      <div className="min-h-screen bg-background">
        <Navbar showSearch={false} />
        <div className="container mx-auto px-4 py-8">
          <div className="max-w-4xl mx-auto">
            <Card>
              <CardContent className="p-8 text-center">
                <Loader2 className="h-8 w-8 animate-spin mx-auto mb-4" />
                <p className="text-muted-foreground">جاري التحميل...</p>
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
            <FileText className="h-16 w-16 mx-auto text-muted-foreground/50 mb-4" />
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

  return (
    <div className="min-h-screen bg-background">
      <Navbar showSearch={false} />

      <div className="border-b">
        <div className="container mx-auto px-4 py-3">
          <nav className="flex flex-wrap items-center gap-2 text-sm text-muted-foreground">
            <Link href="/dashboard" className="hover:text-foreground transition-colors">
              لوحة التحكم
            </Link>
            <ChevronLeft className="h-4 w-4" />
            <Link
              href={`/dashboard/book/${bookId}/chapters`}
              className="hover:text-foreground transition-colors"
            >
              {book.title}
            </Link>
            <ChevronLeft className="h-4 w-4" />
            <span className="text-foreground">
              {isEditing ? "تعديل الفصل" : "فصل جديد"}
            </span>
          </nav>
        </div>
      </div>

      <div className="container mx-auto px-4 py-8">
        <div className="max-w-4xl mx-auto">
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <FileText className="h-5 w-5" />
                {isEditing ? "تعديل الفصل" : "إضافة فصل جديد"}
              </CardTitle>
            </CardHeader>
            <CardContent>
              <Form {...form}>
                <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-6">
                  <FormField
                    control={form.control}
                    name="title"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel>عنوان الفصل</FormLabel>
                        <FormControl>
                          <Input
                            placeholder="أدخل عنوان الفصل"
                            {...field}
                            data-testid="input-chapter-title"
                          />
                        </FormControl>
                        <FormMessage />
                      </FormItem>
                    )}
                  />

                  <FormField
                    control={form.control}
                    name="content"
                    render={() => (
                      <FormItem>
                        <FormLabel>محتوى الفصل</FormLabel>
                        <FormControl>
                          <RichTextEditor
                            content={editorContent}
                            onChange={handleEditorChange}
                            placeholder="ابدأ كتابة الفصل هنا..."
                          />
                        </FormControl>
                        <FormMessage />
                      </FormItem>
                    )}
                  />

                  <FormField
                    control={form.control}
                    name="status"
                    render={({ field }) => (
                      <FormItem className="flex items-center justify-between rounded-lg border p-4">
                        <div className="space-y-0.5">
                          <FormLabel className="text-base">نشر الفصل</FormLabel>
                          <p className="text-sm text-muted-foreground">
                            عند التفعيل، سيظهر الفصل للقراء
                          </p>
                        </div>
                        <FormControl>
                          <Switch
                            checked={field.value === "published"}
                            onCheckedChange={(checked) =>
                              field.onChange(checked ? "published" : "draft")
                            }
                            data-testid="switch-publish-chapter"
                          />
                        </FormControl>
                      </FormItem>
                    )}
                  />

                  <div className="flex flex-col sm:flex-row items-center gap-4 pt-4">
                    <Button
                      type="submit"
                      disabled={isSubmitting}
                      className="w-full sm:w-auto sm:flex-1"
                      data-testid="button-save-chapter"
                    >
                      {isSubmitting ? (
                        <>
                          <Loader2 className="ml-2 h-4 w-4 animate-spin" />
                          جاري الحفظ...
                        </>
                      ) : (
                        <>
                          <Save className="ml-2 h-4 w-4" />
                          {isEditing ? "تحديث الفصل" : "حفظ الفصل"}
                        </>
                      )}
                    </Button>

                    {isEditing && existingChapter && (
                      <Button type="button" variant="outline" asChild className="w-full sm:w-auto">
                        <Link href={`/book/${bookId}/chapter/${chapterId}`}>
                          <Eye className="ml-2 h-4 w-4" />
                          معاينة
                        </Link>
                      </Button>
                    )}

                    <Button
                      type="button"
                      variant="outline"
                      asChild
                      className="w-full sm:w-auto"
                    >
                      <Link href={`/dashboard/book/${bookId}/chapters`}>إلغاء</Link>
                    </Button>
                  </div>
                </form>
              </Form>
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  );
}
