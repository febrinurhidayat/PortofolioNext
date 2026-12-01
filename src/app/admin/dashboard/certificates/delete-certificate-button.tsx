
"use client";

import { useTransition } from "react";
import { toast } from "sonner";
import { deleteCertificate } from "@/app/admin/actions";

import { Button } from "@/components/ui/button";
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
  AlertDialogTrigger,
} from "@/components/ui/alert-dialog";
import { Loader2, Trash2 } from "lucide-react";

type Props = {
  certificateId: string;
  certificateTitle: string;
};

export function DeleteCertificateButton({
  certificateId,
  certificateTitle,
}: Props) {
  const [isPending, startTransition] = useTransition();

  function handleDelete() {
    startTransition(async () => {
      const result = await deleteCertificate(certificateId);

      if (!result.success) {
        toast.error(result.message);
        return;
      }

      toast.success(result.message);
      window.location.reload();
    });
  }

  return (
    <AlertDialog>
      <AlertDialogTrigger
        render={
          <Button
            type="button"
            variant="destructive"
            size="icon"
            disabled={isPending}
          >
            <Trash2 className="size-4" />
          </Button>
        }
      />

      <AlertDialogContent>
        <AlertDialogHeader>
          <AlertDialogTitle>Hapus sertifikat?</AlertDialogTitle>
          <AlertDialogDescription>
            Sertifikat <strong>{certificateTitle}</strong> akan dihapus
            secara permanen. Data skill terkait juga akan terhapus.
            Tindakan ini tidak dapat dibatalkan.
          </AlertDialogDescription>
        </AlertDialogHeader>

        <AlertDialogFooter>
          <AlertDialogCancel disabled={isPending}>
            Batal
          </AlertDialogCancel>

          <AlertDialogAction
            onClick={handleDelete}
            disabled={isPending}
          >
            {isPending && (
              <Loader2 className="mr-2 size-4 animate-spin" />
            )}
            Hapus Sertifikat
          </AlertDialogAction>
        </AlertDialogFooter>
      </AlertDialogContent>
    </AlertDialog>
  );
}
