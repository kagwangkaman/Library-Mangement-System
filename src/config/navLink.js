import { Home, Library, BookMarked, CreditCard, User, Settings } from "lucide-react";

export const memberLinks = [
  { label: "Dashboard", to: "/member", Icon: Home, end: true },
  { label: "Browse Books", to: "/member/books", Icon: Library },
  { label: "My Borrowings", to: "/member/borrowings", Icon: BookMarked },
  { label: "Fines & Payments", to: "/member/fines", Icon: CreditCard },
  { label: "My Profile", to: "/member/profile", Icon: User },
  { label: "Settings", to: "/member/settings", Icon: Settings },
];