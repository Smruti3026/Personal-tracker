export default function EmptyState({ title, description, action }) {
  return (
    <div className="soft-card rounded-3xl px-6 py-12 text-center">
      <h3 className="font-serif text-lg text-ink mb-1">{title}</h3>
      {description && (
        <p className="text-sm text-muted max-w-sm mx-auto">{description}</p>
      )}
      {action && <div className="mt-4">{action}</div>}
    </div>
  );
}
