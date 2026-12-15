type BadgeStyle = { label: string; bg: string; text: string; border: string };

const STOCK: Record<string, BadgeStyle & { dot: string }> = {
  IN_STOCK: {
    label: "In Stock",
    bg: "bg-basil/15",
    text: "text-basil",
    border: "border-basil/40",
    dot: "bg-basil",
  },
  LOW_STOCK: {
    label: "Low Stock",
    bg: "bg-cheese/25",
    text: "text-charred",
    border: "border-cheese",
    dot: "bg-ember",
  },
  OUT_OF_STOCK: {
    label: "Out of Stock",
    bg: "bg-rust/15",
    text: "text-rust",
    border: "border-rust/40",
    dot: "bg-rust",
  },
};

const ORDER: Record<string, BadgeStyle & { pulse: boolean }> = {
  PENDING_PAYMENT: {
    label: "Awaiting Payment",
    bg: "bg-cheese/25",
    text: "text-charred",
    border: "border-cheese",
    pulse: false,
  },
  PLACED: {
    label: "Order Received",
    bg: "bg-espresso/15",
    text: "text-charred",
    border: "border-espresso/40",
    pulse: true,
  },
  PREPARING: {
    label: "In Kitchen",
    bg: "bg-cheese/35",
    text: "text-charred",
    border: "border-cheese",
    pulse: true,
  },
  BAKING: {
    label: "In 878°F Oven",
    bg: "bg-ember/20",
    text: "text-ember",
    border: "border-ember/50",
    pulse: true,
  },
  OUT_FOR_DELIVERY: {
    label: "Sent to Delivery",
    bg: "bg-ember",
    text: "text-on-primary",
    border: "border-ember",
    pulse: true,
  },
  DELIVERED: {
    label: "Delivered",
    bg: "bg-basil",
    text: "text-on-success",
    border: "border-basil",
    pulse: false,
  },
  CANCELLED: {
    label: "Cancelled",
    bg: "bg-rust",
    text: "text-on-error",
    border: "border-rust",
    pulse: false,
  },
};

/** Original `En`: order-status (or stock-level) pill. */
export default function StatusBadge({ status, type = "order" }: { status: string; type?: "order" | "stock" }) {
  if (type === "stock") {
    const l = STOCK[status] || {
      label: status,
      bg: "bg-surface-container",
      text: "text-charred",
      border: "border-espresso/30",
      dot: "bg-espresso",
    };
    return (
      <span
        className={`inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-label-sm font-label border whitespace-nowrap ${l.bg} ${l.text} ${l.border}`}
      >
        <span className={`w-1.5 h-1.5 rounded-full ${l.dot}`} aria-hidden="true" />
        <span>{l.label}</span>
      </span>
    );
  }
  const i = ORDER[status] || {
    label: status,
    bg: "bg-surface-container",
    text: "text-charred",
    border: "border-espresso/30",
    pulse: false,
  };
  return (
    <span
      className={`inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-label-sm font-label border whitespace-nowrap ${i.bg} ${i.text} ${i.border}`}
    >
      {i.pulse && <span className="w-1.5 h-1.5 rounded-full bg-current animate-ping" aria-hidden="true" />}
      <span>{i.label}</span>
    </span>
  );
}
