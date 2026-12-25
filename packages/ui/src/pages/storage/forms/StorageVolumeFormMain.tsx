import type { FC } from "react";
import {
  Col,
  Input,
  Label,
  Row,
  Select,
  OutputField,
} from "@canonical/react-components";
import type { FormikProps } from "formik/dist/types";
import type { StorageVolumeFormValues } from "types/forms/storageVolume";
import ConfigurationTable from "components/ConfigurationTable";
import { getConfigurationRow } from "components/ConfigurationRow";
import DiskSizeSelector from "components/forms/DiskSizeSelector";
import { optionTrueFalse } from "util/options";
import StoragePoolSelector from "pages/storage/StoragePoolSelector";
import ScrollableForm from "components/ScrollableForm";
import { ensureEditMode } from "util/editMode";
import { hasMemberLocalVolumes } from "util/hasMemberLocalVolumes";
import type { LxdStoragePool } from "types/storage";
import type { LxdSettings } from "types/server";
import type { LxdClusterMember } from "types/cluster";
import DiskSizeQuotaLimitation from "components/forms/DiskSizeQuotaLimitation";
import StoragePoolSizeAvailable from "components/forms/StoragePoolSizeAvailable";
import { getStorageVolumeFormProps } from "util/storageVolume";
import StoragePoolExplanationTooltip from "pages/storage/StoragePoolExplanationTooltip";
import StorageVolumeClusterMember from "./StorageVolumeClusterMember";
import { useSupportedFeatures } from "context/useSupportedFeatures";
import { optionRenderer } from "util/formFields";

interface Props {
  formik: FormikProps<StorageVolumeFormValues>;
  poolError?: string;
  clusterMembers?: LxdClusterMember[];
  pools?: LxdStoragePool[];
  settings?: LxdSettings;
  project: string;
}

const StorageVolumeFormMain: FC<Props> = ({
  formik,
  poolError,
  clusterMembers = [],
  pools = [],
  settings,
  project,
}) => {
  const { hasStorageVolumeMigrationFollowInstance } = useSupportedFeatures();
  const pool = pools.find((item) => item.name === formik.values.pool);
  const poolDriver = pool?.driver;
  const isCreating = formik.values.isCreating;
  const isFilesystem = formik.values.content_type === "filesystem";
  const showFollowInstance =
    hasStorageVolumeMigrationFollowInstance &&
    formik.values.volumeType === "custom";

  return (
    <ScrollableForm>
      <Row>
        <Col size={12}>
          {isCreating ? (
            <>
              <Label forId="storage-pool-selector-volume" required={isCreating}>
                <StoragePoolExplanationTooltip>
                  Storage pool
                </StoragePoolExplanationTooltip>
              </Label>
              <StoragePoolSelector
                value={formik.values.pool}
                setValue={(pool) => {
                  void formik.setFieldValue("pool", pool);
                  if (
                    hasMemberLocalVolumes(pool, pools, settings) &&
                    clusterMembers.length > 0
                  ) {
                    formik.setFieldValue(
                      "clusterMember",
                      clusterMembers[0].server_name,
                    );
                  } else {
                    formik.setFieldValue("clusterMember", undefined);
                  }
                }}
                selectProps={{
                  id: "storage-pool-selector-volume",
                  error: poolError,
                }}
                project={project}
              />
            </>
          ) : (
            <>
              <Label forId="storage-pool-selector-volume">
                <StoragePoolExplanationTooltip>
                  Storage pool
                </StoragePoolExplanationTooltip>
              </Label>
              <OutputField
                id="storage-pool-selector-volume"
                label=""
                value={formik.values.pool}
                help="Use the migrate button in the header to move the volume to a different storage pool."
              />
            </>
          )}
          <StorageVolumeClusterMember
            formik={formik}
            clusterMembers={clusterMembers}
          />
          {isCreating ? (
            <Input
              {...getStorageVolumeFormProps(formik, "name")}
              type="text"
              label="Name"
              required
            />
          ) : (
            <OutputField
              id="storage-volume-name"
              label="Name"
              value={formik.values.name}
              help="Click the name in the header to rename the volume."
            />
          )}

          <DiskSizeSelector
            label="Size"
            value={formik.values.size}
            help={
              (
                <>
                  <DiskSizeQuotaLimitation driver={poolDriver} />
                  {formik.values.volumeType === "custom"
                    ? "If empty, volume will not have a size limit within its storage pool."
                    : "Size is immutable for non-custom volumes."}
                  <br />
                  <StoragePoolSizeAvailable
                    pool={pool}
                    clusterMember={formik.values.clusterMember}
                  />
                </>
              ) as unknown as string
            }
            setMemoryLimit={(val?: string) => {
              ensureEditMode(formik);
              formik.setFieldValue("size", val);
            }}
            disabled={
              !!formik.values.editRestriction ||
              formik.values.volumeType !== "custom"
            }
          />
          <Select
            {...getStorageVolumeFormProps(formik, "content_type")}
            options={[
              {
                label: "filesystem",
                value: "filesystem",
              },
              {
                label: "block",
                value: "block",
              },
            ]}
            label="Content type"
            help={
              formik.values.isCreating
                ? "Type filesystem is ready to mount and write files to. Type block can only be attached to VMs, and is treated like an empty block device."
                : "Content type is immutable after creation."
            }
            onChange={(e) => {
              if (e.target.value === "block") {
                formik.setFieldValue("block_filesystem", undefined);
                formik.setFieldValue("block_mount_options", undefined);
                formik.setFieldValue("block_type", undefined);
                formik.setFieldValue("security_shifted", undefined);
                formik.setFieldValue("security_unmapped", undefined);
                formik.setFieldValue("initial_uid", undefined);
                formik.setFieldValue("initial_gid", undefined);
                formik.setFieldValue("initial_mode", undefined);
              }
              formik.setFieldValue("content_type", e.target.value);
            }}
            disabled={!formik.values.isCreating}
          />
        </Col>
      </Row>
      {(isFilesystem || showFollowInstance) && (
        <div>
          <ConfigurationTable
            rows={[
              ...(showFollowInstance
                ? [
                    getConfigurationRow({
                      formik,
                      label: "Follow instance on migration (VMs)",
                      name: "migration_follow_instance",
                      defaultValue: "",
                      readOnlyRenderer: (val) =>
                        optionRenderer(val, optionTrueFalse),
                      children: <Select options={optionTrueFalse} />,
                    }),
                  ]
                : []),

              ...(isFilesystem
                ? [
                    getConfigurationRow({
                      formik,
                      label: "Security shifted",
                      name: "security_shifted",
                      defaultValue: "",
                      disabled: formik.values.security_unmapped === "true",
                      disabledReason:
                        "This setting can't be changed while security unmapped is set to true",
                      children: <Select options={optionTrueFalse} />,
                    }),

                    getConfigurationRow({
                      formik,
                      label: "Security unmapped",
                      name: "security_unmapped",
                      defaultValue: "",
                      disabled: formik.values.security_shifted === "true",
                      disabledReason:
                        "This setting can't be changed while security shifted is set to true",
                      children: <Select options={optionTrueFalse} />,
                    }),

                    getConfigurationRow({
                      formik,
                      label: "Initial owner (UID)",
                      name: "initial_uid",
                      defaultValue: "",
                      children: (
                        <Input type="number" placeholder="Enter UID (e.g. 0)" />
                      ),
                    }),

                    getConfigurationRow({
                      formik,
                      label: "Initial owner (GID)",
                      name: "initial_gid",
                      defaultValue: "",
                      children: (
                        <Input type="number" placeholder="Enter GID (e.g. 0)" />
                      ),
                    }),

                    getConfigurationRow({
                      formik,
                      label: "Initial mode",
                      name: "initial_mode",
                      defaultValue: "",
                      children: (
                        <Input
                          type="text"
                          placeholder="Enter mode (e.g. 711)"
                        />
                      ),
                    }),
                  ]
                : []),
            ]}
          />
        </div>
      )}
    </ScrollableForm>
  );
};

export default StorageVolumeFormMain;
