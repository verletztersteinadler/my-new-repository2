import { useEffect, useState } from "react";
import * as Dialog from "@radix-ui/react-dialog";
import { useRouter } from "@tanstack/react-router";
import { LeadForm } from "@/components/lead-form";

export function PickBar() {
  const [open, setOpen] = useState(false);
  const router = useRouter();

  useEffect(() => router.subscribe("onResolved", () => setOpen(false)), [router]);

  return (
    <>
      <button
        type="button"
        className="fixed inset-x-0 bottom-0 z-40 flex min-h-16 w-full items-center justify-center border-t border-white/20 bg-accent px-4 pt-3 pb-[calc(0.75rem+env(safe-area-inset-bottom))] text-base font-extrabold text-on-accent shadow-[0_-8px_24px_rgba(0,0,0,.16)] hover:bg-accent-hover sm:inset-x-auto sm:right-4 sm:bottom-4 sm:min-h-12 sm:w-auto sm:rounded-2xl sm:border-0 sm:px-6 sm:py-3 sm:shadow-lg"
        onClick={() => setOpen(true)}
      >
        Обсудить задачу с инженером
      </button>
      <Dialog.Root open={open} onOpenChange={setOpen}>
        <Dialog.Portal>
          <Dialog.Overlay className="fixed inset-0 z-40 bg-black/70" />
          <Dialog.Content className="fixed inset-x-3 top-8 z-50 mx-auto max-h-[85dvh] max-w-lg overflow-y-auto rounded-3xl border border-line bg-surface p-5 shadow-xl">
            <Dialog.Title className="font-display text-3xl leading-none font-extrabold tracking-[-0.04em]">
              Получить готовое решение
            </Dialog.Title>
            <Dialog.Description className="mt-2 text-sm text-muted">
              Оператор справочника разберёт задачу по открытым данным. Это инженерная консультация, не заказ и не покупка.
            </Dialog.Description>
            <div className="mt-4">
              <LeadForm
                context={{ intent: "request" }}
                initialComment="Запрос готового решения."
                submitLabel="Получить готовое решение"
              />
            </div>
            <Dialog.Close className="mt-3 text-sm text-muted underline">
              Закрыть
            </Dialog.Close>
          </Dialog.Content>
        </Dialog.Portal>
      </Dialog.Root>
    </>
  );
}
