import { useState, useEffect } from "react";
import { useLocation, Link, useRoute } from "wouter";
import { useQuery, useMutation } from "@tanstack/react-query";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { Navbar } from "@/components/Navbar";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import {
  Form,
  FormControl,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
} from "@/components/ui/form";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Switch } from "@/components/ui/switch";
import { useAuthStore } from "@/lib/store";
import { useToast } from "@/hooks/use-toast";
import { apiRequest, queryClient } from "@/lib/queryClient";
import { insertBookSchema, categories, type InsertBook, type Book } from "@shared/schema";
import { BookOpen, Upload, Loader2, ChevronLeft, Image } from "lucide-react";
import { z } from "zod";

const bookFormSchema = insertBookSchema.omit({ authorId: true }).extend({
  status: z.enum(["draft", "published"]),
});

type BookFormData = z.infer<typeof bookFormSchema>;

export default function BookCreate() {
  const [, params] = useRoute("/dashboard/book/:id/edit");
  const bookId = params?.id;
  const isEditing = !!bookId;

  const [, setLocation] = useLocation();
  const { user, isAuthenticated } = useAuthStore();
  const { toast } = useToast();
  const [isLoading, setIsLoading] = useState(false);
  const [coverPreview, setCoverPreview] = useState<string | null>(null);

  const { data: existingBook, isLoading: isLoadingBook } = useQuery<Book>({
    queryKey: ["/api/books", bookId],
    enabled: isEditing && isAuthenticated,
  });

  useEffect(() => {
    if (!isAuthenticated || !user) {
      setLocation("/login");
    }
  }, [isAuthenticated, user, setLocation]);

  const form = useForm<BookFormData>({
    resolver: zodResolver(bookFormSchema),
    defaultValues: {
      title: "",
      description: "",
      coverImage: "",
      category: categories[0],
      status: "draft",
    },
    values: existingBook
      ? {
          title: existingBook.title,
          description: existingBook.description,
          coverImage: existingBook.coverImage || "",
          category: existingBook.category,
          status: existingBook.status,
        }
      : undefined,
  });

  // Set cover preview when editing
  if (isEditing && existingBook?.coverImage && !coverPreview) {
    setCoverPreview(existingBook.coverImage);
  }

  if (!isAuthenticated || !user) {
    return null;
  }

  const createMutation = useMutation({
    mutationFn: async (data: BookFormData) => {
      const payload = { ...data, authorId: user.id };
      if (isEditing) {
        return await apiRequest("PATCH", `/api/books/${bookId}`, payload);
      }
      return await apiRequest("POST", "/api/books", payload);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/author/books"] });
      queryClient.invalidateQueries({ queryKey: ["/api/books"] });
      toast({
        title: isEditing ? "تم التحديث" : "تم الإنشاء",
        description: isEditing ? "تم تحديث الكتاب بنجاح" : "تم إنشاء الكتاب بنجاح",
      });
      setLocation("/dashboard");
    },
    onError: (error: Error) => {
      toast({
        title: "خطأ",
        description: error.message || "حدث خطأ أثناء حفظ الكتاب",
        variant: "destructive",
      });
    },
  });

  const handleCoverChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      const reader = new FileReader();
      reader.onloadend = () => {
        const result = reader.result as string;
        setCoverPreview(result);
        form.setValue("coverImage", result);
      };
      reader.readAsDataURL(file);
    }
  };

  const onSubmit = async (data: BookFormData) => {
    setIsLoading(true);
    try {
      await createMutation.mutateAsync(data);
    } finally {
      setIsLoading(false);
    }
  };

  if (isEditing && isLoadingBook) {
    return (
      <div className="min-h-screen bg-background">
        <Navbar showSearch={false} />
        <div className="container mx-auto px-4 py-8">
          <div className="max-w-2xl mx-auto">
            <Card>
              <CardContent className="p-8 text-center">
                <Loader2 className="h-8 w-8 animate-spin mx-auto mb-4" />
                <p className="text-muted-foreground">جاري تحميل بيانات الكتاب...</p>
              </CardContent>
            </Card>
          </div>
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
            <Link href="/dashboard" className="hover:text-foreground transition-colors">
              لوحة التحكم
            </Link>
            <ChevronLeft className="h-4 w-4" />
            <span className="text-foreground">
              {isEditing ? "تعديل الكتاب" : "إضافة كتاب جديد"}
            </span>
          </nav>
        </div>
      </div>

      <div className="container mx-auto px-4 py-8">
        <div className="max-w-2xl mx-auto">
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <BookOpen className="h-5 w-5" />
                {isEditing ? "تعديل الكتاب" : "إضافة كتاب جديد"}
              </CardTitle>
            </CardHeader>
            <CardContent>
              <Form {...form}>
                <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-6">
                  {/* Cover Image */}
                  <FormField
                    control={form.control}
                    name="coverImage"
                    render={() => (
                      <FormItem>
                        <FormLabel>صورة الغلاف</FormLabel>
                        <FormControl>
                          <div className="space-y-4">
                            <div
                              className="relative aspect-[2/3] max-w-[200px] rounded-lg border-2 border-dashed border-muted-foreground/25 overflow-hidden cursor-pointer hover:border-primary/50 transition-colors"
                              onClick={() => document.getElementById("cover-upload")?.click()}
                            >
                              {coverPreview ? (
                                <img
                                  src={coverPreview}
                                  alt="Cover preview"
                                  className="w-full h-full object-cover"
                                />
                              ) : (
                                <div className="absolute inset-0 flex flex-col items-center justify-center text-muted-foreground">
                                  <Image className="h-12 w-12 mb-2" />
                                  <p className="text-sm">اختر صورة</p>
                                </div>
                              )}
                            </div>
                            <Input
                              id="cover-upload"
                              type="file"
                              accept="image/*"
                              className="hidden"
                              onChange={handleCoverChange}
                              data-testid="input-cover-upload"
                            />
                            <Button
                              type="button"
                              variant="outline"
                              size="sm"
                              onClick={() => document.getElementById("cover-upload")?.click()}
                            >
                              <Upload className="h-4 w-4 ml-2" />
                              رفع صورة
                            </Button>
                          </div>
                        </FormControl>
                        <FormMessage />
                      </FormItem>
                    )}
                  />

                  {/* Title */}
                  <FormField
                    control={form.control}
                    name="title"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel>عنوان الكتاب</FormLabel>
                        <FormControl>
                          <Input
                            placeholder="أدخل عنوان الكتاب"
                            {...field}
                            data-testid="input-title"
                          />
                        </FormControl>
                        <FormMessage />
                      </FormItem>
                    )}
                  />

                  {/* Description */}
                  <FormField
                    control={form.control}
                    name="description"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel>الوصف</FormLabel>
                        <FormControl>
                          <Textarea
                            placeholder="اكتب وصفاً للكتاب..."
                            className="min-h-[120px] resize-none"
                            {...field}
                            data-testid="input-description"
                          />
                        </FormControl>
                        <FormMessage />
                      </FormItem>
                    )}
                  />

                  {/* Category */}
                  <FormField
                    control={form.control}
                    name="category"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel>التصنيف</FormLabel>
                        <Select onValueChange={field.onChange} value={field.value}>
                          <FormControl>
                            <SelectTrigger data-testid="select-category">
                              <SelectValue placeholder="اختر التصنيف" />
                            </SelectTrigger>
                          </FormControl>
                          <SelectContent>
                            {categories.map((category) => (
                              <SelectItem key={category} value={category}>
                                {category}
                              </SelectItem>
                            ))}
                          </SelectContent>
                        </Select>
                        <FormMessage />
                      </FormItem>
                    )}
                  />

                  {/* Status */}
                  <FormField
                    control={form.control}
                    name="status"
                    render={({ field }) => (
                      <FormItem className="flex items-center justify-between rounded-lg border p-4">
                        <div className="space-y-0.5">
                          <FormLabel className="text-base">نشر الكتاب</FormLabel>
                          <p className="text-sm text-muted-foreground">
                            عند التفعيل، سيظهر الكتاب للقراء في الصفحة الرئيسية
                          </p>
                        </div>
                        <FormControl>
                          <Switch
                            checked={field.value === "published"}
                            onCheckedChange={(checked) =>
                              field.onChange(checked ? "published" : "draft")
                            }
                            data-testid="switch-publish"
                          />
                        </FormControl>
                      </FormItem>
                    )}
                  />

                  {/* Actions */}
                  <div className="flex items-center gap-4 pt-4">
                    <Button
                      type="submit"
                      disabled={isLoading}
                      className="flex-1"
                      data-testid="button-save"
                    >
                      {isLoading ? (
                        <>
                          <Loader2 className="ml-2 h-4 w-4 animate-spin" />
                          جاري الحفظ...
                        </>
                      ) : isEditing ? (
                        "تحديث الكتاب"
                      ) : (
                        "إنشاء الكتاب"
                      )}
                    </Button>
                    <Button type="button" variant="outline" asChild>
                      <Link href="/dashboard">إلغاء</Link>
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
