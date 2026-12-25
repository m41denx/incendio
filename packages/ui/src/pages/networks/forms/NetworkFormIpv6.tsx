import type { FC } from "react";
import { Input, Select, Textarea } from "@canonical/react-components";
import type { FormikProps } from "formik/dist/types";
import { getConfigurationRow } from "components/ConfigurationRow";
import type { NetworkFormValues } from "types/forms/network";
import { optionTrueFalse } from "util/options";
import ConfigurationTable from "components/ConfigurationTable";
import { IPV6 } from "pages/networks/forms/NetworkFormMenu";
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

const NetworkFormIpv6: FC<Props> = ({ formik, filterRows }) => {
  const hasDhcp = formik.values.ipv6_dhcp !== "false";
  const isRouted = formik.values.networkType === routedType;

  const rows = filterRows([
    ...(isRouted
      ? [
          getConfigurationRow({
            formik,
            name: "ipv6_subnets",
            label: "IPv6 subnets",
            defaultValue: "",
            children: <Textarea placeholder="e.g. 2001:db8::/64" />,
          }),
        ]
      : []),

    ...(formik.values.networkType !== physicalType && !isRouted
      ? [
          getConfigurationRow({
            formik,
            name: "ipv6_nat",
            label: "IPv6 NAT",
            defaultValue: "",
            children: <Select options={optionTrueFalse} />,
            disabled: formik.values.ipv6_address === "none",
            disabledReason: "IPv6 address is set to none",
          }),
        ]
      : []),

    ...(formik.values.networkType !== physicalType
      ? [
          getConfigurationRow({
            formik,
            name: "ipv6_dhcp",
            label: "IPv6 DHCP",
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
            name: "ipv6_dhcp_expiry",
            label: "IPv6 DHCP expiry",
            defaultValue: "",
            disabled: !hasDhcp,
            disabledReason: "IPv6 DHCP is disabled",
            children: <Input type="text" />,
          }),

          getConfigurationRow({
            formik,
            name: "ipv6_dhcp_ranges",
            label: "IPv6 DHCP ranges",
            defaultValue: "",
            disabled: !hasDhcp,
            disabledReason: "IPv6 DHCP is disabled",
            children: <Textarea />,
          }),
        ]
      : []),

    ...(formik.values.networkType !== physicalType && !isRouted
      ? [
          getConfigurationRow({
            formik,
            name: "ipv6_dhcp_stateful",
            label: "IPv6 DHCP stateful",
            defaultValue: "",
            disabled: !hasDhcp,
            disabledReason: "IPv6 DHCP is disabled",
            children: <Select options={optionTrueFalse} />,
          }),
        ]
      : []),

    ...(formik.values.networkType === ovnType
      ? [
          getConfigurationRow({
            formik,
            name: "ipv6_l3only",
            label: "IPv6 L3 only",
            defaultValue: "",
            children: <Select options={optionTrueFalse} />,
          }),
        ]
      : []),

    ...(formik.values.networkType !== ovnType && !isRouted
      ? [
          getConfigurationRow({
            formik,
            name: "ipv6_ovn_ranges",
            label: "IPv6 OVN ranges",
            defaultValue: "",
            children: <Textarea />,
          }),
        ]
      : []),

    ...([bridgeType, physicalType].includes(formik.values.networkType)
      ? [
          getConfigurationRow({
            formik,
            name: "ipv6_routes",
            label: "IPv6 routes",
            defaultValue: "",
            children: <Textarea />,
          }),
        ]
      : []),

    ...(isRouted
      ? [
          getConfigurationRow({
            formik,
            name: "ipv6_gateway",
            label: "IPv6 gateway",
            defaultValue: "",
            children: <Select options={ROUTED_GATEWAY_OPTIONS} />,
          }),
          getConfigurationRow({
            formik,
            name: "ipv6_host_address",
            label: "IPv6 host address",
            defaultValue: "",
            children: <Input type="text" placeholder="e.g. fe80::1" />,
          }),
          getConfigurationRow({
            formik,
            name: "ipv6_host_tables",
            label: "IPv6 host tables",
            defaultValue: "",
            children: <Input type="text" placeholder="e.g. 100,101" />,
          }),
        ]
      : []),

    ...(formik.values.networkType === physicalType
      ? [
          getConfigurationRow({
            formik,
            name: "ipv6_gateway",
            label: "IPv6 gateway",
            defaultValue: "",
            children: <Textarea />,
          }),
          getConfigurationRow({
            formik,
            name: "ipv6_routes_anycast",
            label: "IPv6 routes anycast",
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
      <h2 className="p-heading--4" id={slugify(IPV6)}>
        IPv6
      </h2>
      <ConfigurationTable rows={rows} />
    </>
  );
};

export default NetworkFormIpv6;
