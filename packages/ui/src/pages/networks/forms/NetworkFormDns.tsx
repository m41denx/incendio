import type { FC } from "react";
import { Input, Select, Textarea } from "@canonical/react-components";
import type { FormikProps } from "formik/dist/types";
import { getConfigurationRow } from "components/ConfigurationRow";
import type { NetworkFormValues } from "types/forms/network";
import ConfigurationTable from "components/ConfigurationTable";
import { DNS } from "pages/networks/forms/NetworkFormMenu";
import { slugify } from "util/slugify";
import type { MainTableRow } from "@canonical/react-components/dist/components/MainTable/MainTable";
import { bridgeType, physicalType, routedType } from "util/networks";
import { useSupportedFeatures } from "context/useSupportedFeatures";
import { optionTrueFalse } from "util/options";
import { optionRenderer } from "util/formFields";

interface Props {
  formik: FormikProps<NetworkFormValues>;
  filterRows: (rows: MainTableRow[]) => MainTableRow[];
}

const NetworkFormDns: FC<Props> = ({ formik, filterRows }) => {
  const { hasNetworkDnsNameservers, hasNetworkBridgeDnsIncludeHosts } =
    useSupportedFeatures();
  const isNameserversOnly =
    formik.values.networkType === physicalType ||
    formik.values.networkType === routedType;
  const rows = filterRows([
    ...(!isNameserversOnly
      ? [
          getConfigurationRow({
            formik,
            name: "dns_domain",
            label: "DNS domain",
            defaultValue: "",
            children: <Input type="text" />,
          }),
        ]
      : []),

    ...(formik.values.networkType === bridgeType
      ? [
          getConfigurationRow({
            formik,
            name: "dns_mode",
            label: "DNS mode",
            defaultValue: "",
            children: (
              <Select
                options={[
                  {
                    label: "Select option",
                    value: "",
                    disabled: true,
                  },
                  {
                    label: "None",
                    value: "none",
                  },
                  {
                    label: "Managed",
                    value: "managed",
                  },
                  {
                    label: "Dynamic",
                    value: "dynamic",
                  },
                ]}
              />
            ),
          }),
          ...(hasNetworkBridgeDnsIncludeHosts
            ? [
                getConfigurationRow({
                  formik,
                  name: "dns_include_hosts",
                  label: "Serve host's /etc/hosts",
                  defaultValue: "",
                  readOnlyRenderer: (val) =>
                    optionRenderer(val, optionTrueFalse),
                  children: <Select options={optionTrueFalse} />,
                }),
              ]
            : []),
        ]
      : []),

    ...(isNameserversOnly
      ? [
          getConfigurationRow({
            formik,
            name: "dns_nameservers",
            label: "DNS nameservers",
            defaultValue: "",
            children: <Input type="text" />,
          }),
        ]
      : [
          getConfigurationRow({
            formik,
            name: "dns_search",
            label: "DNS search",
            defaultValue: "",
            children: <Textarea />,
          }),
          ...(hasNetworkDnsNameservers
            ? [
                getConfigurationRow({
                  formik,
                  name: "dns_nameservers",
                  label: "DNS nameservers",
                  defaultValue: "",
                  children: <Input type="text" />,
                }),
              ]
            : []),
        ]),
  ]);

  if (rows.length === 0) {
    return null;
  }

  return (
    <>
      <h2 className="p-heading--4" id={slugify(DNS)}>
        DNS
      </h2>
      <ConfigurationTable rows={rows} />
    </>
  );
};

export default NetworkFormDns;
