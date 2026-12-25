import type { FC } from "react";
import { Spinner } from "@canonical/react-components";
import classnames from "classnames";
import Meter from "components/Meter";
import { useClusterMembers } from "context/useClusterMembers";
import { useClusterMemberStates } from "context/useClusterMemberState";
import { useIsClustered } from "context/useIsClustered";
import { useResources } from "context/useResources";
import { getCpuText, getMemoryText } from "util/resourceDetails";
import { pluralize } from "util/helpers";
import type { LxdResources } from "types/resources";

const ClusteringTotalResources: FC = () => {
  const isClustered = useIsClustered();
  const { data: members = [], isLoading: isMembersLoading } =
    useClusterMembers();

  const onlineMemberNames = members
    .filter((member) => member.status === "Online")
    .map((member) => member.server_name);
  const hasNotOnlineMembers = members.some(
    (member) => member.status !== "Online",
  );

  const memberStateQueries = useClusterMemberStates(onlineMemberNames);

  // Incus does not expose GET /1.0/state on standalone servers; fall back to
  // GET /1.0/resources when unclustered so the Overview card does not 404.
  const { data: resourcesData, isLoading: isResourcesLoading } = useResources(
    undefined,
    !isClustered,
  );
  const singleResources = !isClustered
    ? (resourcesData as LxdResources | undefined)
    : undefined;

  const isLoading = isClustered
    ? isMembersLoading || memberStateQueries.some((query) => query.isLoading)
    : isResourcesLoading;

  const totals = isClustered
    ? memberStateQueries.reduce(
        (acc, query) => {
          const sysinfo = query.data?.sysinfo;
          if (sysinfo) {
            acc.memory.total += sysinfo.total_ram;
            acc.memory.used += Math.max(
              0,
              sysinfo.total_ram - sysinfo.free_ram - sysinfo.buffered_ram,
            );
            acc.cpu.total += sysinfo.logical_cpus || 0;
            acc.cpu.used += sysinfo.load_averages?.[0] || 0;
          }
          return acc;
        },
        {
          memory: { total: 0, used: 0 },
          cpu: { total: 0, used: 0 },
        },
      )
    : {
        memory: {
          total: singleResources?.memory?.total ?? 0,
          used: singleResources?.memory?.used ?? 0,
        },
        cpu: {
          total: singleResources?.cpu?.total ?? 0,
          used: 0,
        },
      };

  const memoryPercentage = totals.memory.total
    ? (totals.memory.used / totals.memory.total) * 100
    : 0;
  const cpuPercentage = totals.cpu.total
    ? Math.min(100, (totals.cpu.used / totals.cpu.total) * 100)
    : 0;

  return (
    <>
      {isClustered && (
        <>
          <h5
            className={classnames({
              "u-no-margin--bottom": hasNotOnlineMembers,
            })}
          >
            Resource usage
          </h5>
          {hasNotOnlineMembers && (
            <p>Resource usage includes data from online members only</p>
          )}
        </>
      )}
      <div
        className={classnames("total-resources", {
          "with-margin-bottom": !isClustered,
          "with-border": isClustered,
        })}
      >
        <div className="total-memory">
          <label id="total-memory-label">Total memory</label>
          {isLoading ? (
            <div>
              <Spinner text="Loading..." />
            </div>
          ) : (
            <Meter
              percentage={memoryPercentage}
              text={getMemoryText(
                totals.memory.used,
                totals.memory.total,
                memoryPercentage,
              )}
              ariaLabelledby="total-memory-label"
            />
          )}
        </div>

        <div className="total-cpu">
          <label id="total-cpu-label">Total CPU</label>
          {isLoading ? (
            <div>
              <Spinner text="Loading..." />
            </div>
          ) : isClustered ? (
            <Meter
              percentage={cpuPercentage}
              text={getCpuText(cpuPercentage)}
              ariaLabelledby="total-cpu-label"
            />
          ) : (
            <div>
              {totals.cpu.total > 0
                ? `${totals.cpu.total} ${pluralize("core", totals.cpu.total)}`
                : "-"}
            </div>
          )}
        </div>
      </div>
    </>
  );
};

export default ClusteringTotalResources;
