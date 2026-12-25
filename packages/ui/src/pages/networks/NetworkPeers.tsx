import type { FC } from "react";
import {
  EmptyState,
  MainTable,
  Row,
  ScrollableTable,
  useNotify,
  Spinner,
} from "@canonical/react-components";
import type { LxdNetwork } from "types/network";
import DocLink from "components/DocLink";
import usePanelParams, { panels } from "util/usePanelParams";
import CreateLocalPeeringPanel from "./panels/CreateLocalPeeringPanel";
import { useLocalPeerings } from "context/useLocalPeerings";
import CreateNetworkPeeringBtn from "./actions/CreateNetworkPeeringBtn";
import LocalPeeringActions from "./actions/LocalPeeringActions";
import EditLocalPeeringPanel from "./panels/EditLocalPeeringPanel";
import LocalPeeringStatusIcon from "./LocalPeeringStatusIcon";
import LocalPeeringWarning from "./LocalPeeringWarning";
import NetworkRichChip from "./NetworkRichChip";
import ProjectRichChip from "pages/projects/ProjectRichChip";
import LocalPeeringTargetWarning from "pages/networks/LocalPeeringTargetWarning";
import { Link } from "react-router-dom";
import { ROOT_PATH } from "util/rootPath";
import InlineExplanation from "components/InlineExplanation";
import DsIcon from "components/DsIcon";

interface Props {
  network: LxdNetwork;
  project: string;
}

const NetworkPeers: FC<Props> = ({ network, project }) => {
  const notify = useNotify();

  const {
    data: localPeerings = [],
    error,
    isLoading,
  } = useLocalPeerings(network, project);

  const panelParams = usePanelParams();
  const hasNetworkPeers = localPeerings.length > 0;

  if (error) {
    notify.failure("Loading local network peerings failed", error);
  }

  const headers = [
    { content: "Name", sortKey: "name" },
    { content: "Description", sortKey: "description" },
    { content: "Target project", sortKey: "targetProject" },
    { content: "Target network", sortKey: "targetNetwork" },
    {
      content: <span className="status-header">Status</span>,
      sortKey: "status",
    },
    { "aria-label": "Actions", className: "actions" },
  ];

  const rows = localPeerings.map((localPeering) => {
    return {
      key: localPeering.name,
      className: "u-row",
      columns: [
        {
          content: localPeering.name,
          role: "rowheader",
          "aria-label": "Name",
        },
        {
          content: localPeering.description,
          role: "cell",
          "aria-label": "Description",
        },
        {
          content: localPeering.target_project ? (
            <ProjectRichChip projectName={localPeering.target_project} />
          ) : (
            "-"
          ),
          role: "cell",
          "aria-label": "Target project",
        },
        {
          content: localPeering.target_network ? (
            <>
              <NetworkRichChip
                networkName={localPeering.target_network}
                projectName={localPeering.target_project ?? ""}
              />
              <LocalPeeringTargetWarning
                network={localPeering.target_network}
                project={localPeering.target_project}
              />
            </>
          ) : localPeering.target_integration ? (
            <Link
              to={`${ROOT_PATH}/ui/network-integration/${encodeURIComponent(localPeering.target_integration)}`}
              title="OVN interconnect integration"
            >
              {localPeering.target_integration}
            </Link>
          ) : (
            "-"
          ),
          role: "cell",
          "aria-label": "Target network",
        },
        {
          content: <LocalPeeringStatusIcon localPeering={localPeering} />,
          role: "cell",
          "aria-label": "Status",
        },
        {
          content: (
            <LocalPeeringActions
              network={network}
              localPeering={localPeering.name}
            />
          ),
          role: "cell",
          "aria-label": "Actions",
          className: "u-align--right actions",
        },
      ],
      sortData: {
        name: localPeering.name?.toLowerCase(),
        description: localPeering.description?.toLowerCase(),
        targetProject: localPeering.target_project?.toLowerCase(),
        targetNetwork:
          localPeering.target_network || localPeering.target_integration,
        status: localPeering.status?.toLowerCase(),
      },
    };
  });

  if (isLoading) {
    return <Spinner className="u-loader" text="Loading..." isMainComponent />;
  }

  return (
    <>
      <LocalPeeringWarning network={network} />
      {hasNetworkPeers && (
        <div className="inline-explanation-bar">
          <div>
            <InlineExplanation
              explanation="Peering connects OVN networks on the same Incus cluster or across clusters via network integrations."
              docPath="/howto/network_ovn_peers/"
              docLabel="Learn more about peering"
            />
          </div>
          <CreateNetworkPeeringBtn network={network} />
        </div>
      )}
      <Row>
        {hasNetworkPeers && (
          <ScrollableTable
            dependencies={localPeerings}
            tableId="network-peer-table"
            belowIds={["status-bar"]}
          >
            <MainTable
              id="network-peer-table"
              headers={headers}
              expanding
              rows={rows}
              responsive
              sortable
              className="network-peer-list u-table-layout--auto"
            />
          </ScrollableTable>
        )}
        {!hasNetworkPeers && (
          <EmptyState
            className="empty-state"
            image={<DsIcon className="empty-state-icon" icon="exposed" />}
            title="No peerings found"
          >
            <p>There are no peerings in this network and project.</p>
            <p className="u-no-margin--bottom">
              Peering connects OVN networks on the same Incus cluster or across
              clusters via network integrations.
            </p>
            <p>
              <DocLink docPath={`/howto/network_ovn_peers/`} hasExternalIcon>
                Learn more about peering
              </DocLink>
            </p>
            <CreateNetworkPeeringBtn
              className="empty-state-button"
              network={network}
            />
          </EmptyState>
        )}
      </Row>

      {panelParams.panel === panels.createLocalPeering && (
        <CreateLocalPeeringPanel network={network} />
      )}
      {panelParams.panel === panels.editLocalPeering && (
        <EditLocalPeeringPanel network={network} />
      )}
    </>
  );
};

export default NetworkPeers;
