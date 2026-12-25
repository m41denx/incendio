export interface UploadVolumeBackupFileFormValues {
  sourceType: "file" | "url";
  volumeFile: File | null;
  backupUrl: string;
  name: string;
  pool: string;
  clusterMember: string;
}
