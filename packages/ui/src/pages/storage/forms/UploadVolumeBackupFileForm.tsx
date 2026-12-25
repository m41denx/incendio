import {
  ActionButton,
  Button,
  Form,
  Input,
  RadioInput,
  useNotify,
  useToastNotification,
} from "@canonical/react-components";
import { useCurrentProject } from "context/useCurrentProject";
import StoragePoolSelector from "pages/storage/StoragePoolSelector";
import { useCallback, useState, type ChangeEvent, type FC } from "react";
import { fileToSanitisedName } from "util/helpers";
import { ROOT_PATH } from "util/rootPath";
import type { LxdStorageVolume } from "types/storage";
import type { UploadState } from "types/upload";
import { useEventQueue } from "context/eventQueue";
import { useQueryClient } from "@tanstack/react-query";
import { useNavigate } from "react-router-dom";
import { queryKeys } from "util/queryKeys";
import { useFormik } from "formik";
import type { AxiosError } from "axios";
import type { LxdSyncResponse } from "types/apiResponse";
import * as Yup from "yup";
import classnames from "classnames";
import ResourceLink from "components/ResourceLink";
import ResourceLabel from "components/ResourceLabel";
import { importVolumeFromUrl, uploadVolume } from "api/storage-volumes";
import {
  getVolumeDetailUrl,
  testDuplicateStorageVolumeName,
} from "util/storageVolume";
import ClusterMemberSelector from "pages/cluster/ClusterMemberSelector";
import { useStoragePools } from "context/useStoragePools";
import { isClusterLocalDriver } from "util/storagePool";
import { useClusterMembers } from "context/useClusterMembers";
import { useSupportedFeatures } from "context/useSupportedFeatures";

import type { UploadVolumeBackupFileFormValues } from "types/forms/uploadVolumeBackupFile";
interface Props {
  close: () => void;
  uploadState: UploadState | null;
  setUploadState: (state: UploadState | null) => void;
  defaultVolumeName?: string;
}

const UploadVolumeBackupFileForm: FC<Props> = ({
  close,
  uploadState,
  setUploadState,
  defaultVolumeName,
}) => {
  const { project, isLoading } = useCurrentProject();
  const { hasStorageVolumeBackupImport } = useSupportedFeatures();
  const eventQueue = useEventQueue();
  const toastNotify = useToastNotification();
  const notify = useNotify();
  const queryClient = useQueryClient();
  const navigate = useNavigate();
  const [uploadAbort, setUploadAbort] = useState<AbortController | null>(null);
  const volumeNameAbort = useState<AbortController | null>(null);
  const { data: pools = [] } = useStoragePools(true, project?.name);
  const { data: clusterMembers = [] } = useClusterMembers();

  const handleSuccess = (
    volumeName: string,
    location: string,
    pool: string,
  ) => {
    const volumeDetailURL = getVolumeDetailUrl({
      location: location,
      name: volumeName,
      pool: pool,
      project: project?.name,
      type: "custom",
    } as LxdStorageVolume);

    const message = (
      <>
        Created volume{" "}
        <ResourceLink type="volume" value={volumeName} to={volumeDetailURL} />.
      </>
    );

    const actions = [
      {
        label: "Configure",
        onClick: async () => navigate(`${volumeDetailURL}/configuration`),
      },
    ];

    toastNotify.success(message, actions);
  };

  const handleFailure = (msg: string) => {
    toastNotify.failure("Volume creation failed.", new Error(msg));
  };

  const handleFinish = () => {
    queryClient.invalidateQueries({
      predicate: (query) => {
        return query.queryKey[0] === queryKeys.volumes;
      },
    });
  };

  const handleUpload = (values: UploadVolumeBackupFileFormValues) => {
    const targetClusterMember = isCMSDriver ? values.clusterMember : "";

    if (values.sourceType === "url") {
      importVolumeFromUrl(
        values.backupUrl.trim(),
        values.name,
        project?.name ?? "",
        values.pool,
        targetClusterMember,
      )
        .then((operation) => {
          toastNotify.info(
            <>
              Started importing volume{" "}
              <ResourceLabel bold type="volume" value={values.name} /> from URL.
            </>,
          );

          eventQueue.set(
            operation.metadata.id,
            () => {
              handleSuccess(values.name, values.clusterMember, values.pool);
            },
            handleFailure,
            handleFinish,
          );

          handleCloseModal();
          navigate(
            `${ROOT_PATH}/ui/project/${encodeURIComponent(project?.name ?? "")}/storage/volumes`,
          );
        })
        .catch((e: unknown) => {
          notify.failure("Volume import failed", e);
          formik.setSubmitting(false);
        });
      return;
    }

    const uploadController = new AbortController();
    setUploadAbort(uploadController);

    uploadVolume(
      values.volumeFile,
      values.name,
      project?.name ?? "",
      values.pool,
      setUploadState,
      uploadController,
      targetClusterMember,
    )
      .then((operation) => {
        toastNotify.info(
          <>
            Upload completed. Now creating volume{" "}
            <ResourceLabel bold type="volume" value={values.name} />.
          </>,
        );

        eventQueue.set(
          operation.metadata.id,
          () => {
            handleSuccess(values.name, values.clusterMember, values.pool);
          },
          handleFailure,
          handleFinish,
        );

        handleCloseModal();
        navigate(
          `${ROOT_PATH}/ui/project/${encodeURIComponent(project?.name ?? "")}/storage/volumes`,
        );
      })
      .catch((e: AxiosError<LxdSyncResponse<null>>) => {
        const error = new Error(e.response?.data.error);
        notify.failure("Volume upload failed", error);
        formik.setSubmitting(false);
        setUploadState(null);
      });
  };

  const formik = useFormik<UploadVolumeBackupFileFormValues>({
    initialValues: {
      sourceType: "file",
      name: defaultVolumeName || "",
      pool: "", // will be set by StoragePoolSelector
      volumeFile: null,
      backupUrl: "",
      clusterMember: clusterMembers?.[0]?.server_name ?? "",
    },
    validateOnMount: true,
    enableReinitialize: true,
    validationSchema: Yup.object().shape({
      name: Yup.string()
        .test(
          ...testDuplicateStorageVolumeName(
            project?.name || "",
            "custom",
            volumeNameAbort,
          ),
        )
        .when("sourceType", {
          is: "url",
          then: (schema) => schema.required("Volume name is required"),
          otherwise: (schema) => schema.optional(),
        }),
      backupUrl: Yup.string().when("sourceType", {
        is: "url",
        then: (schema) =>
          schema
            .url("Please enter a valid HTTP or HTTPS URL")
            .required("Backup URL is required"),
        otherwise: (schema) => schema.optional(),
      }),
    }),
    onSubmit: handleUpload,
  });

  const pool = pools.find((pool) => pool.name === formik.values.pool);
  const isCMSDriver = isClusterLocalDriver(pool?.driver || "");

  const handleCloseModal = useCallback(() => {
    uploadAbort?.abort();
    setUploadState(null);
    setUploadAbort(null);
    formik.resetForm();
    close();
    notify.clear();
  }, [uploadAbort, formik.resetForm, close, notify]);

  const changeFile = async (e: ChangeEvent<HTMLInputElement>) => {
    const { onChange } = formik.getFieldProps("volumeFile");
    onChange(e);

    if (e.currentTarget.files) {
      const file = e.currentTarget.files[0];
      await formik.setFieldValue("volumeFile", file);

      if (!defaultVolumeName) {
        const volumeName = fileToSanitisedName(file.name, "-import");
        await formik.setFieldValue("name", volumeName);

        // validate volume name
        await formik.validateField("name");
        void formik.setFieldTouched("name", true, true);
        if (!formik.errors.name) {
          formik.setFieldError("name", undefined);
        }
      }
    }
  };

  const isUrlSource = formik.values.sourceType === "url";
  const hasSource = isUrlSource
    ? formik.values.backupUrl.trim().length > 0
    : !!formik.values.volumeFile;
  const noSourceSelectedMessage = !hasSource
    ? isUrlSource
      ? "Please enter a backup URL before adding custom configuration."
      : "Please select a file before adding custom configuration."
    : "";

  return (
    <>
      <Form
        onSubmit={formik.handleSubmit}
        className={classnames({ "u-hide": uploadState })}
      >
        {hasStorageVolumeBackupImport && (
          <div className="u-flex u-gap--medium u-sv1">
            <RadioInput
              id="volume-source-file"
              name="sourceType"
              label="Local file"
              checked={!isUrlSource}
              onChange={() => {
                void formik.setFieldValue("sourceType", "file");
              }}
            />
            <RadioInput
              id="volume-source-url"
              name="sourceType"
              label="Remote URL"
              checked={isUrlSource}
              onChange={() => {
                void formik.setFieldValue("sourceType", "url");
              }}
            />
          </div>
        )}
        {isUrlSource ? (
          <Input
            {...formik.getFieldProps("backupUrl")}
            id="backup-url"
            type="url"
            label="Backup archive URL"
            placeholder="https://example.com/backup.tar.gz"
            help="Incus downloads and imports the backup archive directly from this URL."
            error={formik.touched.backupUrl ? formik.errors.backupUrl : null}
          />
        ) : (
          <Input
            id="volume-file"
            name="volumeFile"
            type="file"
            accept=".tar, application/gzip, application/x-bzip, application/x-xz, application/x-lzma, application/x-squashfs, application/x-qcow2, application/zstd"
            label="Incus backup archive (.tar.gz)"
            onChange={(e) => void changeFile(e)}
          />
        )}
        <Input
          {...formik.getFieldProps("name")}
          id="name"
          type="text"
          label="New volume name"
          placeholder="Enter name"
          required={isUrlSource}
          onChange={formik.handleChange}
          error={formik.touched.name ? formik.errors.name : null}
          disabled={!!noSourceSelectedMessage}
          title={noSourceSelectedMessage}
        />
        <StoragePoolSelector
          value={formik.values.pool}
          setValue={(value) => {
            void formik.setFieldValue("pool", value);
          }}
          selectProps={{
            id: "volume-import-pool",
            label: "Storage pool",
            disabled: isLoading || !!noSourceSelectedMessage,
            title: noSourceSelectedMessage,
          }}
        />
        <ClusterMemberSelector
          {...formik.getFieldProps("clusterMember")}
          id="clusterMember"
          label="Target cluster member"
          disabled={!!noSourceSelectedMessage || !isCMSDriver}
          disableReason={
            !isCMSDriver
              ? "The selected pool is not cluster specific"
              : noSourceSelectedMessage
          }
        />
      </Form>
      <footer className="p-modal__footer" id="modal-footer">
        <Button
          appearance="base"
          className="u-no-margin--bottom"
          type="button"
          onClick={handleCloseModal}
        >
          Cancel
        </Button>
        <ActionButton
          appearance="positive"
          className="u-no-margin--bottom"
          loading={formik.isSubmitting || !!uploadState}
          disabled={
            !formik.isValid ||
            formik.isSubmitting ||
            isLoading ||
            !hasSource ||
            (isUrlSource && !formik.values.name.trim())
          }
          onClick={() => void formik.submitForm()}
        >
          {isUrlSource ? "Import and create" : "Upload and create"}
        </ActionButton>
      </footer>
    </>
  );
};

export default UploadVolumeBackupFileForm;
