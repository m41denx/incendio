import type { FC } from "react";
import { Input, Select } from "@canonical/react-components";
import { optionTrueFalse, optionYesNo } from "util/options";
import { bootModeOptions } from "util/instanceOptions";
import type { InstanceAndProfileFormikProps } from "types/forms/instanceAndProfileFormProps";
import { getConfigurationRow } from "components/ConfigurationRow";
import ScrollableConfigurationTable from "components/forms/ScrollableConfigurationTable";
import { optionRenderer } from "util/formFields";
import { useSupportedFeatures } from "context/useSupportedFeatures";
import type { CreateInstanceFormValues } from "types/forms/instanceAndProfile";

interface Props {
  formik: InstanceAndProfileFormikProps;
}

const BootForm: FC<Props> = ({ formik }) => {
  const { hasInstanceBootMode, hasVmBootPrioritySkip, hasKernelBoot } =
    useSupportedFeatures();
  const isInstance = formik.values.entityType === "instance";
  const isVmOnlyDisabled =
    isInstance &&
    (formik.values as CreateInstanceFormValues).instanceType !==
      "virtual-machine";

  return (
    <ScrollableConfigurationTable
      rows={[
        getConfigurationRow({
          formik,
          label: "Autostart",
          name: "boot_autostart",
          defaultValue: "",
          readOnlyRenderer: (val) =>
            val === "-" ? "-" : optionRenderer(val, optionYesNo),
          children: <Select options={optionYesNo} />,
        }),

        getConfigurationRow({
          formik,
          label: "Autostart delay",
          name: "boot_autostart_delay",
          defaultValue: "",
          children: <Input placeholder="Enter number" type="number" />,
        }),

        getConfigurationRow({
          formik,
          label: "Autostart priority",
          name: "boot_autostart_priority",
          defaultValue: "",
          children: <Input placeholder="Enter number" type="number" />,
        }),

        getConfigurationRow({
          formik,
          label: "Host shutdown timeout",
          name: "boot_host_shutdown_timeout",
          defaultValue: "",
          children: <Input placeholder="Enter number" type="number" />,
        }),

        ...(hasInstanceBootMode
          ? [
              getConfigurationRow({
                formik,
                label: "Boot mode (VMs only)",
                name: "boot_mode",
                defaultValue: "",
                disabled: isVmOnlyDisabled,
                disabledReason: isVmOnlyDisabled
                  ? "Only available for virtual machines"
                  : undefined,
                children: (
                  <Select
                    options={bootModeOptions}
                    disabled={isVmOnlyDisabled}
                  />
                ),
              }),
            ]
          : []),

        ...(hasVmBootPrioritySkip
          ? [
              getConfigurationRow({
                formik,
                label: "PXE boot (VMs only)",
                name: "boot_pxe",
                defaultValue: "",
                disabled: !isInstance || isVmOnlyDisabled,
                disabledReason: !isInstance
                  ? "Must be set on the VM instance directly (not inherited from profiles)"
                  : isVmOnlyDisabled
                    ? "Only available for virtual machines"
                    : undefined,
                readOnlyRenderer: (val) => optionRenderer(val, optionTrueFalse),
                children: (
                  <Select
                    options={optionTrueFalse}
                    disabled={!isInstance || isVmOnlyDisabled}
                  />
                ),
              }),
            ]
          : []),

        ...(hasKernelBoot
          ? [
              getConfigurationRow({
                formik,
                label: "Kernel command line (VMs only)",
                name: "boot_kernel_cmdline",
                defaultValue: "",
                disabled: isVmOnlyDisabled,
                disabledReason: isVmOnlyDisabled
                  ? "Only available for virtual machines"
                  : undefined,
                children: (
                  <Input
                    placeholder="e.g. console=ttyS0 quiet"
                    type="text"
                    disabled={isVmOnlyDisabled}
                  />
                ),
              }),
            ]
          : []),

        getConfigurationRow({
          formik,
          label: "Stop priority",
          name: "boot_stop_priority",
          defaultValue: "",
          children: <Input placeholder="Enter number" type="number" />,
        }),

        getConfigurationRow({
          formik,
          label: "Autorestart on unexpected exit",
          name: "boot_autorestart",
          defaultValue: "",
          readOnlyRenderer: (val) => optionRenderer(val, optionTrueFalse),
          children: <Select options={optionTrueFalse} />,
        }),

        getConfigurationRow({
          formik,
          label: "Host shutdown action",
          name: "boot_host_shutdown_action",
          defaultValue: "",
          children: <Input placeholder="Enter action" type="text" />,
        }),
      ]}
    />
  );
};

export default BootForm;
