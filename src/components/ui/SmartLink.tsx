import type { ComponentProps, ReactNode } from "react";
import { Link } from "@/i18n/navigation";
import { isInternalPath } from "@/lib/cms/helpers";

type SmartLinkProps = Omit<ComponentProps<"a">, "href"> & {
  href: string;
  children: ReactNode;
};

/**
 * Renders a CMS link: relative paths (`/contact`, `/#services`) go through the
 * localized router, `#anchor` / `mailto:` / `tel:` stay plain anchors, and
 * full http(s) URLs open in a new tab.
 */
export function SmartLink({ href, children, ...rest }: SmartLinkProps) {
  if (isInternalPath(href)) {
    return (
      <Link href={href} {...rest}>
        {children}
      </Link>
    );
  }
  const external = /^https?:\/\//i.test(href);
  return (
    <a
      href={href}
      {...(external ? { target: "_blank", rel: "noopener noreferrer" } : {})}
      {...rest}
    >
      {children}
    </a>
  );
}
