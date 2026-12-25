import type { FC } from "react";
import { Textarea } from "@canonical/react-components";
import { getConfigurationRow } from "components/ConfigurationRow";
import ScrollableConfigurationTable from "components/forms/ScrollableConfigurationTable";
import type {
  ProjectFormValues,
  NetworkRestrictionFormValues,
} from "types/forms/project";
import type { FormikProps } from "formik/dist/types";
import { getProjectKey } from "util/projectConfigFields";
import type { LxdConfigPair } from "types/config";
import { useSupportedFeatures } from "context/useSupportedFeatures";

export const networkRestrictionPayload = (
  values: NetworkRestrictionFormValues,
): LxdConfigPair => {
  return {
    [getProjectKey("restricted_network_access")]:
      values.restricted_network_access,
    [getProjectKey("restricted_network_peers")]:
      values.restricted_network_peers,
    [getProjectKey("restricted_network_subnets")]:
      values.restricted_network_subnets,
    [getProjectKey("restricted_network_uplinks")]:
      values.restricted_network_uplinks,
    [getProjectKey("restricted_network_zones")]:
      values.restricted_network_zones,
  };
};

interface Props {
  formik: FormikProps<ProjectFormValues>;
}

const NetworkRestrictionForm: FC<Props> = ({ formik }) => {
  const { hasProjectsRestrictedNetworksPeers } = useSupportedFeatures();

  return (
    <ScrollableConfigurationTable
      rows={[
        getConfigurationRow({
          formik,
          name: "restricted_network_access",
          label: "Available networks",
          defaultValue: "",
          children: <Textarea placeholder="Enter network names" />,
        }),

        ...(hasProjectsRestrictedNetworksPeers
          ? [
              getConfigurationRow({
                formik,
                name: "restricted_network_peers",
                label: "Allowed peering projects",
                defaultValue: "",
                children: (
                  <Textarea placeholder="Comma-separated project names" />
                ),
              }),
            ]
          : []),

        getConfigurationRow({
          formik,
          name: "restricted_network_subnets",
          label: "Network subnets",
          defaultValue: "",
          children: <Textarea placeholder="Enter network subnets" />,
        }),

        getConfigurationRow({
          formik,
          name: "restricted_network_uplinks",
          label: "Network uplinks",
          defaultValue: "",
          children: <Textarea placeholder="Enter network names" />,
        }),

        getConfigurationRow({
          formik,
          name: "restricted_network_zones",
          label: "Network zones",
          defaultValue: "",
          children: <Textarea placeholder="Enter network zones" />,
        }),
      ]}
    />
  );
};

export default NetworkRestrictionForm;
