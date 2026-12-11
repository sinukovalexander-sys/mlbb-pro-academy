import type { CoachBeat } from "@/data/types";
import { cn } from "@/lib/utils";

interface Props {
  beat: CoachBeat;
  title?: string;
  className?: string;
}

export function CoachPanel({ beat, title = "Жёсткий коуч", className }: Props) {
  return (
    <section
      className={cn(
        "glass-card space-y-3 border-amber-500/20 p-4",
        className,
      )}
    >
      <h3 className="text-xs font-bold uppercase tracking-[0.2em] text-amber-400">
        {title}
      </h3>
      <div className="space-y-3 text-sm leading-relaxed">
        <Block label="Сейчас обязан" tone="gold" text={beat.must} />
        <Block label="Миникарта" tone="blue" text={beat.minimap} />
        <Block label="Почему" tone="slate" text={beat.why} />
        <Block label="Ошибка = смерть / стил" tone="red" text={beat.mistake} />
      </div>
    </section>
  );
}

function Block({
  label,
  text,
  tone,
}: {
  label: string;
  text: string;
  tone: "gold" | "blue" | "slate" | "red";
}) {
  const colors = {
    gold: "text-amber-300",
    blue: "text-blue-300",
    slate: "text-slate-300",
    red: "text-rose-300",
  };
  return (
    <div>
      <p className={cn("mb-0.5 text-[11px] font-bold uppercase tracking-wider", colors[tone])}>
        {label}
      </p>
      <p className="text-slate-200">{text}</p>
    </div>
  );
}
