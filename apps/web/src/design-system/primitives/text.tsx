import type { HTMLAttributes } from "react";

const tags = {
  heading: "h1",
  body: "p",
} as const;

type TextProps = HTMLAttributes<HTMLElement> & {
  variant: keyof typeof tags;
};

export function Text({ variant, ...props }: TextProps) {
  const Tag = tags[variant];
  return <Tag {...props} />;
}
