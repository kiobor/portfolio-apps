import { BrowserRouter, Route, Routes } from "react-router-dom";
import { AppShell } from "@/layout/AppShell";
import { CancelPage } from "@/pages/CancelPage";
import { DogPage } from "@/pages/DogPage";
import { HomePage } from "@/pages/HomePage";
import { NotFoundPage } from "@/pages/NotFoundPage";
import { RequestPage } from "@/pages/RequestPage";
import { SearchPage } from "@/pages/SearchPage";
import { SitterPage } from "@/pages/SitterPage";
import { TodayPage } from "@/pages/TodayPage";
import { WalkPage } from "@/pages/WalkPage";
import { WalksPage } from "@/pages/WalksPage";

export function AppRoutes() {
  return (
    <Routes>
      <Route element={<AppShell />}>
        <Route index element={<HomePage />} />
        <Route path="dog" element={<DogPage />} />
        <Route path="search" element={<SearchPage />} />
        <Route path="sitters/:sitterId" element={<SitterPage />} />
        <Route path="request/:sitterId" element={<RequestPage />} />
        <Route path="walks" element={<WalksPage />} />
        <Route path="walks/:id" element={<WalkPage />} />
        <Route path="walks/:id/cancel" element={<CancelPage />} />
        <Route path="sitter" element={<TodayPage />} />
        <Route path="*" element={<NotFoundPage />} />
      </Route>
    </Routes>
  );
}

export function App() {
  return (
    <BrowserRouter>
      <AppRoutes />
    </BrowserRouter>
  );
}
