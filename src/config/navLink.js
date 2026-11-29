import { Home, Library, BookMarked, User } from "lucide-react";

export const memberLinks = [
  { label: "Dashboard", to: "/member", Icon: Home, end: true },
  { label: "Browse Books", to: "/member/books", Icon: Library },
  { label: "My Borrowed Books", to: "/member/loans", Icon: BookMarked },
  { label: "My Profile", to: "/member/profile", Icon: User },
];