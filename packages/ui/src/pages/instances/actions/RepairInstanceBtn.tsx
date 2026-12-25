import { useState, type FC } from "react";
import {
  ActionButton,
  Button,
  Modal,
  Select,
  usePortal,
  useToastNotification,
} from "@canonical/react-components";
import { useQueryClient } from "@tanstack/react-query";
import type { LxdInstance } from "types/instance";
import { repairInstance, type InstanceRepairAction } from "api/instances";
import { useEventQueue } from "context/eventQueue";
import { useSupportedFeatures } from "context/useSupportedFeatures";
import { useInstanceEntitlements } from "util/entitlements/instances";
import { queryKeys } from "util/queryKeys";
import { InstanceRichChip } from "pages/instances/InstanceRichChip";
import DsIcon from "components/DsIcon";

interface Props {
  instance: LxdInstance;
  classname?: string;
  onClose?: () => void;
}

const RepairInstanceBtn: FC<Props> = ({ instance, classname, onClose }) => {
  const { openPortal, closePortal, isOpen, Portal } = usePortal();
  const { hasInstancesDebugRepairDiscardBitmaps } = useSupportedFeatures();
  const { canEditInstance } = useInstanceEntitlements();
  const eventQueue = useEventQueue();
  const toastNotify = useToastNotification();
  const queryClient = useQueryClient();
  const [action, setAction] = useState<InstanceRepairAction>(
    hasInstancesDebugRepairDiscardBitmaps
      ? "discard-bitmaps"
      : "rebuild-config-volume",
  );
  const [isLoading, setLoading] = useState(false);

  if (
    instance.type !== "virtual-machine" ||
    !hasInstancesDebugRepairDiscardBitmaps
  ) {
    return null;
  }

  const isStopped = instance.status === "Stopped";
  const disabledReason = !canEditInstance(instance)
    ? "You do not have permission to edit this instance"
    : !isStopped
      ? "Stop the virtual machine before running a repair action"
      : undefined;

  const options: { label: string; value: InstanceRepairAction }[] = [
    {
      label: "Discard dirty bitmaps (discard-bitmaps)",
      value: "discard-bitmaps",
    },
    {
      label: "Rebuild config volume (rebuild-config-volume)",
      value: "rebuild-config-volume",
    },
    {
      label: "Rebuild NVRAM (rebuild-nvram)",
      value: "rebuild-nvram",
    },
  ];

  const handleRepair = () => {
    setLoading(true);
    const chip = (
      <InstanceRichChip
        instanceName={instance.name}
        projectName={instance.project}
      />
    );
    repairInstance(instance, action)
      .then((operation) => {
        const done = () => {
          toastNotify.success(
            <>
              Repair action <code>{action}</code> completed for {chip}.
            </>,
          );
          queryClient.invalidateQueries({
            queryKey: [queryKeys.instances, instance.name, instance.project],
          });
          setLoading(false);
          closePortal();
        };
        if (operation?.metadata?.id) {
          eventQueue.set(operation.metadata.id, done, (msg) => {
            toastNotify.failure(
              `Repair action ${action} failed for ${instance.name}`,
              new Error(msg),
              chip,
            );
            setLoading(false);
          });
        } else {
          done();
        }
      })
      .catch((e: unknown) => {
        toastNotify.failure(
          `Repair action ${action} failed for ${instance.name}`,
          e,
          chip,
        );
        setLoading(false);
      });
  };

  return (
    <>
      {isOpen && (
        <Portal>
          <Modal
            close={closePortal}
            title={`Repair VM ${instance.name}`}
            buttonRow={
              <>
                <Button
                  appearance="base"
                  className="u-no-margin--bottom"
                  onClick={closePortal}
                  type="button"
                >
                  Cancel
                </Button>
                <ActionButton
                  appearance="positive"
                  className="u-no-margin--bottom"
                  loading={isLoading}
                  disabled={isLoading || !!disabledReason}
                  onClick={handleRepair}
                >
                  Run repair
                </ActionButton>
              </>
            }
          >
            <Select
              id="vm-repair-action"
              label="Repair action"
              value={action}
              options={options}
              onChange={(e) => {
                setAction(e.target.value as InstanceRepairAction);
              }}
              help={
                action === "discard-bitmaps"
                  ? "Drops saved QEMU dirty bitmaps that can prevent startup; the next incremental backup will run as a full backup."
                  : action === "rebuild-nvram"
                    ? "Re-initializes the VM's UEFI NVRAM variables."
                    : "Rebuilds the VM's internal configuration volume."
              }
            />
          </Modal>
        </Portal>
      )}
      <Button
        appearance="default"
        className={classname}
        disabled={!!disabledReason}
        title={disabledReason ?? "Repair virtual machine"}
        onClick={(e) => {
          openPortal(e);
          onClose?.();
        }}
        hasIcon
      >
        <DsIcon icon="settings" />
        <span>Repair</span>
      </Button>
    </>
  );
};

export default RepairInstanceBtn;
