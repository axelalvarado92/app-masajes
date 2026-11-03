import { Search } from "lucide-react";

export default function EmptyState({ text }) {
  return <div className="empty-state"><Search size={19} /><span>{text}</span></div>;
}
