import type { FC } from "react";
import { Input } from "@canonical/react-components";
import type { FormikProps } from "formik/dist/types";
import { getConfigurationRow } from "components/ConfigurationRow";
import type { NetworkFormValues } from "types/forms/network";
import ConfigurationTable from "components/ConfigurationTable";
import { BGP } from "pages/networks/forms/NetworkFormMenu";
import { slugify } from "util/slugify";
import type { MainTableRow } from "@canonical/react-components/dist/components/MainTable/MainTable";

interface Props {
  formik: FormikProps<NetworkFormValues>;
  filterRows: (rows: MainTableRow[]) => MainTableRow[];
}

const NetworkFormBgp: FC<Props> = ({ formik, filterRows }) => {
  const rows = filterRows([
    getConfigurationRow({
      formik,
      name: "bgp_communities",
      label: "BGP communities",
      defaultValue: "",
      children: (
        <Input
          type="text"
          placeholder="e.g. 65000:100,65000:200"
          help="Comma-separated standard BGP communities (ASN:value) attached to advertised prefixes."
        />
      ),
    }),
  ]);

  if (rows.length === 0) {
    return null;
  }

  return (
    <>
      <h2 className="p-heading--4" id={slugify(BGP)}>
        BGP
      </h2>
      <ConfigurationTable rows={rows} />
    </>
  );
};

export default NetworkFormBgp;
