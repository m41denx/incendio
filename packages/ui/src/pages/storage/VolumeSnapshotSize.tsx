import type { FC } from "react";
import { useQuery } from "@tanstack/react-query";
import { fetchStorageVolumeSnapshotState } from "api/volume-snapshots";
import type { LxdStorageVolume } from "types/storage";
import { queryKeys } from "util/queryKeys";
import { humanFileSize } from "util/helpers";

interface Props {
  volume: LxdStorageVolume;
  snapshotName: string;
}

const VolumeSnapshotSize: FC<Props> = ({ volume, snapshotName }) => {
  const { data: state, isLoading } = useQuery({
    queryKey: [
      queryKeys.storage,
      queryKeys.snapshots,
      volume.pool,
      volume.project,
      volume.type,
      volume.name,
      volume.location,
      snapshotName,
      "state",
    ],
    queryFn: async () => fetchStorageVolumeSnapshotState(volume, snapshotName),
  });

  if (isLoading) {
    return <>-</>;
  }

  const bytes = state?.usage?.used || state?.usage?.total;
  if (!bytes || bytes <= 0) {
    return <>-</>;
  }

  return <>{humanFileSize(bytes)}</>;
};

export default VolumeSnapshotSize;
