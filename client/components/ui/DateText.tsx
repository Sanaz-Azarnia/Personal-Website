import { formatDate } from "@/lib/formatDate";

export function DateText({ value }: { value: string | Date }) {
  return (
    <span 
      dir="ltr" 
      className="inline-block"
      style={{ direction: 'ltr', unicodeBidi: 'embed' }}
    >
      {formatDate(value)}
    </span>
  );
}