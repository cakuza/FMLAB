import React from "react";
import { FM27_FLAGS_SVG } from "@/lib/fm27Flags";

export function Fm27Flag({ code }: { code: string }) {
  const inner = FM27_FLAGS_SVG[code] ?? '<rect width="16" height="12" fill="#4b5563"/>';
  return (
    <span className="iw-flag" aria-hidden="true">
      <svg
        viewBox="0 0 16 12"
        xmlns="http://www.w3.org/2000/svg"
        dangerouslySetInnerHTML={{ __html: inner }}
      />
    </span>
  );
}

export function Fm27Stars({
  value,
  size = 13,
  showNum = false
}: {
  value: number;
  size?: number;
  showNum?: boolean;
}) {
  const rawUid = React.useId();
  const uid = rawUid.replace(/[^a-zA-Z0-9_-]/g, "");
  return (
    <span className="iw-stars-inline" aria-label={`${value.toFixed(1)} stars`}>
      {[1, 2, 3, 4, 5].map((i) => {
        const isFull = value >= i;
        const isHalf = !isFull && value >= i - 0.5;
        const gradId = `iwsg_${uid}_${i}`;
        return (
          <svg key={i} width={size} height={size} viewBox="0 0 20 20">
            {isHalf && (
              <defs>
                <linearGradient id={gradId}>
                  <stop offset="50%" stopColor="var(--star-on)" />
                  <stop offset="50%" stopColor="var(--star-off)" />
                </linearGradient>
              </defs>
            )}
            <path
              fill={
                isFull
                  ? "var(--star-on)"
                  : isHalf
                    ? `url(#${gradId})`
                    : "var(--star-off)"
              }
              d="M9.05 2.93c.3-.92 1.6-.92 1.9 0l1.28 3.95a1 1 0 00.95.69h4.16c.97 0 1.37 1.24.59 1.81l-3.37 2.45a1 1 0 00-.36 1.12l1.28 3.95c.3.92-.75 1.69-1.54 1.12l-3.37-2.45a1 1 0 00-1.17 0l-3.37 2.45c-.78.57-1.84-.2-1.54-1.12l1.29-3.95a1 1 0 00-.37-1.12L2.06 9.38c-.78-.57-.38-1.81.59-1.81h4.16a1 1 0 00.95-.69l1.29-3.95z"
            />
          </svg>
        );
      })}
      {showNum && (
        <strong
          className="tabular"
          style={{ marginLeft: 5, fontSize: size >= 14 ? 13.5 : 12.5, lineHeight: 1 }}
        >
          {value.toFixed(1)}
        </strong>
      )}
    </span>
  );
}
