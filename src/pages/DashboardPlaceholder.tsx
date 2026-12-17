interface DashboardPlaceholderProps {
  title: string;
  description: string;
}

const DashboardPlaceholder = ({
  title,
  description,
}: DashboardPlaceholderProps) => (
  <section className="rounded-xl border border-gray-200 bg-white p-6 shadow-sm">
    <h1 className="text-2xl font-semibold text-gray-900">{title}</h1>
    <p className="mt-2 text-sm text-gray-600">{description}</p>
  </section>
);

export default DashboardPlaceholder;
