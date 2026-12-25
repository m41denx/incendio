export interface UploadInstanceBackupFileFormValues {
  instanceFile: File | null;
  name: string;
  pool: string;
  copy?: boolean;
}
