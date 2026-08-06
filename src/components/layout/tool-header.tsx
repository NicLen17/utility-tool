type ToolHeaderProps = {
  title: string;
  description: string;
};

export function ToolHeader({ title, description }: ToolHeaderProps) {
  return (
    <div className="mb-6">
      <h1 className="text-2xl font-semibold tracking-tight">{title}</h1>
      <p className="mt-1 text-sm text-muted-foreground">{description}</p>
    </div>
  );
}
