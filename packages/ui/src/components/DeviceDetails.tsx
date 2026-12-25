import type { FC } from "react";
import { isRootDisk, isHostDiskDevice, isTmpfsDisk } from "util/devices";
import { humanFileSize } from "util/helpers";
import type { FormDevice } from "types/formDevice";
import type { LxdDeviceValue, LxdDiskDevice } from "types/device";
import type { LxdInstanceState } from "types/instance";
import ResourceLink from "components/ResourceLink";
import StoragePoolRichChip from "pages/storage/StoragePoolRichChip";
import { ROOT_PATH } from "util/rootPath";

interface Props {
  device: LxdDeviceValue;
  deviceName?: string;
  project: string;
  location?: string;
  instanceState?: LxdInstanceState;
}

const DeviceDetails: FC<Props> = ({
  device,
  deviceName,
  project,
  location,
  instanceState,
}) => {
  if (device.type === "disk") {
    const counters = deviceName
      ? instanceState?.disk?.[deviceName]?.counters
      : undefined;
    const countersLine = counters ? (
      <div className="u-text--muted">
        Read: {humanFileSize(counters.bytes_read)} (
        {counters.reads_completed.toLocaleString()} ops) · Written:{" "}
        {humanFileSize(counters.bytes_written)} (
        {counters.writes_completed.toLocaleString()} ops)
      </div>
    ) : null;

    if (isRootDisk(device as FormDevice)) {
      return (
        <>
          <div>
            Pool{" "}
            <StoragePoolRichChip
              poolName={device.pool ?? ""}
              projectName={project}
              location={location}
            />
          </div>
          {countersLine}
        </>
      );
    }

    if (isHostDiskDevice(device)) {
      return (
        <>
          <div>{device.source}</div>
          {countersLine}
        </>
      );
    }

    if (isTmpfsDisk(device)) {
      const disk = device as LxdDiskDevice;
      const kind = disk.source === "tmpfs-overlay:" ? "tmpfs overlay" : "tmpfs";
      return (
        <>
          Memory ({kind}
          {disk.size ? `, ${disk.size}` : ""}) at {disk.path}
        </>
      );
    }

    return (
      <>
        <div>
          Volume{" "}
          <ResourceLink
            type="volume"
            value={device.source as string}
            to={`${ROOT_PATH}/ui/project/${encodeURIComponent(project)}/storage/pool/${encodeURIComponent(device.pool ?? "")}/volumes/custom/${encodeURIComponent(device.source ?? "")}`}
          />{" "}
          on pool{" "}
          <StoragePoolRichChip
            poolName={device.pool ?? ""}
            projectName={project}
            location={location}
          />
        </div>
        {countersLine}
      </>
    );
  }

  if (device.type === "tpm") {
    const keys = deviceName
      ? instanceState?.tpm?.[deviceName]?.endorsement_keys
      : undefined;
    if (keys && keys.length > 0) {
      return (
        <>
          {keys.map((key) => (
            <div key={`${key.type}-${key.size}-${key.fingerprint}`}>
              {key.type.toUpperCase()} {key.size}:{" "}
              <code title={key.fingerprint}>
                {key.fingerprint.slice(0, 16)}…
              </code>
            </div>
          ))}
        </>
      );
    }
    return device.path || "-";
  }

  if (device.type === "gpu") {
    const gpuIdentifier = (() => {
      if (device.pci) {
        return `PCI  ${device.pci}`;
      }
      if (device.id) {
        return `ID ${device.id}`;
      }
      return [
        device.vendorid ? `Vendor ${device.vendorid}` : "",
        device.productid ? `Product ${device.productid}` : "",
      ]
        .filter(Boolean)
        .join(", ");
    })();

    return (
      <span title={gpuIdentifier} className="u-truncate">
        {gpuIdentifier || "-"}
      </span>
    );
  }

  if (device.type === "proxy") {
    return (
      <>
        <div title={device.listen} className="u-truncate">
          Listen: {device.listen}
        </div>
        <div title={device.connect} className="u-truncate">
          Connect: {device.connect}
        </div>
      </>
    );
  }
  return "-";
};

export default DeviceDetails;
