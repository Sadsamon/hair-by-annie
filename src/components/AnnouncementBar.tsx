type Props = { text: string };

export default function AnnouncementBar({ text }: Props) {
  return (
    <div className="bg-champagne px-4 py-2 text-center text-xs font-medium tracking-wide text-espresso sm:text-sm">
      {text}
    </div>
  );
}
