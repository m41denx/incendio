import type { FC, ReactNode } from "react";
import {
  Button,
  Icon,
  Input,
  Label,
  Select,
} from "@canonical/react-components";
import type { FormikProps } from "formik/dist/types";
import UplinkSelector from "pages/networks/forms/UplinkSelector";
import type { NetworkFormValues } from "types/forms/network";
import {
  typesWithAcls,
  typesWithOptionalParent,
  typesWithParent,
  typesWithStatistics,
  macvlanType,
  ovnType,
  routedType,
  sriovType,
  physicalType,
  renderNetworkType,
} from "util/networks";
import NetworkParentSelector from "pages/networks/forms/NetworkParentSelector";
import { ensureEditMode } from "util/editMode";
import { GENERAL } from "pages/networks/forms/NetworkFormMenu";
import { slugify } from "util/slugify";
import NetworkProfiles from "./NetworkProfiles";
import IpAddressSelector from "pages/networks/forms/IpAddressSelector";
import IpAddress from "pages/networks/forms/IpAddress";
import { getConfigurationRow } from "components/ConfigurationRow";
import NetworkStatistics from "pages/networks/forms/NetworkStatistics";
import NetworkDescriptionField from "pages/networks/forms/NetworkDescriptionField";
import NetworkAddresses from "pages/networks/forms/NetworkAddresses";
import NetworkAcls from "pages/networks/forms/NetworkAcls";
import NetworkVlanField from "pages/networks/forms/NetworkVlanField";
import NetworkMTUField from "pages/networks/forms/NetworkMTUField";
import NetworkGARPField from "pages/networks/forms/NetworkGARPField";
import NetworkTypeSelector from "pages/networks/forms/NetworkTypeSelector";
import { focusField } from "util/formFields";
import { useSupportedFeatures } from "context/useSupportedFeatures";

const SRIOV_VARIANT_OPTIONS = [
  { label: "Default (vfio-pci)", value: "" },
  { label: "mlx5 (mlx5_vfio_pci)", value: "mlx5" },
];

interface Props {
  formik: FormikProps<NetworkFormValues>;
  project: string;
  isClustered: boolean;
}

const NetworkFormMain: FC<Props> = ({ formik, project, isClustered }) => {
  const {
    hasNicSriovMigration,
    hasNicSriovMigrationNative,
    hasNicBridgedVlanIngress,
  } = useSupportedFeatures();
  const getFormProps = (id: "network" | "name" | "description" | "parent") => {
    return {
      id: id,
      name: id,
      onBlur: formik.handleBlur,
      onChange: (e: unknown) => {
        ensureEditMode(formik);
        formik.handleChange(e);
      },
      value: formik.values[id] ?? "",
      error: formik.touched[id] ? (formik.errors[id] as ReactNode) : null,
      placeholder: `Enter ${id.replaceAll("_", " ")}`,
    };
  };

  const isManagedNetwork = formik.values.bareNetwork?.managed ?? true;
  const hasParent =
    typesWithParent.includes(formik.values.networkType) ||
    typesWithOptionalParent.includes(formik.values.networkType);

  return (
    <>
      <h2 className="p-heading--4" id={slugify(GENERAL)}>
        General
      </h2>
      <div className="u-sv3">
        <div className="general-field">
          <div className="general-field-label">
            <Label forId="networkType">Type</Label>
          </div>
          <div className="general-field-content">
            {formik.values.isCreating ? (
              <NetworkTypeSelector formik={formik} />
            ) : (
              <>
                {renderNetworkType(formik.values.networkType)}
                {!isManagedNetwork && (
                  <span className="u-text--muted">, not managed</span>
                )}
              </>
            )}
          </div>
        </div>
        {formik.values.isCreating && (
          <div className="general-field">
            <div className="general-field-label">
              <Label forId="name" required={formik.values.isCreating}>
                Name
              </Label>
            </div>
            <div className="general-field-content">
              <Input {...getFormProps("name")} type="text" required />
            </div>
          </div>
        )}
        {isManagedNetwork && (
          <NetworkDescriptionField
            formik={formik}
            props={getFormProps("description")}
          />
        )}
        {formik.values.networkType === ovnType && isManagedNetwork && (
          <UplinkSelector
            props={getFormProps("network")}
            project={project}
            formik={formik}
          />
        )}
        {hasParent && isManagedNetwork && (
          <NetworkParentSelector
            props={getFormProps("parent")}
            formik={formik}
            isClustered={isClustered}
          />
        )}
        {formik.values.networkType === physicalType && isManagedNetwork && (
          <>
            <NetworkMTUField formik={formik} />
            <NetworkVlanField formik={formik} />
            {hasNicBridgedVlanIngress && (
              <div className="general-field">
                <div className="general-field-label can-edit">
                  <Label forId="vlan_ingress">Ingress VLAN ID</Label>
                </div>
                <div
                  className="general-field-content"
                  key={formik.values.readOnly ? "read" : "edit"}
                >
                  {formik.values.readOnly ? (
                    <>
                      {formik.values.vlan_ingress || "-"}
                      <Button
                        onClick={() => {
                          ensureEditMode(formik);
                          focusField("vlan_ingress");
                        }}
                        className="u-no-margin--bottom"
                        type="button"
                        appearance="base"
                        title={formik.values.editRestriction ?? "Edit"}
                        hasIcon
                        disabled={!!formik.values.editRestriction}
                      >
                        <Icon name="edit" />
                      </Button>
                    </>
                  ) : (
                    <Input
                      {...formik.getFieldProps("vlan_ingress")}
                      id="vlan_ingress"
                      type="number"
                      placeholder="Enter ingress VLAN ID"
                      help="Asymmetric private VLAN ingress ID on native Linux bridges (requires VLAN ID)"
                    />
                  )}
                </div>
              </div>
            )}
          </>
        )}
        {formik.values.networkType === macvlanType && isManagedNetwork && (
          <>
            <NetworkMTUField formik={formik} />
            <NetworkVlanField formik={formik} />
            <NetworkGARPField formik={formik} />
          </>
        )}
        {formik.values.networkType === routedType && isManagedNetwork && (
          <>
            <NetworkMTUField formik={formik} />
            <NetworkVlanField formik={formik} />
            <NetworkGARPField formik={formik} />
            <div className="general-field">
              <div className="general-field-label can-edit">
                <Label forId="vrf">VRF</Label>
              </div>
              <div
                className="general-field-content"
                key={formik.values.readOnly ? "read" : "edit"}
              >
                {formik.values.readOnly ? (
                  <>
                    {formik.values.vrf || "-"}
                    <Button
                      onClick={() => {
                        ensureEditMode(formik);
                        focusField("vrf");
                      }}
                      className="u-no-margin--bottom"
                      type="button"
                      appearance="base"
                      title={formik.values.editRestriction ?? "Edit"}
                      hasIcon
                      disabled={!!formik.values.editRestriction}
                    >
                      <Icon name="edit" />
                    </Button>
                  </>
                ) : (
                  <Input
                    {...formik.getFieldProps("vrf")}
                    id="vrf"
                    type="text"
                    placeholder="Enter VRF name"
                    help="VRF inherited by routed NICs linked to this network"
                  />
                )}
              </div>
            </div>
          </>
        )}
        {formik.values.networkType === sriovType && isManagedNetwork && (
          <>
            <NetworkMTUField formik={formik} />
            <NetworkVlanField formik={formik} />
            {hasNicSriovMigration && (
              <div className="general-field">
                <div className="general-field-label can-edit">
                  <Label forId="failover">Failover bridge</Label>
                </div>
                <div
                  className="general-field-content"
                  key={formik.values.readOnly ? "read" : "edit"}
                >
                  {formik.values.readOnly ? (
                    <>
                      {formik.values.failover || "-"}
                      <Button
                        onClick={() => {
                          ensureEditMode(formik);
                          focusField("failover");
                        }}
                        className="u-no-margin--bottom"
                        type="button"
                        appearance="base"
                        title={formik.values.editRestriction ?? "Edit"}
                        hasIcon
                        disabled={!!formik.values.editRestriction}
                      >
                        <Icon name="edit" />
                      </Button>
                    </>
                  ) : (
                    <Input
                      {...formik.getFieldProps("failover")}
                      id="failover"
                      type="text"
                      placeholder="e.g. incusbr0"
                      help="Bridge network for a virtio-net failover NIC used during VM live migration"
                    />
                  )}
                </div>
              </div>
            )}
            {hasNicSriovMigrationNative && (
              <div className="general-field">
                <div className="general-field-label can-edit">
                  <Label forId="variant">VFIO driver variant</Label>
                </div>
                <div
                  className="general-field-content"
                  key={formik.values.readOnly ? "read" : "edit"}
                >
                  {formik.values.readOnly ? (
                    <>
                      {formik.values.variant || "Default (vfio-pci)"}
                      <Button
                        onClick={() => {
                          ensureEditMode(formik);
                          focusField("variant");
                        }}
                        className="u-no-margin--bottom"
                        type="button"
                        appearance="base"
                        title={formik.values.editRestriction ?? "Edit"}
                        hasIcon
                        disabled={!!formik.values.editRestriction}
                      >
                        <Icon name="edit" />
                      </Button>
                    </>
                  ) : (
                    <Select
                      {...formik.getFieldProps("variant")}
                      id="variant"
                      options={SRIOV_VARIANT_OPTIONS}
                      help="VFIO driver for native SR-IOV live migration"
                    />
                  )}
                </div>
              </div>
            )}
          </>
        )}
        {typesWithAcls.includes(formik.values.networkType) &&
          isManagedNetwork && <NetworkAcls project={project} formik={formik} />}
        {!hasParent && isManagedNetwork && (
          <>
            <IpAddress
              row={getConfigurationRow({
                formik,
                name: "ipv4_address",
                label: "IPv4 address",
                defaultValue: "auto",
                children: (
                  <IpAddressSelector
                    id="ipv4_address"
                    family="IPv4"
                    address={formik.values.ipv4_address}
                    setAddress={(value) => {
                      formik.setFieldValue("ipv4_address", value);

                      if (value === "none") {
                        const nullFields = [
                          "ipv4_nat",
                          "ipv4_dhcp",
                          "ipv4_dhcp_expiry",
                          "ipv4_dhcp_ranges",
                        ];
                        nullFields.forEach(
                          (field) =>
                            void formik.setFieldValue(field, undefined),
                        );
                      }
                    }}
                  />
                ),
              })}
            />

            <IpAddress
              row={getConfigurationRow({
                formik,
                name: "ipv6_address",
                label: "IPv6 address",
                defaultValue: "auto",
                children: (
                  <IpAddressSelector
                    id="ipv6_address"
                    family="IPv6"
                    address={formik.values.ipv6_address}
                    setAddress={(value) => {
                      formik.setFieldValue("ipv6_address", value);

                      if (value === "none") {
                        const nullFields = [
                          "ipv6_nat",
                          "ipv6_dhcp",
                          "ipv6_dhcp_expiry",
                          "ipv6_dhcp_ranges",
                          "ipv6_dhcp_stateful",
                          "ipv6_ovn_ranges",
                        ];
                        nullFields.forEach(
                          (field) =>
                            void formik.setFieldValue(field, undefined),
                        );
                      }
                    }}
                  />
                ),
              })}
            />
          </>
        )}
        {!formik.values.isCreating &&
          typesWithStatistics.includes(formik.values.networkType) && (
            <NetworkStatistics formik={formik} project={project} />
          )}
        {!isManagedNetwork && (
          <NetworkAddresses formik={formik} project={project} />
        )}
        {!formik.values.isCreating && isManagedNetwork && (
          <NetworkProfiles project={project} formik={formik} />
        )}
      </div>
    </>
  );
};

export default NetworkFormMain;
