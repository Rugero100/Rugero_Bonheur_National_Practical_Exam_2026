export default function Alert({ message, type = "success" }) {
  if (!message) return null;
  const styles =
    type === "error"
      ? "bg-red-50 text-red-700 ring-red-200"
      : "bg-green-50 text-green-700 ring-green-200";
  return (
    <div className={`mb-4 rounded-lg px-4 py-2 text-sm ring-1 ${styles}`}>
      {message}
    </div>
  );
}
