import { PLACEMENT_GROUP_KEY } from "util/placementGroups";
import { useEffect, type FC } from "react";
import {
  isoTimeToString,
  secondsToDurationString,
  UNDEFINED_DATE,
} from "util/helpers";
import { ROOT_PATH } from "util/rootPath";
import {
  Col,
  NotificationSeverity,
  Row,
  useListener,
  useNotify,
} from "@canonical/react-components";
import type { LxdInstance } from "types/instance";
import { updateMaxHeight } from "util/updateMaxHeight";
import InstanceOverviewProfiles from "./InstanceOverviewProfiles";
import InstanceOverviewMetrics from "./InstanceOverviewMetrics";
import InstancePreview from "./InstancePreview";
import InstanceIps from "pages/instances/InstanceIps";
import { useIsClustered } from "context/useIsClustered";
import InstanceMAC from "pages/instances/InstanceMAC";
import NotificationRow from "components/NotificationRow";
import DeviceListTable from "components/DeviceListTable";
import NetworkListTable from "components/NetworkListTable";
import type { LxdDevices } from "types/device";
import ResourceLink from "components/ResourceLink";
import { getIpAddresses } from "util/networks";
import { getInstanceOSName, getInstanceType } from "util/instances";
import { ImageLink } from "pages/instances/ImageLink";
import ClusterMemberRichChip from "pages/cluster/ClusterMemberRichChip";
import UserKeyListTable from "components/UserKeyListTable";
import { getEffectiveUserKeys, toFullUserKey } from "util/userKeys";

interface Props {
  instance: LxdInstance;
}

const InstanceOverview: FC<Props> = ({ instance }) => {
  const notify = useNotify();
  const isClustered = useIsClustered();

  const onFailure = (title: string, e: unknown) => {
    if (notify.notification?.type !== NotificationSeverity.NEGATIVE) {
      notify.failure(title, e);
    }
  };

  const updateContentHeight = () => {
    updateMaxHeight("instance-overview-tab");
  };
  useEffect(updateContentHeight, [notify.notification?.message]);
  useListener(window, updateContentHeight, "resize", true);

  const pid =
    !instance.state || instance.state.pid === 0 ? "-" : instance.state.pid;
  const isVm = instance.type === "virtual-machine";

  const startedAt =
    instance.state?.started_at &&
    instance.state.started_at !== UNDEFINED_DATE &&
    new Date(instance.state.started_at).getTime() > 0
      ? instance.state.started_at
      : undefined;
  const uptime = startedAt
    ? secondsToDurationString(
        Math.floor((Date.now() - new Date(startedAt).getTime()) / 1000),
      )
    : "-";
  const cpuUsage = instance.state?.cpu?.usage ?? 0;
  const cpuTime =
    cpuUsage > 0 ? secondsToDurationString(Math.floor(cpuUsage / 1e9)) : "-";
  const cpuAllocated = instance.state?.cpu?.allocated_time ?? 0;
  const cpuAllocatedTime =
    cpuAllocated > 0
      ? secondsToDurationString(Math.floor(cpuAllocated / 1e9))
      : null;

  return (
    <div className="instance-overview-tab">
      <NotificationRow />
      <Row className="general">
        <Col size={3}>
          <h2 className="p-heading--5">General</h2>
        </Col>
        <Col size={7}>
          <table>
            <tbody>
              <tr>
                <th className="u-text--muted">Base image</th>
                <td>
                  <ImageLink instance={instance} />
                </td>
              </tr>
              <tr>
                <th className="u-text--muted">Description</th>
                <td>{instance.description ? instance.description : "-"}</td>
              </tr>
              <tr>
                <th className="u-text--muted">Type</th>
                <td>{getInstanceType(instance)}</td>
              </tr>
              <tr>
                <th className="u-text--muted">OS</th>
                <td>{getInstanceOSName(instance)}</td>
              </tr>
              <tr>
                <th className="u-text--muted">IPv4</th>
                <td key={getIpAddresses(instance, "inet").length}>
                  <InstanceIps instance={instance} family="inet" />
                </td>
              </tr>
              <tr>
                <th className="u-text--muted">IPv6</th>
                <td key={getIpAddresses(instance, "inet6").length}>
                  <InstanceIps instance={instance} family="inet6" />
                </td>
              </tr>
              <tr>
                <th className="u-text--muted">MAC address</th>
                <td>
                  <InstanceMAC instance={instance} />
                </td>
              </tr>
              <tr>
                <th className="u-text--muted">Architecture</th>
                <td>{instance.architecture}</td>
              </tr>
              {isClustered && (
                <>
                  <tr>
                    <th className="u-text--muted">Location</th>
                    <td>
                      {instance.location ? (
                        <ClusterMemberRichChip
                          clusterMember={instance.location}
                        />
                      ) : (
                        "-"
                      )}
                    </td>
                  </tr>
                  <tr>
                    <th className="u-text--muted">Placement group</th>
                    <td>
                      {instance.expanded_config[PLACEMENT_GROUP_KEY] ? (
                        <ResourceLink
                          type="placement-group"
                          value={instance.expanded_config[PLACEMENT_GROUP_KEY]}
                          to={`${ROOT_PATH}/ui/project/${instance.project}/placement-groups`}
                        />
                      ) : (
                        "-"
                      )}
                    </td>
                  </tr>
                </>
              )}
              <tr>
                <th className="u-text--muted">PID</th>
                <td>{pid}</td>
              </tr>
              <tr>
                <th className="u-text--muted">Date created</th>
                <td>{isoTimeToString(instance.created_at)}</td>
              </tr>
              <tr>
                <th className="u-text--muted">Last used</th>
                <td>{isoTimeToString(instance.last_used_at)}</td>
              </tr>
              <tr>
                <th className="u-text--muted">Started</th>
                <td>{startedAt ? isoTimeToString(startedAt) : "-"}</td>
              </tr>
              <tr>
                <th className="u-text--muted">Uptime</th>
                <td>{uptime}</td>
              </tr>
              <tr>
                <th className="u-text--muted">CPU time</th>
                <td>{cpuTime}</td>
              </tr>
              {cpuAllocatedTime !== null && (
                <tr>
                  <th className="u-text--muted">Allocated CPU time</th>
                  <td>{cpuAllocatedTime}</td>
                </tr>
              )}
            </tbody>
          </table>
        </Col>
      </Row>
      {isVm && (
        <Row className="instance-preview">
          <Col size={3}>
            <h2 className="p-heading--5">Preview</h2>
          </Col>
          <Col size={4}>
            <InstancePreview
              instance={instance}
              refetch={false}
              onFailure={onFailure}
            />
          </Col>
          <Col size={3}></Col>
        </Row>
      )}
      <Row className="usage">
        <Col size={3}>
          <h2 className="p-heading--5">Usage</h2>
        </Col>
        <Col size={7}>
          <InstanceOverviewMetrics instance={instance} onFailure={onFailure} />
        </Col>
      </Row>
      <Row className="networks">
        <Col size={3}>
          <h2 className="p-heading--5">Networks</h2>
        </Col>
        <Col size={7}>
          <NetworkListTable
            devices={instance.expanded_devices as LxdDevices}
            instance={instance}
            onFailure={onFailure}
          />
        </Col>
      </Row>
      <Row className="networks">
        <Col size={3}>
          <h2 className="p-heading--5">Devices</h2>
        </Col>
        <Col size={7}>
          <DeviceListTable
            configBaseURL={`${ROOT_PATH}/ui/project/${encodeURIComponent(instance.project)}/instance/${encodeURIComponent(instance.name)}/configuration`}
            devices={instance.expanded_devices as LxdDevices}
            location={instance.location}
            instanceState={instance.state}
          />
        </Col>
      </Row>
      <Row className="profiles">
        <Col size={3}>
          <h2 className="p-heading--5">Profiles</h2>
        </Col>
        <Col size={7}>
          <InstanceOverviewProfiles instance={instance} onFailure={onFailure} />
        </Col>
      </Row>
      <Row className="user-keys">
        <Col size={3}>
          <h2 className="p-heading--5">User keys</h2>
        </Col>
        <Col size={7}>
          <UserKeyListTable
            userKeys={getEffectiveUserKeys(instance).filter(
              (item) => toFullUserKey(item.key) !== PLACEMENT_GROUP_KEY,
            )}
          />
        </Col>
      </Row>
    </div>
  );
};

export default InstanceOverview;
