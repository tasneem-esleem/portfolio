"use client";

/** Delete is permanent, so it asks first. */
export function ConfirmDelete({ id, action }: { id: string; action: (formData: FormData) => Promise<void> }) {
  return (
    <form
      action={action}
      onSubmit={(e) => {
        if (!window.confirm("Delete this message permanently?")) e.preventDefault();
      }}
    >
      <input type="hidden" name="id" value={id} />
      <button type="submit" className="rounded-xl px-4 py-2.5 text-sm font-semibold text-[#b3261e] hover:bg-[#b3261e]/10">
        Delete
      </button>
    </form>
  );
}
