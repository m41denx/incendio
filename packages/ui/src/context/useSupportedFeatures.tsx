import { isClusteredServer } from "util/settings";
import { useSettings } from "./useSettings";

export const useSupportedFeatures = () => {
  const { data: settings, isLoading, error } = useSettings();
  const apiExtensions = new Set(settings?.api_extensions);

  const serverVersion = settings?.environment?.server_version;
  const serverMajor = parseInt(serverVersion?.split(".")[0] ?? "0");
  const serverMinor = parseInt(serverVersion?.split(".")[1] ?? "0");

  return {
    settings,
    isSettingsLoading: isLoading,
    settingsError: error,
    hasCustomVolumeIso: apiExtensions.has("custom_volume_iso"),
    hasProjectsNetworksZones: apiExtensions.has("projects_networks_zones"),
    hasStorageBuckets: apiExtensions.has("storage_buckets"),
    // Storage bucket backups (export/import) endpoints.
    hasStorageBucketBackup: apiExtensions.has("storage_bucket_backup"),
    hasStorageVolumeFiles: apiExtensions.has("file_storage_volume"),
    hasDiskTmpfs: apiExtensions.has("container_disk_tmpfs"),
    // Buckets on local (non-object) storage pools via core.storage_buckets_address.
    hasStorageBucketsLocal: apiExtensions.has("storage_buckets_local"),
    hasMetadataConfiguration: apiExtensions.has("metadata_configuration"),
    // Gates the server-wide GET /1.0/storage-volumes endpoint, which requires
    // the base `storage_volumes_all` extension. Incus (7.4) ships only
    // `storage_volumes_all_projects` (the all-projects PARAM on that endpoint)
    // but not the endpoint itself, so this stays false there and the UI falls
    // back to collecting volumes per pool. Gating on _all_projects made the UI
    // call the missing endpoint and 404.
    hasStorageVolumesAll: apiExtensions.has("storage_volumes_all"),
    hasLocalDocumentation:
      (!!serverVersion && serverMajor >= 5 && serverMinor >= 19) ||
      serverMajor > 5,
    hasDocumentationObject:
      (!!serverVersion && serverMajor >= 5 && serverMinor >= 20) ||
      serverMajor > 5,
    hasAccessManagement: apiExtensions.has("access_management"),
    hasAccessManagementTLS: apiExtensions.has("access_management_tls"),
    // OpenFGA keys moved from openfga.* to authorization.openfga.*.
    hasAuthorizationConfig: apiExtensions.has("authorization_config"),
    // authorization.client.* picks the driver per client class.
    hasAuthorizationClientRouting: apiExtensions.has(
      "authorization_client_routing",
    ),
    // OIDC token claims in the authorization scriptlet's details (7.5).
    hasAuthorizationScriptletClaims: apiExtensions.has(
      "authorization_scriptlet_claims",
    ),
    // Request URL/Path/Query/Method in authorization scriptlet details (7.6).
    hasAuthorizationScriptletRequest: apiExtensions.has(
      "authorization_scriptlet_request",
    ),
    // security.tags on instances, exposed to OpenFGA as security_tag (7.5).
    hasInstanceSecurityTags: apiExtensions.has("instance_security_tags"),
    // dns.include_hosts on bridge networks (7.5).
    hasNetworkBridgeDnsIncludeHosts: apiExtensions.has(
      "network_bridge_dns_include_hosts",
    ),
    // initial.copy on custom volume disk devices (7.5).
    hasDiskInitialCopy: apiExtensions.has("disk_initial_copy"),
    // nvidia.clique on physical GPU devices (7.5).
    hasGpuPhysicalClique: apiExtensions.has("gpu_physical_clique"),
    // boot.priority=skip on NIC/disk devices and boot.pxe on VMs (7.6).
    hasVmBootPrioritySkip: apiExtensions.has("vm_boot_priority_skip"),
    // security.{mac,ipv4,ipv6}_filtering on OVN NICs (7.6).
    hasOvnNicSecurityFiltering: apiExtensions.has("ovn_nic_security_filtering"),
    // failover bridge on SR-IOV networks and NICs for live migration (7.6).
    hasNicSriovMigration: apiExtensions.has("nic_sriov_migration"),
    // variant (VFIO driver, e.g. mlx5) on SR-IOV networks and NICs (7.6).
    hasNicSriovMigrationNative: apiExtensions.has("nic_sriov_migration_native"),
    // bgp.communities on bridge and OVN networks (7.6).
    hasNetworkBgpCommunities: apiExtensions.has("network_bgp_communities"),
    // migration.follow_instance on custom storage volumes (7.6).
    hasStorageVolumeMigrationFollowInstance: apiExtensions.has(
      "storage_volume_migration_follow_instance",
    ),
    // cluster.healing_delay server setting and cluster-member-offline event (7.6).
    hasClusterHealingDelay: apiExtensions.has("cluster_healing_delay"),
    // Disk I/O counters in VM instance state (7.6).
    hasInstanceStateDiskCounters: apiExtensions.has(
      "instance_state_disk_counters",
    ),
    // TPM endorsement keys in instance state (7.6).
    hasInstancesStateTpm: apiExtensions.has("instances_state_tpm"),
    // Direct Linux boot kernel command line override (7.7).
    hasKernelBoot: apiExtensions.has("kernel_boot"),
    // Project field on /1.0/network-allocations entries (7.7).
    hasNetworkAllocationsProject: apiExtensions.has(
      "network_allocations_project",
    ),
    // keep_paused on cross-server VM live migration (7.7).
    hasInstanceMigrationKeepPaused: apiExtensions.has(
      "instance_migration_keep_paused",
    ),
    // Custom volume backup import from URL and restricted.backups.servers (7.7).
    hasStorageVolumeBackupImport: apiExtensions.has(
      "storage_volume_backup_import",
    ),
    // LVM non-thinpool snapshot CoW chunk size (7.7).
    hasStorageLvmSnapshotChunkSize: apiExtensions.has(
      "storage_lvm_snapshot_chunk_size",
    ),
    // vlan.ingress on bridged/physical NICs and physical networks (7.7).
    hasNicBridgedVlanIngress: apiExtensions.has("nic_bridged_vlan_ingress"),
    // PCIe Resizable BAR (rebar.<N>.size) on PCI and physical GPU devices (7.7).
    hasPciRebar: apiExtensions.has("pci_rebar"),
    // security.acls* on routed NICs (7.7).
    hasNicRoutedAcls: apiExtensions.has("nic_routed_acls"),
    // AMD SEV-SNP support for VMs (7.8).
    hasAmdSevSnp: apiExtensions.has("amd_sev_snp"),
    // Multi-tenant Loki X-Scope-OrgID header (7.8).
    hasLoggingLokiTenant: apiExtensions.has("logging_loki_tenant"),
    // Import instance backup as a copy via X-Incus-copy header (7.8).
    hasBackupImportCopy: apiExtensions.has("backup_import_copy"),
    // restricted.migrations.servers project config (7.8).
    hasProjectsRestrictedMigrationsServers: apiExtensions.has(
      "projects_restricted_migrations_servers",
    ),
    // restricted.networks.peers project config (7.8).
    hasProjectsRestrictedNetworksPeers: apiExtensions.has(
      "projects_restricted_networks_peers",
    ),
    // Storage volume snapshot /state endpoint with usage/size (7.8).
    hasStorageVolumeSnapshotState: apiExtensions.has(
      "storage_volume_snapshot_state",
    ),
    // can_view_sensitive entitlement for sensitive instance/profile keys (7.8).
    hasAuthorizationViewSensitive: apiExtensions.has(
      "authorization_view_sensitive",
    ),
    // X-Incus-aliases header with alias description on image upload (7.8).
    hasImageImportAliasDescription: apiExtensions.has(
      "image_import_alias_description",
    ),
    // Managed routed network type (7.8).
    hasNetworkTypeRouted: apiExtensions.has("network_type_routed"),
    // discard-bitmaps repair action on stopped VMs (7.8).
    hasInstancesDebugRepairDiscardBitmaps: apiExtensions.has(
      "instances_debug_repair_discard_bitmaps",
    ),
    // Incus has no placement-groups API; Incendio emulates LXD's groups with
    // its own placement scriptlet (util/placementGroups.ts), which only
    // matters when there are cluster members to choose from.
    hasPlacementGroups:
      apiExtensions.has("instances_placement_scriptlet") &&
      isClusteredServer(settings),
    hasInstanceCreateStart: apiExtensions.has("instance_create_start"),
    hasInstanceImportConversion: apiExtensions.has(
      "instance_import_conversion",
    ),
    hasEntityTypeMetadata: apiExtensions.has(
      "metadata_configuration_entity_types",
    ),
    hasClusterInternalCustomVolumeCopy: apiExtensions.has(
      "cluster_internal_custom_volume_copy",
    ),
    hasEntitiesWithEntitlements: apiExtensions.has(
      "entities_with_entitlements",
    ),
    hasCloudInitSshKeys: apiExtensions.has("cloud_init_ssh_keys"),
    hasBackupMetadataVersion: apiExtensions.has("backup_metadata_version"),
    hasStorageAndProfileOperations: apiExtensions.has(
      "storage_and_profile_operations",
    ),
    hasProjectForceDelete: apiExtensions.has("projects_force_delete"),
    hasInstanceForceDelete: apiExtensions.has("instance_force_delete"),
    hasInstanceBootMode: apiExtensions.has("instance_boot_mode"),
    hasInstanceStateSelectiveRecursion: apiExtensions.has(
      "instances_state_selective_recursion",
    ),
    hasProjectDeleteOperation: apiExtensions.has("project_delete_operation"),
    hasRemoteDropSource: apiExtensions.has("storage_remote_drop_source"),
    hasClusteringControlPlane: apiExtensions.has("clustering_control_plane"),
    hasStorageAndNetworkOperations: apiExtensions.has(
      "storage_and_network_operations",
    ),
    hasImageRegistries: apiExtensions.has("image_registries"),
    hasBulkOperations: apiExtensions.has("bulk_operations"),
    hasClusterLinks: apiExtensions.has("cluster_links"),
    hasReplicators: apiExtensions.has("replicators"),
    hasLoadBalancerPools: apiExtensions.has("network_load_balancer_pool"),
    hasStorageNvmeTcp: apiExtensions.has("storage_nvme_tcp"),
    hasLoadBalancerHealthChecks: apiExtensions.has(
      "network_load_balancer_pool_health_checks",
    ),
    hasStorageDriverPowerstoreNvme: apiExtensions.has(
      "storage_driver_powerstore_nvme",
    ),
    // Incus-only: OVN interconnect network integrations.
    hasNetworkIntegrations: apiExtensions.has("network_integrations"),
    // Named IP/CIDR/range groups usable in ACL rules.
    hasNetworkAddressSets: apiExtensions.has("network_address_set"),
    // Incus network load balancers (backend model). LXD's load-balancer
    // *pools* (hasLoadBalancerPools) are a separate, LXD-only feature.
    hasNetworkLoadBalancers: apiExtensions.has("network_load_balancer"),
    hasNetworkLoadBalancerHealthCheck: apiExtensions.has(
      "network_load_balancer_health_check",
    ),
    hasNetworkLoadBalancerState: apiExtensions.has(
      "network_load_balancer_state",
    ),
    // Network DNS zones (+ records).
    hasNetworkZones: apiExtensions.has("network_dns"),
    hasNetworkZoneRecords: apiExtensions.has("network_dns_records"),
    // dns.nameservers on bridged/OVN networks.
    hasNetworkDnsNameservers: apiExtensions.has("network_dns_nameservers"),
    // VGA console screenshots for VMs.
    hasConsoleScreenshot: apiExtensions.has("instance_console_screenshot"),
    // UEFI/NVRAM variable management endpoints for VMs.
    hasInstanceNvram: apiExtensions.has("instance_nvram"),
    // raw.qemu.scriptlet instance config key.
    hasQemuScriptlet: apiExtensions.has("qemu_scriptlet"),
    // raw.qemu.qmp.* instance config keys.
    hasQemuRawQmp: apiExtensions.has("qemu_raw_qmp"),
    // raw.qemu.conf instance config key.
    hasQemuRawConf: apiExtensions.has("qemu_raw_conf"),
    // Named server logging targets (logging.<name>.*).
    hasServerLogging: apiExtensions.has("server_logging"),
    // Webhook logging target type.
    hasServerLoggingWebhook: apiExtensions.has("server_logging_webhook"),
    // ACME certificate provisioning (acme.* server config).
    hasAcme: apiExtensions.has("acme"),
    // Automatic cluster re-balancing (cluster.rebalance.* server config).
    hasClusterRebalance: apiExtensions.has("cluster_rebalance"),
    // instances.placement.scriptlet server config.
    hasPlacementScriptlet: apiExtensions.has("instances_placement_scriptlet"),
    // Cluster group used_by list.
    hasClusterGroupUsedBy: apiExtensions.has("cluster_group_usedby"),
    // Read-only "who can access" list on instances (GET .../access).
    hasInstanceAccess: apiExtensions.has("instance_access"),
    // Read-only "who can access" list on projects (GET .../access).
    hasProjectAccess: apiExtensions.has("project_access"),
    // description field on trusted certificates.
    hasCertificateDescription: apiExtensions.has("certificate_description"),
  };
};
