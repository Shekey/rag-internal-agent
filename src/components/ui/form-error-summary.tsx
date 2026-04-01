interface FormErrorSummaryProps {
  messages: string[]
  label: string
}

export default function FormErrorSummary({ messages, label }: FormErrorSummaryProps) {
  if (messages.length === 0) return null

  return (
    <div
      className="rounded-md border border-error/50 bg-error/5 px-3 py-2 text-sm text-error"
      role="alert"
      aria-live="polite"
    >
      <p className="font-medium">{label}</p>
      <ul className="mt-1 list-inside list-disc space-y-0.5">
        {messages.map((msg, i) => (
          <li key={i}>{msg}</li>
        ))}
      </ul>
    </div>
  )
}
