import type { FormikProps } from "formik";
import type { FC } from "react";
import type { StoragePoolFormValues } from "types/forms/storagePool";
import { getConfigurationRow } from "components/ConfigurationRow";
import { Input, Select } from "@canonical/react-components";
import { optionTrueFalse } from "util/options";
import { optionRenderer } from "util/formFields";
import ScrollableConfigurationTable from "components/forms/ScrollableConfigurationTable";
import { useSupportedFeatures } from "context/useSupportedFeatures";

interface Props {
  formik: FormikProps<StoragePoolFormValues>;
}

const StoragePoolFormLVM: FC<Props> = ({ formik }) => {
  const { hasStorageLvmSnapshotChunkSize } = useSupportedFeatures();
  const isThinPoolEnabled = formik.values.lvm_use_thinpool !== "false";

  return (
    <ScrollableConfigurationTable
      rows={[
        getConfigurationRow({
          formik,
          label: "Volume group name",
          name: "lvm_vg_name",
          defaultValue: "",
          children: <Input type="text" placeholder="Enter volume group name" />,
        }),
        getConfigurationRow({
          formik,
          label: "Thin pool name",
          name: "lvm_thinpool_name",
          defaultValue: "",
          children: <Input type="text" placeholder="Enter thin pool name" />,
        }),
        getConfigurationRow({
          formik,
          label: "Use thin pool",
          name: "lvm_use_thinpool",
          defaultValue: "",
          children: <Select options={optionTrueFalse} />,
          readOnlyRenderer: (value) => optionRenderer(value, optionTrueFalse),
        }),
        getConfigurationRow({
          formik,
          label: "Metadata size",
          name: "lvm_metadata_size",
          defaultValue: "",
          children: <Input type="text" placeholder="Enter metadata size" />,
        }),
        getConfigurationRow({
          formik,
          label: "Thin pool metadata size",
          name: "lvm_thinpool_metadata_size",
          defaultValue: "",
          children: (
            <Input type="text" placeholder="Enter thin pool metadata size" />
          ),
        }),
        getConfigurationRow({
          formik,
          label: "Force reuse volume group",
          name: "lvm_vg_force_reuse",
          defaultValue: "",
          children: <Select options={optionTrueFalse} />,
          readOnlyRenderer: (value) => optionRenderer(value, optionTrueFalse),
        }),
        ...(hasStorageLvmSnapshotChunkSize
          ? [
              getConfigurationRow({
                formik,
                label: "Snapshot CoW chunk size",
                name: "volume_lvm_snapshots_chunk_size",
                defaultValue: "",
                disabled: isThinPoolEnabled,
                disabledReason: isThinPoolEnabled
                  ? "Only available when thin pool is disabled (lvm.use_thinpool=false)"
                  : undefined,
                children: (
                  <Input
                    type="text"
                    placeholder="e.g. 64KiB (4KiB–512KiB)"
                    disabled={isThinPoolEnabled}
                  />
                ),
              }),
            ]
          : []),
      ]}
    />
  );
};

export default StoragePoolFormLVM;
