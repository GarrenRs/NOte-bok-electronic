import { Switch, Route } from "wouter";
import { queryClient } from "./lib/queryClient";
import { QueryClientProvider } from "@tanstack/react-query";
import { Toaster } from "@/components/ui/toaster";
import { TooltipProvider } from "@/components/ui/tooltip";
import NotFound from "@/pages/not-found";
import Home from "@/pages/Home";
import BookDetail from "@/pages/BookDetail";
import ChapterViewer from "@/pages/ChapterViewer";
import Login from "@/pages/Login";
import Register from "@/pages/Register";
import Dashboard from "@/pages/Dashboard";
import BookCreate from "@/pages/BookCreate";
import ChaptersList from "@/pages/ChaptersList";
import ChapterEditor from "@/pages/ChapterEditor";

function Router() {
  return (
    <Switch>
      <Route path="/" component={Home} />
      <Route path="/book/:id" component={BookDetail} />
      <Route path="/book/:bookId/chapter/:chapterId" component={ChapterViewer} />
      <Route path="/login" component={Login} />
      <Route path="/register" component={Register} />
      <Route path="/dashboard" component={Dashboard} />
      <Route path="/dashboard/book/create" component={BookCreate} />
      <Route path="/dashboard/book/:id/edit" component={BookCreate} />
      <Route path="/dashboard/book/:id/chapters" component={ChaptersList} />
      <Route path="/dashboard/book/:bookId/chapter/create" component={ChapterEditor} />
      <Route path="/dashboard/book/:bookId/chapter/:chapterId/edit" component={ChapterEditor} />
      <Route component={NotFound} />
    </Switch>
  );
}

function App() {
  return (
    <QueryClientProvider client={queryClient}>
      <TooltipProvider>
        <Toaster />
        <Router />
      </TooltipProvider>
    </QueryClientProvider>
  );
}

export default App;
