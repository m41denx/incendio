import type { FC } from "react";
import { Input, Select, Textarea } from "@canonical/react-components";
import type { FormikProps } from "formik/dist/types";
import { getConfigurationRow } from "components/ConfigurationRow";
import type { NetworkFormValues } from "types/forms/network";
import { optionTrueFalse } from "util/options";
import ConfigurationTable from "components/ConfigurationTable";
import { IPV4 } from "pages/networks/forms/NetworkFormMenu";
import { slugify } from "util/slugify";
import type { MainTableRow } from "@canonical/react-components/dist/components/MainTable/MainTable";
import { bridgeType, ovnType, physicalType, routedType } from "util/networks";

const ROUTED_GATEWAY_OPTIONS = [
  { label: "Default (auto)", value: "" },
  { label: "auto", value: "auto" },
  { label: "none", value: "none" },
];

interface Props {
  formik: FormikProps<NetworkFormValues>;
  filterRows: (rows: MainTableRow[]) => MainTableRow[];
}

const NetworkFormIpv4: FC<Props> = ({ formik, filterRows }) => {
  const hasDhcp = formik.values.ipv4_dhcp !== "false";
  const isRouted = formik.values.networkType === routedType;

  const rows = filterRows([
    ...(isRouted
      ? [
          getConfigurationRow({
            formik,
            name: "ipv4_subnets",
            label: "IPv4 subnets",
            defaultValue: "",
            children: <Textarea placeholder="e.g. 192.0.2.0/24" />,
          }),
        ]
      : []),

    ...(formik.values.networkType !== physicalType && !isRouted
      ? [
          getConfigurationRow({
            formik,
            name: "ipv4_nat",
            label: "IPv4 NAT",
            defaultValue: "",
            children: <Select options={optionTrueFalse} />,
            disabled: formik.values.ipv4_address === "none",
            disabledReason: "IPv4 address is set to none",
          }),
        ]
      : []),

    ...(formik.values.networkType !== physicalType
      ? [
          getConfigurationRow({
            formik,
            name: "ipv4_dhcp",
            label: "IPv4 DHCP",
            defaultValue: "",
            children: <Select options={optionTrueFalse} />,
          }),
        ]
      : []),

    ...(formik.values.networkType !== ovnType &&
    formik.values.networkType !== physicalType &&
    !isRouted
      ? [
          getConfigurationRow({
            formik,
            name: "ipv4_dhcp_expiry",
            label: "IPv4 DHCP expiry",
            defaultValue: "",
            disabled: !hasDhcp,
            disabledReason: "IPv4 DHCP is disabled",
            children: <Input type="text" />,
          }),

          getConfigurationRow({
            formik,
            name: "ipv4_dhcp_ranges",
            label: "IPv4 DHCP ranges",
            defaultValue: "",
            disabled: !hasDhcp,
            disabledReason: "IPv4 DHCP is disabled",
            children: <Textarea />,
          }),
        ]
      : []),

    ...(formik.values.networkType === ovnType
      ? [
          getConfigurationRow({
            formik,
            name: "ipv4_l3only",
            label: "IPv4 L3 only",
            defaultValue: "",
            children: <Select options={optionTrueFalse} />,
          }),
        ]
      : []),

    ...(formik.values.networkType !== ovnType && !isRouted
      ? [
          getConfigurationRow({
            formik,
            name: "ipv4_ovn_ranges",
            label: "IPv4 OVN ranges",
            defaultValue: "",
            children: <Textarea />,
          }),
        ]
      : []),

    ...([bridgeType, physicalType].includes(formik.values.networkType)
      ? [
          getConfigurationRow({
            formik,
            name: "ipv4_routes",
            label: "IPv4 routes",
            defaultValue: "",
            children: <Textarea />,
          }),
        ]
      : []),

    ...(isRouted
      ? [
          getConfigurationRow({
            formik,
            name: "ipv4_gateway",
            label: "IPv4 gateway",
            defaultValue: "",
            children: <Select options={ROUTED_GATEWAY_OPTIONS} />,
          }),
          getConfigurationRow({
            formik,
            name: "ipv4_host_address",
            label: "IPv4 host address",
            defaultValue: "",
            children: <Input type="text" placeholder="e.g. 169.254.0.1" />,
          }),
          getConfigurationRow({
            formik,
            name: "ipv4_host_tables",
            label: "IPv4 host tables",
            defaultValue: "",
            children: <Input type="text" placeholder="e.g. 100,101" />,
          }),
        ]
      : []),

    ...(formik.values.networkType === physicalType
      ? [
          getConfigurationRow({
            formik,
            name: "ipv4_gateway",
            label: "IPv4 gateway",
            defaultValue: "",
            children: <Textarea />,
          }),
          getConfigurationRow({
            formik,
            name: "ipv4_routes_anycast",
            label: "IPv4 routes anycast",
            defaultValue: "",
            children: <Select options={optionTrueFalse} />,
          }),
        ]
      : []),
  ]);

  if (rows.length === 0) {
    return null;
  }

  return (
    <>
      <h2 className="p-heading--4" id={slugify(IPV4)}>
        IPv4
      </h2>
      <ConfigurationTable rows={rows} />
    </>
  );
};

export default NetworkFormIpv4;
